#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
漫游玉师 Online · 战斗模式硬断言端到端测试

运行环境：Python 3.12 + playwright（本机路径 C:\\Users\\冯大大\\AppData\\Local\\Programs\\Python\\Python312\\python.exe）
用法：
    python tools/combat-test.py                 # 全部套件（HTTP 桌面 + file:// + 手机触屏）
    python tools/combat-test.py --suite desktop # 只跑桌面 HTTP 套件
    python tools/combat-test.py --suite file    # 只跑 file:// 协议套件
    python tools/combat-test.py --suite mobile  # 只跑手机触屏套件
    python tools/combat-test.py --skip-build    # 跳过前置 node 构建（默认先跑 check/build）

说明：
- 测试全程自建随机端口 ThreadingHTTPServer，结束必 shutdown，不占用固定端口。
- Chromium 软件光栅（SwiftShader）每帧 paint 约需 1~2 秒，若靠墙钟 sleep 按键会被主线程饿死。
  因此输入测试分两层：
  1) 真实 DOM keyboard/pointer/tap 事件写入 main.js 的共享 keys 对象，并立即断言 keysDown；
  2) 用 combat.update(1/60, Yushi.debugKeys()) 做确定性步进，再走真实 requestAnimationFrame 驱动
     main.js 完整 frame（含相机 lookAt、actor 显隐、tiles/zones 显隐、paint 渲染）截图核验。
"""

import argparse
import functools
import http.server
import json
import math
import subprocess
import sys
import threading
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_OUT = Path(r"D:\Temp\yushi-combat-shots") if sys.platform.startswith("win") else Path("/tmp/yushi-combat-shots")

GPU_ARGS = [
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
    "--ignore-gpu-blocklist",
    "--disable-background-timer-throttling",
    "--disable-renderer-backgrounding",
    "--disable-backgrounding-occluded-windows",
]

# Mimics the real Global Speed extension (polywock/globalSpeed) page hotkeys that
# users hit on Windows/Chromium: A/S/D/W/Q/E/R/G/X/Z/F are matched at document_start
# on window capture, and when no editable element owns focus they call
# preventDefault + stopImmediatePropagation (plus a top-left speed readout such
# as "1.0"). Read-only input focus (#keySink) makes the extension return early,
# which is exactly what this init script reproduces.
KEY_CONFLICT_SIM_JS = r"""
(() => {
  const hot = new Set(['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','KeyR','KeyG','KeyX','KeyZ','KeyF']);
  const captured = new Set();
  window.__gsSimBlocked = [];
  const isEditing = el => !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);
  const showHud = text => {
    let hud = document.getElementById('gsSimHud');
    if (!hud) {
      hud = document.createElement('div');
      hud.id = 'gsSimHud';
      hud.style.cssText = 'position:fixed;left:12px;top:10px;z-index:2147483647;padding:4px 8px;border-radius:6px;background:#222;color:#fff;font:13px monospace;';
      (document.body || document.documentElement).append(hud);
    }
    hud.textContent = text;
  };
  window.addEventListener('keydown', e => {
    if (document.activeElement?.tagName === 'IFRAME') return;
    if (document.pointerLockElement) return;
    if (!hot.has(e.code)) return;
    const target = e.target;
    if (isEditing(target)) return;
    const active = document.activeElement;
    if (target !== active && isEditing(active)) return;
    captured.add(e.code);
    e.preventDefault();
    e.stopImmediatePropagation();
    window.__gsSimBlocked.push(e.code);
    showHud(e.code === 'KeyA' ? '0.9' : e.code === 'KeyD' ? '1.1' : '1.0');
  }, true);
  window.addEventListener('keyup', e => {
    if (captured.delete(e.code)) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }, true);
})();
"""


def approx(a, b, tol=1e-3):
    return abs(a - b) <= tol


def wrap_pi(a):
    return math.atan2(math.sin(a), math.cos(a))


def dot2(ax, az, bx, bz):
    return ax * bx + az * bz


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


class LocalServer:
    def __init__(self):
        self.srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(QuietHandler, directory=str(ROOT)))
        self.thread = threading.Thread(target=self.srv.serve_forever, daemon=True)

    def __enter__(self):
        self.thread.start()
        return self

    @property
    def base_url(self):
        return f"http://127.0.0.1:{self.srv.server_address[1]}/index.html"

    def __exit__(self, *exc):
        self.srv.shutdown()
        self.srv.server_close()


def run_static_checks():
    print("[静态] node 语法检查 + build.cjs + tools/check.cjs", flush=True)
    subprocess.run(["node", "--check", "game/combat.js"], cwd=ROOT, check=True)
    subprocess.run(["node", "--check", "game/combat-structure.js"], cwd=ROOT, check=True)
    subprocess.run(["node", "--check", "game/combat-fx.js"], cwd=ROOT, check=True)
    subprocess.run(["node", "--check", "game/zones.js"], cwd=ROOT, check=True)
    main_src = (ROOT / "game/main.js").read_text(encoding="utf-8")
    subprocess.run(["node", "--input-type=module", "--check"], input=main_src.encode("utf-8"), cwd=ROOT, check=True)
    subprocess.run(["node", "build.cjs"], cwd=ROOT, check=True)
    subprocess.run(["node", "tools/check.cjs"], cwd=ROOT, check=True)
    built = (ROOT / "game/start.js").read_text(encoding="utf-8")
    assert "NO box-fallback geometry" in built, "start.js 未包含新 combat.js"
    assert "combat.aimPoint()" in built, "start.js 未包含新战斗镜头接入"
    assert "buildSupportGraph" in built and "slicePartGeometry" in built, "start.js 未内联精细建筑切片与支撑结构模块"
    assert not (ROOT / "HANDOFF.md").exists(), "不应存在 HANDOFF.md"


def attach_watchers(page, tag):
    errors = []
    warnings = []
    page.on("console", lambda m: errors.append(f"[{tag}] console.error: {m.text}") if m.type == "error" else (
        warnings.append(m.text) if m.type == "warning" else None))
    page.on("pageerror", lambda e: errors.append(f"[{tag}] pageerror: {e}"))
    page.errors = errors
    page.warnings = warnings


def boot_page(page, url):
    page.set_default_timeout(60000)
    page.goto(url, wait_until="domcontentloaded", timeout=60000)
    page.wait_for_function("() => document.getElementById('loading') && document.getElementById('loading').hidden === true", timeout=180000)
    # SwiftShader 软件光栅下，主循环 4× MSAA 离屏 RenderTarget 的多样本深度/颜色解析极慢（实测 paint 约 6s/帧，
    # 导致 rAF 饥饿与 page.screenshot 超时）。测试中将原离屏目标原地以 samples=0 释放重建（保留同一 texture 与
    # depthTexture 引用、保留完整 paint + softAO 后处理流程，renderer 不挂任何永久钩子），不影响任何几何/材质/物理断言。
    page.evaluate("""() => new Promise(resolve => {
      if (window.__combatTestMsaaZero) { resolve(true); return; }
      const r = Yushi.combatDebug().renderer;
      let target = null;
      const origSRT = r.setRenderTarget.bind(r);
      r.setRenderTarget = function(rt, a, b) {
        if (rt && rt.samples > 0) target = rt;
        return origSRT(rt, a, b);
      };
      requestAnimationFrame(() => requestAnimationFrame(() => {
        r.setRenderTarget = origSRT;
        if (target && target.samples > 0) { target.samples = 0; target.dispose(); }
        window.__combatTestMsaaZero = true;
        resolve(true);
      }));
      setTimeout(() => { r.setRenderTarget = origSRT; window.__combatTestMsaaZero = true; resolve(true); }, 15000);
    })""")
    page.wait_for_function("() => window.__combatTestMsaaZero === true", timeout=20000)
    page.wait_for_function("() => !!(window.Yushi && Yushi.combat && Yushi.combatDebug)", timeout=20000)
    ok = page.evaluate("() => Yushi.combat.modelsReadyPromise")
    assert ok is True, f"模型加载失败，modelStatus={page.evaluate('() => Yushi.combat.modelStatus')}"


def force_frame(page):
    """驱动一次真实 main frame（两个 rAF 保证主循环先执行完本帧逻辑与 paint）。"""
    ok = page.evaluate("""() => new Promise(res => {
      const t = setTimeout(() => res(false), 25000);
      requestAnimationFrame(() => requestAnimationFrame(() => { clearTimeout(t); res(true); }));
    })""")
    assert ok, "等待真实 rAF 帧超时（可能渲染循环异常）"


def step_combat(page, n, dt=1.0 / 60.0):
    return page.evaluate("""([n, dt]) => {
      const k = Yushi.debugKeys();
      let r;
      for (let i = 0; i < n; i++) r = Yushi.combat.update(dt, k);
      return Yushi.combat.inspect();
    }""", [n, dt])


def step_idle(page, n, dt=1.0 / 60.0):
    return page.evaluate("""([n, dt]) => {
      let r;
      for (let i = 0; i < n; i++) r = Yushi.combat.update(dt, {});
      return Yushi.combat.inspect();
    }""", [n, dt])


def aim_tank_from(page, tx, tz, heading, px=None, pz=None):
    return page.evaluate("""([tx, tz, h, px, pz]) => {
      Yushi.combat.placeVehicle(px === null ? tx : px, pz === null ? tz : pz, h);
      const p = Yushi.combat.inspect().vehiclePos;
      const hh = Math.atan2(tx - p[0], -(tz - p[2]));
      Yushi.combat.setTestHeading(hh);
      Yushi.combat.update(0.0001, {});
      return Yushi.combat.inspect();
    }""", [tx, tz, heading, px, pz])


def place_tank_before_target(page, tid, dist=28):
    return page.evaluate("""([tid, dist]) => {
      const r = Yushi.combat.recordById(tid);
      if (!r) return null;
      let chosen = null;
      outer:
      for (const D of [dist, dist + 8, dist - 8, 20, 46]) {
        for (let i = 0; i < 32; i++) {
          const a = i / 32 * Math.PI * 2;
          const px = r.x + Math.cos(a) * D, pz = r.z + Math.sin(a) * D;
          const dx = r.x - px, dz = r.z - pz;
          const h = Math.atan2(dx, -dz);
          if (Yushi.obstacleAt(px, pz, h)) continue;
          let clear = true;
          for (let f = 0.18; f <= 0.85; f += 0.17) {
            if (Yushi.obstacleAt(px + dx * f, pz + dz * f, h)) { clear = false; break; }
          }
          if (clear) { chosen = { px, pz, h }; break outer; }
        }
      }
      if (chosen) Yushi.combat.placeVehicle(chosen.px, chosen.pz, chosen.h);
      else Yushi.combat.placeVehicle(r.x, r.z - dist, 0);
      const p = Yushi.combat.inspect().vehiclePos;
      const hh = Math.atan2(r.x - p[0], -(r.z - p[2]));
      Yushi.combat.setTestHeading(hh);
      Yushi.combat.update(0.0001, {});
      return Yushi.combat.inspect();
    }""", [tid, dist])


def shoot_until_gone(page, tid, max_shots=28):
    saw_damage = False
    shots = 0
    for s in range(max_shots):
        rec = page.evaluate("(id) => Yushi.combat.recordById(id)", tid)
        if rec is None:
            raise AssertionError(f"目标 {tid} 不存在")
        if rec["hp"] < rec["baseHp"]:
            saw_damage = True
        if rec["gone"]:
            return rec, shots, saw_damage
        page.evaluate("""(tid) => {
          const r = Yushi.combat.recordById(tid);
          const p = Yushi.combat.inspect().vehiclePos;
          if (r) {
            // Keep tank positioned near target in case a prior recoil/collision nudged it slightly.
            const dx = r.x - p[0], dz = r.z - p[2];
            const d = Math.hypot(dx, dz);
            if (d > 65 || d < 8) Yushi.combat.placeVehicle(r.x - dx / d * 26, r.z - dz / d * 26);
            const q = Yushi.combat.inspect().vehiclePos;
            const hh = Math.atan2(r.x - q[0], -(r.z - q[2]));
            Yushi.combat.setTestHeading(hh);
            Yushi.combat.update(0.0001, {});
          }
          Yushi.combat.fire();
        }""", tid)
        shots += 1
        step_idle(page, 78)  # 1.3s simulated: shell flight + splash + collapse animation
    rec = page.evaluate("(id) => Yushi.combat.recordById(id)", tid)
    return rec, shots, saw_damage


def assert_no_overlap(page, selectors, label):
    boxes = page.evaluate("""(sels) => {
      const out = {};
      for (const s of sels) {
        const el = document.querySelector(s);
        if (!el) continue;
        const cs = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        if (cs.display === 'none' || cs.visibility === 'hidden' || r.width < 2 || r.height < 2) continue;
        out[s] = { x: r.x, y: r.y, w: r.width, h: r.height, r: r.right, b: r.bottom, vw: innerWidth, vh: innerHeight };
      }
      return out;
    }""", selectors)
    keys = list(boxes.keys())
    overlaps = []
    for i in range(len(keys)):
        a = boxes[keys[i]]
        for j in range(i + 1, len(keys)):
            b = boxes[keys[j]]
            iw = min(a["r"], b["r"]) - max(a["x"], b["x"])
            ih = min(a["b"], b["b"]) - max(a["y"], b["y"])
            if iw > 2 and ih > 2:
                overlaps.append(f"{keys[i]} x {keys[j]} ({iw:.0f}x{ih:.0f}px)")
        assert a["x"] >= -2 and a["y"] >= -2 and a["r"] <= a["vw"] + 2 and a["b"] <= a["vh"] + 2, (
            f"[{label}] {keys[i]} 超出屏幕范围: {a}"
        )
    assert not overlaps, f"[{label}] UI 面板重叠: {overlaps}; boxes={json.dumps(boxes)}"
    return boxes



def verify_fine_destruction(page, full=True, out_dir=None, tag="fine"):
    """精细建筑切片（校门 zone 74、清源楼 zone 31）破坏特效、打柱塌落、准星即落点硬断言。
    执行完毕复原全部破坏并把坦克放回进入前的位置与朝向，不污染后续既有测试步骤。
    """
    t0 = time.time()
    # 确保处于坦克战斗状态，并清干净上一轮破坏
    if page.evaluate("() => !Yushi.combat.active || Yushi.combat.type !== 'tank'"):
        page.evaluate("() => Yushi.combat.enter('tank')")
        page.wait_for_function("() => Yushi.combat.active === true && Yushi.combat.type === 'tank'", timeout=25000)
    start_state = page.evaluate("""() => {
      const ins = Yushi.combat.inspect();
      Yushi.combat.reset(false);
      for (let i = 0; i < 30; i++) Yushi.combat.update(1/60, {});
      return {pos: ins.vehiclePos, heading: Yushi.combat.heading};
    }""")

    # 1. 初始几何完整性：精模样本切片、无跨层高长条、无 AABB 体积重叠
    init = page.evaluate("""() => {
      const fg = Yushi.combat.fineGroupsDetail();
      const all = [];
      for (const g of fg) for (const c of g.chunks) all.push({id: c.id, b: [c.wx0, c.wy0, c.wz0, c.wx1, c.wy1, c.wz1]});
      const grid = new Map(), cs = 8;
      for (let i = 0; i < all.length; i++) {
        const b = all[i].b;
        for (let ix = Math.floor(b[0]/cs); ix <= Math.floor(b[3]/cs); ix++)
        for (let iz = Math.floor(b[2]/cs); iz <= Math.floor(b[5]/cs); iz++) {
          const k = ix + ',' + iz;
          if (!grid.has(k)) grid.set(k, []);
          grid.get(k).push(i);
        }
      }
      const seen = new Set();
      let overlapPairs = 0, maxOverlapVol = 0;
      for (const list of grid.values()) {
        for (let a = 0; a < list.length; a++) for (let bIdx = a+1; bIdx < list.length; bIdx++) {
          const i = Math.min(list[a], list[bIdx]), j = Math.max(list[a], list[bIdx]);
          const pk = i + ':' + j;
          if (seen.has(pk)) continue;
          seen.add(pk);
          const A = all[i].b, B = all[j].b;
          const ox = Math.min(A[3], B[3]) - Math.max(A[0], B[0]);
          const oy = Math.min(A[4], B[4]) - Math.max(A[1], B[1]);
          const oz = Math.min(A[5], B[5]) - Math.max(A[2], B[2]);
          if (ox > 0.03 && oy > 0.03 && oz > 0.03) {
            const v = ox * oy * oz;
            if (v > 0.08) { overlapPairs++; if (v > maxOverlapVol) maxOverlapVol = v; }
          }
        }
      }
      let maxSy = 0;
      Yushi.combatDebug().scene.traverse(o => {
        if (o.isMesh && o.userData.combatChunk) {
          if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
          const bb = o.geometry.boundingBox;
          maxSy = Math.max(maxSy, bb.max.y - bb.min.y);
        }
      });
      const z = (Yushi.combatZones || []).find(z => z.id === 74);
      return {
        groups: fg.map(g => ({id: g.id, zoneId: g.zoneId, total: g.total, origTris: g.origTris, usingSample: g.usingSample, mergedTris: g.mergedNonZeroTris, mergedVisible: g.mergedVisible})),
        renderSig: fg.map(g => [g.baseRenderPosVerts, g.baseRenderColorVerts, g.baseRenderUvVerts]),
        snap: fg.map(g => g.chunks.map(c => ({id: c.id, pos: c.meshPos, sc: c.meshScale}))),
        maxChunkLocalSy: +maxSy.toFixed(3),
        overlapPairs, maxOverlapVol: +maxOverlapVol.toFixed(3),
        baseIndexCounts: z ? z.base.map(m => m.geometry.index.count) : []
      };
    }""")
    assert len(init["groups"]) == 6 and all(g["usingSample"] for g in init["groups"]), (
        f"[{tag}] 校门/清源楼未全部走精模样本精细切片: {init['groups']}"
    )
    assert sum(g["total"] for g in init["groups"] if g["zoneId"] == 74) >= 300, f"[{tag}] 校门切片块数过少: {init['groups']}"
    assert init["maxChunkLocalSy"] <= 3.2, f"[{tag}] 出现跨层高长条块: maxSy={init['maxChunkLocalSy']}"
    assert init["overlapPairs"] == 0, f"[{tag}] 子块 AABB 存在重叠体积: pairs={init['overlapPairs']} maxVol={init['maxOverlapVol']}"
    assert all(p == c and c > 0 for p, c, _ in init["renderSig"]), (
        f"[{tag}] 切片建筑粗模渲染顶点属性异常(pos/color不匹配): {init['renderSig']}"
    )

    # 2. 不开火空转 180 tick 绝不自塌
    step_idle(page, 180)
    idle_bad = page.evaluate("() => Yushi.combat.fineGroupsDetail().reduce((s,g)=>s+g.chunks.filter(c=>c.gone||c.destroying).length, 0)")
    assert idle_bad == 0, f"[{tag}] 精细建筑初始自稳失败，无开火自塌块数={idle_bad}"

    # 3. 校门中段墙板单发：接触面火球/飞砖/真实表面焦痕 + 局部破洞 + 周边存活墙震裂
    wall_target = page.evaluate("""() => {
      const g = Yushi.combat.fineGroupsDetail(74)[0];
      const cs = g.chunks;
      for (const c of cs) {
        const cy = (c.by0 + c.by1) / 2;
        if (c.by0 < g.groundY + 4.2 || c.by0 > g.groundY + 8.5) continue;
        const cx = (c.wx0 + c.wx1) / 2, cz = (c.wz0 + c.wz1) / 2;
        for (const [dx, dz] of [[-34,0],[34,0],[0,-34],[0,34],[-26,-26],[26,-26]]) {
          const px = cx + dx, pz = cz + dz;
          if (Yushi.obstacleAt(px, pz, 0)) continue;
          const h = Math.atan2(cx - px, -(cz - pz));
          Yushi.combat.placeVehicle(px, pz, h);
          Yushi.combat.setTestHeading(h);
          Yushi.combat.update(0.0001, {});
          const vp = Yushi.combat.inspect().vehiclePos;
          const tr = Yushi.combat.traceSegment(vp[0], vp[1] + 2.2, vp[2], cx, cy, cz);
          if (tr && tr.recId === c.id) return {id: c.id, x: tr.point[0], y: tr.point[1], z: tr.point[2], tankPos: [px, pz], heading: h};
        }
      }
      return null;
    }""")
    assert wall_target is not None, f"[{tag}] 找不到无遮挡校门中段墙板测试目标"
    page.evaluate("([px,pz,h]) => { Yushi.combat.placeVehicle(px,pz,h); Yushi.combat.setTestHeading(h); Yushi.combat.update(0.0001,{}); }",
                  wall_target["tankPos"] + [wall_target["heading"]])
    s0 = page.evaluate("() => Yushi.combat.inspect().wallHitFx")
    one_shot = page.evaluate("""([x,y,z,s0]) => {
      const gd0 = Yushi.combat.fineGroupsDetail(74)[0], gid = gd0.id;
      let merged = null;
      Yushi.combatDebug().scene.traverse(o => { if (o.isMesh && o.userData.mergedStatic && o.userData.groupId === gid) merged = o; });
      const colSum = () => { if (!merged) return 0; const arr = merged.geometry.attributes.color.array; let s = 0; for (let i = 0; i < arr.length; i++) s += arr[i]; return s; };
      const mergedColorBefore = colSum();
      const ok = Yushi.combat.debugFireAt(x,y,z);
      let hitTick = -1;
      for (let i = 0; i < 90; i++) {
        Yushi.combat.update(1/60, {});
        if (Yushi.combat.inspect().wallHitFx > s0) { hitTick = i; break; }
      }
      for (let k = 0; k < 12; k++) Yushi.combat.update(1/60, {});
      const mergedColorAfter = colSum();
      window.__combatFreezeFrame = true;
      const ins = Yushi.combat.inspect();
      const g = Yushi.combat.fineGroupsDetail(74)[0];
      let crackedAlive = 0;
      for (const c of g.chunks) if (!c.gone && !c.destroying && c.hp < c.baseHp) crackedAlive++;
      let visibleDecals = 0;
      Yushi.combatDebug().scene.traverse(o => {
        if (o.isMesh && o.userData.scorchDecal && o.visible) visibleDecals++;
      });
      return {
        ok, hitTick, goneOrDest: g.chunks.filter(c=>c.gone||c.destroying).length, groupTotal: g.chunks.length,
        crackedAlive, removedTris: g.removedTris,
        scorchSpawned: ins.scorchSpawned, wallChipsSpawned: ins.wallChipsSpawned,
        wallHitFx: ins.wallHitFx, visibleDecals, mergedColorBefore, mergedColorAfter, fx: Yushi.combat.fxStats(),
      };
    }""", [wall_target["x"], wall_target["y"], wall_target["z"], s0])
    if full and out_dir is not None:
        force_frame(page)
        page.screenshot(path=str(out_dir / f"{tag}_fine_wall_peak.png"))
    page.evaluate("() => { window.__combatFreezeFrame = false; }")
    assert one_shot["ok"] and one_shot["hitTick"] >= 0 and one_shot["wallHitFx"] > 0, f"[{tag}] 墙面未真实命中起爆: {one_shot}"
    assert one_shot["scorchSpawned"] >= 1 and one_shot["wallChipsSpawned"] >= 10 and one_shot["visibleDecals"] >= 1 and one_shot["fx"].get("active", 0) > 0, (
        f"[{tag}] 墙面接触面特效缺失（焦痕/飞砖/粒子爆炸）: {one_shot}"
    )
    assert one_shot["mergedColorBefore"] > 0 and one_shot["mergedColorAfter"] < one_shot["mergedColorBefore"], (
        f"[{tag}] 爆点附近砖墙烟熏未写入静态合并网格顶点色（静止墙面看不到焦黑）: {one_shot['mergedColorBefore']} -> {one_shot['mergedColorAfter']}"
    )
    assert 1 <= one_shot["goneOrDest"] <= 32 and one_shot["goneOrDest"] <= one_shot["groupTotal"] * 0.12 and one_shot["crackedAlive"] >= 2 and one_shot["removedTris"] > 0, (
        f"[{tag}] 单发未形成局部破洞或周边墙未震裂（疑似整片蒸发）: {one_shot}"
    )

    # 4. 打校门柱子 -> 断柱上方连锁塌落，局部、无悬浮、不污染整栋摧毁计数
    page.evaluate("() => Yushi.combat.reset(false)")
    restored_color = page.evaluate("""() => {
      const gd = Yushi.combat.fineGroupsDetail(74)[0];
      let merged = null;
      Yushi.combatDebug().scene.traverse(o => { if (o.isMesh && o.userData.mergedStatic && o.userData.groupId === gd.id) merged = o; });
      if (!merged) return 0;
      const arr = merged.geometry.attributes.color.array; let s = 0; for (let i = 0; i < arr.length; i++) s += arr[i]; return s;
    }""")
    assert abs(restored_color - one_shot["mergedColorBefore"]) < 1e-3, (
        f"[{tag}] X 恢复后静态合并网格烟熏顶点色未还原: {restored_color} vs {one_shot['mergedColorBefore']}"
    )
    step_idle(page, 10)
    gate_plan = page.evaluate("""() => {
      const g = Yushi.combat.fineGroupsDetail(74)[0], cs = g.chunks;
      const byId = new Map(cs.map(c => [c.id, c]));
      const bottom = cs.filter(c => c.by0 <= g.groundY + 2.2);
      const cands = [];
      for (const b of bottom) {
        const cx = (b.wx0 + b.wx1) / 2, cz = (b.wz0 + b.wz1) / 2;
        const col = cs.filter(c => Math.hypot((c.wx0 + c.wx1) / 2 - cx, (c.wz0 + c.wz1) / 2 - cz) < 2.4);
        const above = col.filter(c => c.by0 >= g.groundY + 4.2).length;
        const low = col.filter(c => c.by0 < g.groundY + 5.2);
        cands.push({cx, cz, above, lowIds: low.map(c => c.id)});
      }
      cands.sort((a, b) => b.above - a.above);
      for (const cand of cands.slice(0, 14)) {
        for (let k = 0; k < 16; k++) {
          const ang = k * Math.PI / 8, dist = 28;
          const px = cand.cx + Math.cos(ang) * dist, pz = cand.cz + Math.sin(ang) * dist;
          if (Yushi.obstacleAt(px, pz, 0)) continue;
          const h = Math.atan2(cand.cx - px, -(cand.cz - pz));
          Yushi.combat.placeVehicle(px, pz, h);
          Yushi.combat.setTestHeading(h);
          Yushi.combat.update(0.0001, {});
          const vp = Yushi.combat.inspect().vehiclePos;
          let bestShot = null;
          for (const lid of cand.lowIds) {
            const c = byId.get(lid);
            if (!c || c.gone) continue;
            const tx = (c.wx0 + c.wx1) / 2, ty = Math.min(c.by1 - .3, Math.max(c.by0 + .6, vp[1] + 2.2)), tz = (c.wz0 + c.wz1) / 2;
            const tr = Yushi.combat.traceSegment(vp[0], vp[1] + 2.2, vp[2], tx, ty, tz);
            if (tr && tr.recId && cand.lowIds.includes(tr.recId)) {
              if (!bestShot || tr.dist < bestShot.dist) bestShot = {x: tr.point[0], y: tr.point[1], z: tr.point[2], dist: tr.dist};
            }
          }
          if (bestShot && cand.above >= 10) return {colX: cand.cx, colZ: cand.cz, above: cand.above, tankPos: [px, pz], heading: h};
        }
      }
      return null;
    }""")
    assert gate_plan is not None, f"[{tag}] 找不到校门承重柱可射击位置"
    page.evaluate("([px,pz,h]) => { Yushi.combat.placeVehicle(px,pz,h); Yushi.combat.setTestHeading(h); Yushi.combat.update(0.0001,{}); }",
                  gate_plan["tankPos"] + [gate_plan["heading"]])
    pillar_res = page.evaluate("""(args) => {
      const [colX, colZ] = args;
      const g0 = Yushi.combat.fineGroupsDetail(74)[0];
      let shots = 0, severed = false;
      const colBottomIds = () => Yushi.combat.fineGroupsDetail(74)[0].chunks
        .filter(c => Math.hypot((c.wx0+c.wx1)/2 - colX, (c.wz0+c.wz1)/2 - colZ) < 2.3 && c.by0 < g0.groundY + 5.0)
        .map(c => ({id:c.id, gone:c.gone, destroying:c.destroying, y:(c.by0+c.by1)/2, x:(c.wx0+c.wx1)/2, z:(c.wz0+c.wz1)/2}));
      for (let s = 0; s < 9; s++) {
        const allLow = colBottomIds();
        const aliveLow = allLow.filter(c => !c.gone && !c.destroying);
        if ((allLow.length >= 2 && aliveLow.length <= allLow.length * 0.3) || !aliveLow.length) { severed = true; break; }
        aliveLow.sort((a,b) => a.y - b.y);
        const t = aliveLow[0];
        for (let w = 0; w < 30; w++) { Yushi.combat.update(1/60, {}); if (Yushi.combat.inspect().cooldown <= 0) break; }
        Yushi.combat.debugFireAt(t.x, t.y, t.z);
        shots++;
        const wf = Yushi.combat.inspect().wallHitFx;
        for (let w = 0; w < 45; w++) { Yushi.combat.update(1/60, {}); if (Yushi.combat.inspect().wallHitFx > wf) break; }
      }
      for (let w = 0; w < 14; w++) Yushi.combat.update(1/60, {});
      const gMid = Yushi.combat.fineGroupsDetail(74)[0];
      return {shots, severed, midGone: gMid.chunks.filter(c=>c.gone).length, midDestroying: gMid.chunks.filter(c=>c.destroying).length, total: gMid.total};
    }""", [gate_plan["colX"], gate_plan["colZ"]])
    settle = page.evaluate("""() => {
      for (let w = 0; w < 260; w++) Yushi.combat.update(1/60, {});
      const g = Yushi.combat.fineGroupsDetail(74)[0], ins = Yushi.combat.inspect();
      let floating = 0;
      for (const c of g.chunks) {
        if (c.gone || c.destroying) continue;
        if (Math.abs(c.meshPos[0]-c.x) > 1e-3 || Math.abs(c.meshPos[1]-c.y) > 1e-3 || Math.abs(c.meshPos[2]-c.z) > 1e-3) floating++;
      }
      return {total: g.total, gone: g.chunks.filter(c=>c.gone).length, alive: g.chunks.filter(c=>!c.gone).length,
              destroying: g.chunks.filter(c=>c.destroying).length, removedTris: g.removedTris, origTris: g.origTris,
              destroyedCount: ins.destroyedCount, floating};
    }""")
    assert pillar_res["severed"] and pillar_res["midDestroying"] >= 2 and settle["gone"] >= 20 and settle["alive"] >= settle["total"] * 0.55, (
        f"[{tag}] 打断柱脚后未发生上方局部连锁塌落: mid={pillar_res} settle={settle}"
    )
    assert settle["floating"] == 0 and 0 < settle["removedTris"] < settle["origTris"] and settle["destroyedCount"] == 0, (
        f"[{tag}] 柱塌后出现悬浮块/底模三角残留或错误污染全局摧毁计数: {settle}"
    )
    if full and out_dir is not None:
        page.evaluate("() => { window.__combatFreezeFrame = true; }")
        force_frame(page)
        page.screenshot(path=str(out_dir / f"{tag}_fine_pillar_collapse.png"))
        page.evaluate("() => { window.__combatFreezeFrame = false; }")

    # 4b. 破坏+塌落之后粗模渲染属性（position/color/uv 顶点数）必须保持完好，不得被物理碰撞体改写（贴图丢失回归）
    mid_sig = page.evaluate("() => Yushi.combat.fineGroupsDetail().map(g => [g.baseRenderPosVerts, g.baseRenderColorVerts, g.baseRenderUvVerts])")
    assert all(p == c and c > 0 for p, c, _ in mid_sig) and mid_sig == init["renderSig"], (
        f"[{tag}] 破坏过程中粗模渲染属性被改写（会导致贴图丢失）: mid={mid_sig} init={init['renderSig']}"
    )

    # 5. 打穿底层墙形成可通行物理破洞，未打处仍然阻挡
    hole_test = page.evaluate("""() => {
      Yushi.combat.reset(false);
      for (let w = 0; w < 5; w++) Yushi.combat.update(1/60, {});
      const cands = [];
      for (const zid of [31, 74]) {
        for (const g of Yushi.combat.fineGroupsDetail(zid)) {
          for (const c of g.chunks) {
            if (c.by0 > g.groundY + 1.4) continue;
            const cx = (c.wx0 + c.wx1) / 2, cz = (c.wz0 + c.wz1) / 2;
            if (Yushi.obstacleAt(cx, cz, 0)) cands.push({id: c.id, cx, cz});
          }
        }
      }
      for (const cand of cands) {
        for (const [dx, dz] of [[-30,0],[30,0],[0,-30],[0,30],[-22,-22],[22,22],[-22,22],[22,-22]]) {
          const px = cand.cx + dx, pz = cand.cz + dz;
          if (Yushi.obstacleAt(px, pz, 0)) continue;
          let refBlocked = null;
          for (let r = 5; r <= 10 && !refBlocked; r += 2) {
            for (const [ox, oz] of [[r,0],[-r,0],[0,r],[0,-r]]) {
              if (Yushi.obstacleAt(cand.cx+ox, cand.cz+oz, 0)) refBlocked = [cand.cx+ox, cand.cz+oz];
            }
          }
          if (!refBlocked) continue;
          const h = Math.atan2(cand.cx - px, -(cand.cz - pz));
          Yushi.combat.placeVehicle(px, pz, h);
          Yushi.combat.setTestHeading(h);
          Yushi.combat.update(0.0001, {});
          const vp = Yushi.combat.inspect().vehiclePos;
          const tr = Yushi.combat.traceSegment(vp[0], vp[1]+2.0, vp[2], cand.cx, vp[1]+1.5, cand.cz);
          if (!tr) continue;
          for (let s = 0; s < 3; s++) {
            for (let w = 0; w < 30; w++) { Yushi.combat.update(1/60, {}); if (Yushi.combat.inspect().cooldown <= 0) break; }
            Yushi.combat.debugFireAt(tr.point[0], tr.point[1] - s*0.4, tr.point[2]);
            const wf = Yushi.combat.inspect().wallHitFx;
            for (let w = 0; w < 50; w++) { Yushi.combat.update(1/60, {}); if (Yushi.combat.inspect().wallHitFx > wf) break; }
          }
          for (let w = 0; w < 150; w++) { Yushi.combat.update(1/60, {}); }
          if (!Yushi.obstacleAt(cand.cx, cand.cz, 0) && Yushi.obstacleAt(refBlocked[0], refBlocked[1], 0)) {
            return {passableHole: true, intactWallStillBlocks: true};
          }
        }
      }
      return {passableHole: false};
    }""")
    assert hole_test.get("passableHole") and hole_test.get("intactWallStillBlocks"), (
        f"[{tag}] 物理碰撞破洞可通行性或完整墙阻挡未生效: {hole_test}"
    )

    # 6. 真实键盘 X 精确恢复全部切片组（位置/缩放/显隐/底模索引/颜色计数/焦痕与碎屑清零）
    page.keyboard.press("x")
    page.wait_for_timeout(100)
    reset_check = page.evaluate("""(initSnap) => {
      Yushi.combat.reset(false);
      const fg = Yushi.combat.fineGroupsDetail();
      let maxPosErr = 0, maxScaleErr = 0, visBad = 0;
      for (let gi = 0; gi < fg.length; gi++) {
        const byId = new Map(fg[gi].chunks.map(c => [c.id, c]));
        for (const s of initSnap.snap[gi]) {
          const c = byId.get(s.id);
          if (!c) { visBad++; continue; }
          for (let k=0;k<3;k++) {
            maxPosErr = Math.max(maxPosErr, Math.abs(c.meshPos[k]-s.pos[k]));
            maxScaleErr = Math.max(maxScaleErr, Math.abs(c.meshScale[k]-s.sc[k]));
          }
          if (c.gone || c.destroyed || c.destroying || c.meshScale[0] < .99) visBad++;
        }
        if (fg[gi].mergedNonZeroTris !== initSnap.groups[gi].mergedTris) visBad++;
      }
      const z = Yushi.combatZones.find(z => z.id === 74);
      const ins = Yushi.combat.inspect();
      return {maxPosErr, maxScaleErr, visBad, removedTris: fg.reduce((s,g)=>s+g.removedTris,0),
              baseIndexCounts: z.base.map(m => m.geometry.index.count),
              touched: ins.touchedCount, destroyed: ins.destroyedCount, scorchActive: ins.scorchActive, chipActive: ins.chipActive};
    }""", init)
    assert reset_check["maxPosErr"] < 1e-4 and reset_check["maxScaleErr"] < 1e-4 and reset_check["visBad"] == 0, (
        f"[{tag}] X 后切片块变换/显隐未精确复原: {reset_check}"
    )
    assert reset_check["removedTris"] == 0 and reset_check["baseIndexCounts"] == init["baseIndexCounts"], (
        f"[{tag}] X 后底模三角形索引未精确还原: {reset_check}"
    )
    assert reset_check["touched"] == 0 and reset_check["destroyed"] == 0 and reset_check["scorchActive"] == 0 and reset_check["chipActive"] == 0, (
        f"[{tag}] X 后计数或焦痕/碎屑未清零: {reset_check}"
    )

    # 7. 清源楼只局部破坏被打的哪一段，其余 4 段完好
    qy = page.evaluate("""() => {
      const groups = Yushi.combat.fineGroupsDetail(31);
      const g = groups[0], cs = g.chunks;
      let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
      for (const c of cs) { minX = Math.min(minX, c.wx0); maxX = Math.max(maxX, c.wx1); minZ = Math.min(minZ, c.wz0); maxZ = Math.max(maxZ, c.wz1); }
      const inX = Math.min(14, (maxX - minX) * 0.25), inZ = Math.min(14, (maxZ - minZ) * 0.25);
      const sorted = cs.slice().sort((a,b) => {
        const score = c => Math.min((c.wx0+c.wx1)/2 - minX, maxX - (c.wx0+c.wx1)/2) + Math.min((c.wz0+c.wz1)/2 - minZ, maxZ - (c.wz0+c.wz1)/2);
        return score(b) - score(a);
      });
      for (const c of sorted) {
        if (c.by0 < g.groundY + 3 || c.by0 > g.groundY + 12) continue;
        const cx = (c.wx0 + c.wx1) / 2, cy = (c.by0 + c.by1) / 2, cz = (c.wz0 + c.wz1) / 2;
        if (cx - minX < inX || maxX - cx < inX || cz - minZ < inZ || maxZ - cz < inZ) continue;
        for (const [dx, dz] of [[-32,0],[32,0],[0,-32],[0,32],[-26,-26],[26,26],[-26,26],[26,-26]]) {
          const px = cx + dx, pz = cz + dz;
          if (Yushi.obstacleAt(px, pz, 0)) continue;
          const h = Math.atan2(cx - px, -(cz - pz));
          Yushi.combat.placeVehicle(px, pz, h);
          Yushi.combat.setTestHeading(h);
          Yushi.combat.update(0.0001, {});
          const vp = Yushi.combat.inspect().vehiclePos;
          const tr = Yushi.combat.traceSegment(vp[0], vp[1] + 2.2, vp[2], cx, cy, cz);
          if (tr && tr.recId === c.id) return {x: tr.point[0], y: tr.point[1], z: tr.point[2], tankPos: [px, pz], heading: h};
        }
      }
      return null;
    }""")
    assert qy is not None, f"[{tag}] 清源楼找不到内部墙块直射测试点"
    qy_res = page.evaluate("""(qy) => {
      Yushi.combat.placeVehicle(qy.tankPos[0], qy.tankPos[1], qy.heading);
      Yushi.combat.setTestHeading(qy.heading);
      Yushi.combat.update(0.0001, {});
      for (let s = 0; s < 2; s++) {
        for (let w = 0; w < 35; w++) { Yushi.combat.update(1/60, {}); if (Yushi.combat.inspect().cooldown <= 0) break; }
        Yushi.combat.debugFireAt(qy.x, qy.y, qy.z);
        const wf = Yushi.combat.inspect().wallHitFx;
        for (let w = 0; w < 50; w++) { Yushi.combat.update(1/60, {}); if (Yushi.combat.inspect().wallHitFx > wf) break; }
      }
      window.__combatFreezeFrame = false;
      for (let w = 0; w < 150; w++) Yushi.combat.update(1/60, {});
      const gs = Yushi.combat.fineGroupsDetail(31);
      return gs.map(g => ({total: g.total, gone: g.chunks.filter(c=>c.gone).length, destroying: g.chunks.filter(c=>c.destroying).length}));
    }""", qy)
    others_zero = all(g["gone"] == 0 and g["destroying"] == 0 for g in qy_res[1:])
    assert 2 <= qy_res[0]["gone"] < qy_res[0]["total"] * 0.3 and others_zero, (
        f"[{tag}] 清源楼局部破坏波及未瞄准的其他建筑段: {qy_res}"
    )

    # 8. 战机：准星环投影=瞄准点、同帧落点=准星点、直射墙立面命中目标块、E 俯冲后落点仍精确
    page.evaluate("() => { window.__combatFreezeFrame = false; Yushi.combat.reset(false); }")
    page.evaluate("() => Yushi.combat.enter('plane')")
    page.wait_for_function("() => Yushi.combat.active === true && Yushi.combat.type === 'plane'", timeout=25000)

    plane_same = page.evaluate("""() => {
      const d = Yushi.combatDebug();
      const g = Yushi.combat.fineGroupsDetail(74)[0];
      const tx = g.baseX, tz = g.baseZ, px = tx, pz = tz - 95;
      const h = Math.atan2(tx - px, -(tz - pz));
      Yushi.combat.placeVehicle(px, pz, h);
      Yushi.combat.setTestHeading(h);
      for (let i = 0; i < 10; i++) Yushi.combat.update(1/60, {});
      Yushi.combat.presentFrame(d.camera);
      const aimObj = Yushi.combat.planeAimInfo();
      Yushi.combat.presentFrame(d.camera);
      const ins0 = Yushi.combat.inspect();
      const rp = Yushi.combat.projectWorld(aimObj.point[0], aimObj.point[1], aimObj.point[2]);
      const li0 = Yushi.combat.lastImpacts(), lastSeq = li0.length ? li0[li0.length-1].seq : 0;
      const okFire = Yushi.combat.fire();
      let newImp = null;
      for (let i = 0; i < 450; i++) {
        Yushi.combat.update(1/60, {});
        const li = Yushi.combat.lastImpacts();
        if (li.length && li[li.length-1].seq > lastSeq) {
          for (let k = 0; k < 4; k++) Yushi.combat.update(1/60, {});
          newImp = li[li.length - 1]; break;
        }
      }
      const imp = newImp ? newImp.point : null;
      const err = imp ? Math.hypot(imp[0]-aimObj.point[0], imp[1]-aimObj.point[1], imp[2]-aimObj.point[2]) : null;
      return {
        hud: ins0.hud, rp: rp ? [rp.x, rp.y] : null, w: innerWidth, h: innerHeight,
        okFire, aim: aimObj.point, err, impactRecId: newImp ? newImp.recId : null, expectedRecId: aimObj.recId
      };
    }""")
    assert plane_same["hud"]["reticleShown"] and plane_same["rp"] is not None, f"[{tag}] 战机准星环未显示: {plane_same}"
    assert abs(plane_same["rp"][0] - plane_same["hud"]["reticleX"]) < 2.0 and abs(plane_same["rp"][1] - plane_same["hud"]["reticleY"]) < 2.0, (
        f"[{tag}] HUD 准星环与瞄准点投影不一致: {plane_same}"
    )
    assert abs(plane_same["hud"]["reticleX"] - plane_same["w"] / 2) < 30 and abs(plane_same["hud"]["reticleY"] - plane_same["h"] / 2) < 30, (
        f"[{tag}] 战机准星偏离屏幕中心过远: {plane_same}"
    )
    assert plane_same["okFire"] and plane_same["err"] is not None and plane_same["err"] < 3.0, (
        f"[{tag}] 战机导弹落点与准星点不一致（同帧）: {plane_same}"
    )

    wall_plane = page.evaluate("""() => {
      const g31 = Yushi.combat.fineGroupsDetail(31);
      const wallPts = [];
      for (const gg of g31.slice(0, 2)) {
        const wc = gg.chunks.filter(c => c.by0 > gg.groundY + 6 && c.by0 < gg.groundY + 16).slice(0, 8);
        for (const c of wc) wallPts.push({x: (c.wx0+c.wx1)/2, y: (c.by0+c.by1)/2, z: (c.wz0+c.wz1)/2});
      }
      const secs = Yushi.combat.findTargetsNear(-700, 520, 420, 40, 'section').filter(t => !t.gone);
      for (const s of secs.slice(0, 20)) wallPts.push({x: s.x, y: s.y + s.h * 0.45, z: s.z});
      const angs = []; for (let k = 0; k < 12; k++) angs.push(k * Math.PI / 6);
      const pd = Yushi.combatDebug();
      let misses = 0;
      for (const wp of wallPts) {
        for (const ang of angs) {
          for (const D of [120, 160, 200]) {
            if (misses >= 36) return null;
            const px = wp.x - Math.sin(ang) * D, pz = wp.z + Math.cos(ang) * D;
            const h = Math.atan2(wp.x - px, -(wp.z - pz));
            Yushi.combat.placeVehicle(px, pz, h);
            Yushi.combat.setTestHeading(h);
            Yushi.combat.presentFrame(pd.camera);
            const pa = Yushi.combat.planeAimInfo();
            if (pa.recId !== null) return {aim: pa.point, recId: pa.recId};
            misses++;
          }
        }
      }
      return null;
    }""")
    assert wall_plane is not None, f"[{tag}] 战机找不到正对立面墙体的准星直射机位"
    wp_hit = page.evaluate("""() => {
      const pd = Yushi.combatDebug();
      Yushi.combat.presentFrame(pd.camera);
      const pa = Yushi.combat.planeAimInfo();
      const li0 = Yushi.combat.lastImpacts(), lastSeq = li0.length ? li0[li0.length-1].seq : 0;
      const ok = Yushi.combat.fire();
      let newImp = null;
      for (let i = 0; i < 450; i++) {
        Yushi.combat.update(1/60, {});
        const li = Yushi.combat.lastImpacts();
        if (li.length && li[li.length-1].seq > lastSeq) {
          for (let k = 0; k < 10; k++) Yushi.combat.update(1/60, {});
          newImp = li[li.length - 1]; break;
        }
      }
      const imp = newImp ? newImp.point : null;
      const err = imp ? Math.hypot(imp[0]-pa.point[0], imp[1]-pa.point[1], imp[2]-pa.point[2]) : null;
      return {ok, err, impactRecId: newImp ? newImp.recId : null, expectedRecId: pa.recId};
    }""")
    assert wp_hit["ok"] and wp_hit["err"] is not None and wp_hit["err"] < 3.0 and wp_hit["impactRecId"] == wp_hit["expectedRecId"] and wp_hit["expectedRecId"] is not None, (
        f"[{tag}] 战机直射墙立面未命中准星所指墙块: {wp_hit}"
    )

    dive_hit = page.evaluate("""() => {
      const pd = Yushi.combatDebug();
      Yushi.combat.reset(false);
      Yushi.combat.placeVehicle(-640, 720, Math.PI);
      Yushi.combat.setTestHeading(Math.PI);
      for (let i = 0; i < 20; i++) Yushi.combat.update(1/60, {});
      for (let i = 0; i < 28; i++) Yushi.combat.update(1/60, {e: true});
      Yushi.combat.presentFrame(pd.camera);
      const pa = Yushi.combat.planeAimInfo();
      Yushi.combat.presentFrame(pd.camera);
      const hud0 = Yushi.combat.inspect().hud;
      const rp = Yushi.combat.projectWorld(pa.point[0], pa.point[1], pa.point[2]);
      const pitchAtFire = Yushi.combat.pitch;
      const li0 = Yushi.combat.lastImpacts(), lastSeq = li0.length ? li0[li0.length-1].seq : 0;
      const ok = Yushi.combat.fire();
      let newImp = null;
      for (let i = 0; i < 450; i++) {
        Yushi.combat.update(1/60, {});
        const li = Yushi.combat.lastImpacts();
        if (li.length && li[li.length-1].seq > lastSeq) {
          for (let k = 0; k < 10; k++) Yushi.combat.update(1/60, {});
          newImp = li[li.length - 1]; break;
        }
      }
      const imp = newImp ? newImp.point : null;
      const err = imp ? Math.hypot(imp[0]-pa.point[0], imp[1]-pa.point[1], imp[2]-pa.point[2]) : null;
      return {ok, pitch: pitchAtFire, err, reticleX: hud0.reticleX, reticleY: hud0.reticleY, rp: rp ? [rp.x, rp.y] : null};
    }""")
    assert dive_hit["ok"] and dive_hit["pitch"] < -0.12 and dive_hit["err"] is not None and dive_hit["err"] < 3.0, (
        f"[{tag}] 按住 E 俯冲未形成俯角或俯冲导弹偏离准星: {dive_hit}"
    )
    assert dive_hit["rp"] is not None and abs(dive_hit["reticleX"] - dive_hit["rp"][0]) < 2 and abs(dive_hit["reticleY"] - dive_hit["rp"][1]) < 2, (
        f"[{tag}] 俯冲时 HUD 准星环未对准实际瞄准点: {dive_hit}"
    )

    # 收尾：清掉全部破坏与弹体，切回坦克并恢复到函数进入前的位置/朝向
    page.evaluate("() => { window.__combatFreezeFrame = false; Yushi.combat.reset(false); }")
    page.evaluate("() => Yushi.combat.enter('tank')")
    page.wait_for_function("() => Yushi.combat.active === true && Yushi.combat.type === 'tank'", timeout=25000)
    restore_pos = page.evaluate("""([x, z, h]) => {
      Yushi.combat.reset(false);
      Yushi.combat.placeVehicle(x, z, h);
      Yushi.combat.setTestHeading(h);
      Yushi.combat.update(0.0001, {});
      const ins = Yushi.combat.inspect();
      return {pos: ins.vehiclePos, touched: ins.touchedCount, destroyed: ins.destroyedCount, projectiles: ins.projectileCount, freeze: !!window.__combatFreezeFrame};
    }""", [start_state["pos"][0], start_state["pos"][2], start_state["heading"]])
    assert math.hypot(restore_pos["pos"][0] - start_state["pos"][0], restore_pos["pos"][2] - start_state["pos"][2]) < 2.0, (
        f"[{tag}] 测试后坦克位置未复原到进入前: {restore_pos} vs {start_state['pos']}"
    )
    assert restore_pos["touched"] == 0 and restore_pos["destroyed"] == 0 and restore_pos["projectiles"] == 0 and restore_pos["freeze"] is False, (
        f"[{tag}] 测试收尾世界状态未清干净: {restore_pos}"
    )
    assert not page.errors, f"[{tag}] 精细破坏测试期间出现 console.error / pageerror:\n" + "\n".join(page.errors[:20])
    print(f"[通过] [{tag}] 精细切片破坏（校门+清源楼）、墙面接触特效、打柱塌落、物理破洞、X 精确复原、战机准星/俯冲落点一致（{time.time() - t0:.1f}s）", flush=True)

def verify_traffic_and_crush(page, tag="desktop"):
    """交通防卡死 + 坦克碾压移动车辆不卡住 回归断言。执行完毕复位战斗状态。"""
    t0 = time.time()
    if page.evaluate("() => !Yushi.combat.active || Yushi.combat.type !== 'tank'"):
        page.evaluate("() => Yushi.combat.enter('tank')")
        page.wait_for_function("() => Yushi.combat.active === true && Yushi.combat.type === 'tank'", timeout=25000)
    start_state = page.evaluate("""() => {
      const ins = Yushi.combat.inspect();
      Yushi.combat.reset(false);
      Yushi.combat.update(1/60, {});
      return {pos: ins.vehiclePos, heading: Yushi.combat.heading};
    }""")
    page.evaluate("() => { Yushi.combat.reset(false); Yushi.combat.update(1/60, {}); }")
    # 1) 交通仿真 90s：行人/车辆不得长时间原地不动（玩家站位 2.6m 内除外）
    tr = page.evaluate("""() => {
      const dbg0 = Yushi.combatDebug();
      const px = dbg0.playerPos[0], pz = dbg0.playerPos[2];
      const dt = 1/30, steps = 2700;
      Yushi.debugStepTraffic(dt, 1);
      let cur = Yushi.trafficDebug();
      const last = cur.map(a => ({x: a.x, z: a.z, since: 0, slow: 0}));
      let t = 0;
      for (let s = 0; s < steps; s++) {
        Yushi.debugStepTraffic(dt, 1); t += dt;
        cur = Yushi.trafficDebug();
        for (let i = 0; i < cur.length && i < last.length; i++) {
          const a = cur[i], L = last[i];
          const moved = Math.hypot(a.x - L.x, a.z - L.z);
          if (moved > (a.walker ? 0.15 : 0.35)) { L.x = a.x; L.z = a.z; L.since = t; L.slow = 0; }
          else if (a.pace < 0.02 && Math.hypot(a.x - px, a.z - pz) > 2.6) L.slow += dt;
        }
      }
      const stuck = [];
      for (let i = 0; i < cur.length && i < last.length; i++) {
        const a = cur[i], L = last[i];
        if (t - L.since > 6 && L.slow > 3) stuck.push({kind: a.kind, x: +a.x.toFixed(1), z: +a.z.toFixed(1), since: +(t - L.since).toFixed(1), ghost: a.ghost});
      }
      return {count: cur.length, stuck: stuck.slice(0, 10), stuckCount: stuck.length};
    }""")
    assert tr["count"] > 400 and tr["stuckCount"] == 0, f"[{tag}] 交通仿真出现长时间卡死实体: {tr}"

    # 2) 坦克正面撞上移动车辆：车辆被碾压消失，坦克继续前进不卡住
    crash = page.evaluate("""() => {
      Yushi.combat.reset(false);
      const cand = Yushi.trafficDebug().filter(a => !a.walker && !a.virtual && (a.kind === 'Car' || a.kind === 'Taxi' || a.kind === 'Bus'));
      const tries = [];
      for (const c of cand.slice(0, 24)) {
        const fx = Math.sin(c.angle), fz = Math.cos(c.angle);
        const px = c.x - fx * 10, pz = c.z - fz * 10;
        const h = Math.atan2(c.x - px, -(c.z - pz));
        if (Yushi.obstacleAt(px, pz, h)) { tries.push({skip: 'placedBlocked'}); continue; }
        let blocked = null;
        for (let d = 3; d <= 8; d += 1.5) {
          const hit = Yushi.obstacleAt(px + Math.sin(h) * d, pz - Math.cos(h) * d, h);
          if (hit && !(hit.kind === 'Car' || hit.kind === 'Taxi' || hit.kind === 'Bus')) { blocked = hit.kind; break; }
        }
        if (blocked) { tries.push({skip: 'pathBlocked:' + blocked}); continue; }
        Yushi.combat.placeVehicle(px, pz, h);
        Yushi.combat.setTestHeading(h);
        Yushi.combat.update(0.0001, {});
        const p0 = Yushi.combat.inspect().vehiclePos;
        let goneAt = -1, movedTo = 0;
        for (let i = 0; i < 180; i++) {
          Yushi.combat.update(1/60, {w: true});
          const vp = Yushi.combat.inspect().vehiclePos;
          movedTo = Math.hypot(vp[0] - p0[0], vp[2] - p0[2]);
          if (goneAt < 0 && !Yushi.trafficDebug().some(a => a.kind === c.kind && Math.abs(a.x - c.x) < 1.0 && Math.abs(a.z - c.z) < 1.0)) goneAt = i;
          if (movedTo > 22) break;
        }
        tries.push({kind: c.kind, goneAt, movedTo: +movedTo.toFixed(1)});
        if (goneAt >= 0 && movedTo > 12) return {ok: true, tries, ins: Yushi.combat.inspect()};
      }
      return {ok: false, tries};
    }""")
    assert crash["ok"], f"[{tag}] 坦克撞移动车辆后未能碾压/继续前进: {crash}"
    cri = crash.get("ins") or {}
    assert cri.get("crushedTraffic", 0) >= 1 and cri.get("score", 0) > 0 and cri.get("combo", 0) >= 1, (
        f"[{tag}] 坦克碾压移动车辆未计入战果/连击: crushedTraffic={cri.get('crushedTraffic')} score={cri.get('score')} combo={cri.get('combo')}"
    )
    # 复位到函数进入前的坦克位置/朝向，避免污染后续套件
    rest = page.evaluate("""([x, z, h]) => {
      Yushi.combat.reset(false);
      Yushi.combat.placeVehicle(x, z, h);
      Yushi.combat.setTestHeading(h);
      Yushi.combat.update(0.0001, {});
      return Yushi.combat.inspect().vehiclePos;
    }""", [start_state["pos"][0], start_state["pos"][2], start_state["heading"]])
    assert math.hypot(rest[0] - start_state["pos"][0], rest[2] - start_state["pos"][2]) < 2.0, (
        f"[{tag}] 交通/碾压测试后坦克未复原: {rest} vs {start_state['pos']}"
    )
    assert not page.errors, f"[{tag}] 交通/碾压测试期间出现 console.error / pageerror:\n" + "\n".join(page.errors[:20])
    print(f"[通过] [{tag}] 交通防卡死（90s 仿真 0 卡死）+ 坦克碾压移动车辆继续前进（{time.time() - t0:.1f}s）", flush=True)

def verify_building_fracture(page, tag="desktop"):
    """普通建筑（非精细切片的 Architecture）：命中破口/裂纹贴花 + 致死分块解体塌落 + 复原 回归断言。"""
    t0 = time.time()
    if page.evaluate("() => !Yushi.combat.active || Yushi.combat.type !== 'tank'"):
        page.evaluate("() => Yushi.combat.enter('tank')")
        page.wait_for_function("() => Yushi.combat.active === true && Yushi.combat.type === 'tank'", timeout=25000)
    start_state = page.evaluate("""() => {
      const ins = Yushi.combat.inspect();
      Yushi.combat.reset(false);
      Yushi.combat.update(1/60, {});
      return {pos: ins.vehiclePos, heading: Yushi.combat.heading};
    }""")
    picked = page.evaluate("""() => {
      Yushi.combat.reset(false);
      const list = Yushi.combat.findTargetsNear(0, 0, 6000, 99999, 'building').filter(t => t.kind === 'Architecture' && !t.isChunk && t.baseHp <= 4 && t.h >= 10 && t.h <= 42);
      const arch = list.map(t => Yushi.combat.recordById(t.id)).filter(Boolean);
      const insideAny = (x, z, pad) => arch.some(o => x > o.wx0 - pad && x < o.wx1 + pad && z > o.wz0 - pad && z < o.wz1 + pad);
      for (const rec of arch) {
        if (rec.r < 6 || rec.r > 24) continue;
        let iso = true;
        for (const o of arch) {
          if (o.id === rec.id) continue;
          if (o.wx1 > rec.wx0 - 1 && o.wx0 < rec.wx1 + 1 && o.wz1 > rec.wz0 - 1 && o.wz0 < rec.wz1 + 1) { iso = false; break; }
        }
        if (!iso) continue;
        const tx = rec.x, ty = rec.y + rec.h * .38, tz = rec.z;
        const dist = Math.max(22, rec.r * 1.15 + 14);
        for (let a = 0; a < 32; a++) {
          const ang = a / 32 * Math.PI * 2;
          const px = tx + Math.cos(ang) * dist, pz = tz + Math.sin(ang) * dist;
          if (insideAny(px, pz, 1.5)) continue;
          if (Yushi.obstacleAt(px, pz, 0)) continue;
          const h = Math.atan2(tx - px, -(tz - pz));
          Yushi.combat.placeVehicle(px, pz, h); Yushi.combat.setTestHeading(h); Yushi.combat.update(1/60, {});
          const vp = Yushi.combat.inspect().vehiclePos;
          const eye = [vp[0], vp[1] + 2.2, vp[2]];
          const tr = Yushi.combat.traceSegment(eye[0], eye[1], eye[2], tx, ty, tz);
          if (!tr || tr.recId !== rec.id || tr.dist < 12) continue;
          const relH = tr.point[1] - vp[1];
          if (relH < 1.0 || relH > rec.h * .8) continue;
          const chk = Yushi.combat.traceSegment(eye[0], eye[1], eye[2], tr.point[0], tr.point[1], tr.point[2]);
          if (!chk || chk.recId !== rec.id) continue;
          Yushi.combat.reset(false);
          return {id: rec.id, baseHp: rec.baseHp, px, pz, hd: h, point: tr.point, dist: tr.dist};
        }
      }
      return null;
    }""")
    assert picked, f"[{tag}] 找不到可用于分块解体测试的独立普通建筑"
    tid = picked["id"]

    def fire_at_point(pt):
        seq0 = page.evaluate("() => { const a = Yushi.combat.lastImpacts(); return a.length ? a[a.length - 1].seq : 0; }")
        for attempt in range(3):
            step_idle(page, 120)  # wait for main-gun reload & settle
            page.evaluate("([x, y, z]) => { Yushi.combat.debugFireAt(x, y, z); }", pt)
            for _ in range(200):
                imp = page.evaluate("""([seq0]) => {
                  Yushi.combat.update(1/60, {});
                  const a = Yushi.combat.lastImpacts();
                  const l = a.length ? a[a.length - 1] : null;
                  return l && l.seq > seq0 ? l : null;
                }""", [seq0])
                if imp:
                    return imp
        return None

    page.evaluate("""([c]) => {
      Yushi.combat.reset(false);
      Yushi.combat.placeVehicle(c.px, c.pz, c.hd);
      Yushi.combat.setTestHeading(c.hd);
      Yushi.combat.update(1/60, {});
    }""", [picked])
    before = page.evaluate("(id) => Yushi.combat.recordById(id)", tid)
    assert before["hp"] == before["baseHp"] and before["meshVisible"] is True and before["uGone"] is False, f"[{tag}] 分块测试建筑初始状态异常: {before}"
    ins0 = page.evaluate("() => Yushi.combat.inspect()")

    # 1) 第一发（非致死）：墙面必须留下焦痕 + 破口贴花，飞溅碎砖增加，且不触发分块解体
    imp1 = fire_at_point(picked["point"])
    assert imp1 and imp1["recId"] == tid, f"[{tag}] 第一发未命中建筑 {tid}: {imp1}"
    step_idle(page, 30)
    rec1 = page.evaluate("(id) => Yushi.combat.recordById(id)", tid)
    ins1 = page.evaluate("() => Yushi.combat.inspect()")
    assert rec1["destroying"] is False and rec1["destroyed"] is False and 0 < rec1["hp"] < rec1["baseHp"], (
        f"[{tag}] 非致死命中后血量/状态异常: hp={rec1['hp']}/{rec1['baseHp']} destroying={rec1['destroying']}"
    )
    d_scorch = ins1["scorchSpawned"] - ins0["scorchSpawned"]
    d_crater = ins1["craterSpawned"] - ins0["craterSpawned"]
    d_chips = ins1["wallChipsSpawned"] - ins0["wallChipsSpawned"]
    d_hits = ins1["wallHitFx"] - ins0["wallHitFx"]
    assert d_hits >= 1 and d_scorch >= 1 and d_crater >= 1, (
        f"[{tag}] 命中墙面缺少焦痕/破口贴花: +wallHitFx={d_hits} +scorch={d_scorch} +crater={d_crater}"
    )
    assert d_chips >= 10, f"[{tag}] 命中碎砖飞溅数量过少: +{d_chips}"
    assert ins1["buildingBlocksSpawned"] == ins0["buildingBlocksSpawned"] and ins1["buildingFracturesActive"] == 0, (
        f"[{tag}] 非致死命中不应触发建筑分块解体: blocks {ins0['buildingBlocksSpawned']}->{ins1['buildingBlocksSpawned']} active={ins1['buildingFracturesActive']}"
    )
    assert ins1["fx"]["available"] is True and ins1["fx"]["active"] > 0, f"[{tag}] 命中后 game-vfx 粒子未激活: {ins1['fx']}"

    # 2) 第二发（致死）：立即进入分块解体（独立刚体块 ≤ 24，原网格隐藏），随后在有限时间内全部落地并彻底消失
    imp2 = fire_at_point(picked["point"])
    assert imp2 and imp2["recId"] == tid, f"[{tag}] 第二发未命中建筑 {tid}: {imp2}"
    death = page.evaluate("""([id]) => {
      for (let i = 0; i < 160; i++) {
        Yushi.combat.update(1/60, {});
        const r = Yushi.combat.recordById(id);
        const ins = Yushi.combat.inspect();
        if (r.destroying || r.destroyed) {
          return {tick: i + 1, destroying: r.destroying, destroyed: r.destroyed, gone: r.gone, hp: r.hp,
                  meshVisible: r.meshVisible, uGone: r.uGone, spawned: ins.buildingBlocksSpawned,
                  alive: ins.buildingBlocksAlive, active: ins.buildingFracturesActive, destroyedCount: ins.destroyedCount};
        }
      }
      return null;
    }""", [tid])
    assert death is not None and death["destroying"] is True and death["destroyed"] is False, f"[{tag}] 致死命中后未进入分块解体: {death}"
    spawned_count = death["spawned"] - ins0["buildingBlocksSpawned"]
    assert 8 <= spawned_count <= 24, f"[{tag}] 普通建筑分块数量异常（更细的楼层/开间分块应 8~24 块，且封顶 24 控制性能）: {spawned_count}"
    assert death["alive"] >= 2 and death["active"] == 1, f"[{tag}] 分块解体未激活刚体块: {death}"
    assert death["uGone"] is True and death["meshVisible"] is False, f"[{tag}] 分块解体开始时原整栋网格未隐藏: {death}"
    assert death["hp"] <= 0, f"[{tag}] 进入解体时 hp 应 ≤ 0: {death['hp']}"

    trace = page.evaluate("""([id]) => {
      const out = {ticks: 0, peakAlive: 0, peakDraw: 0, peakActive: 0, done: null};
      for (let i = 0; i < 200; i++) {
        const t = performance.now();
        Yushi.combat.update(1/60, {});
        const ms = performance.now() - t;
        const r = Yushi.combat.recordById(id);
        const ins = Yushi.combat.inspect();
        out.ticks = i + 1;
        if (ins.buildingBlocksAlive > out.peakAlive) out.peakAlive = ins.buildingBlocksAlive;
        if (ins.buildingFracturesActive > out.peakActive) out.peakActive = ins.buildingFracturesActive;
        if (ins.fx.drawCalls > out.peakDraw) out.peakDraw = ins.fx.drawCalls;
        if (ms > 40) out.slowTick = (out.slowTick || 0) + 1;
        if (r.destroyed) {
          out.done = {destroyed: r.destroyed, gone: r.gone, meshVisible: r.meshVisible, uGone: r.uGone,
                      alive: ins.buildingBlocksAlive, active: ins.buildingFracturesActive,
                      spawned: ins.buildingBlocksSpawned, destroyedCount: ins.destroyedCount};
          break;
        }
      }
      return out;
    }""", [tid])
    assert trace["done"] is not None, f"[{tag}] 普通建筑分块塌落未在 3.3s 内完成: {trace}"
    d = trace["done"]
    assert trace["peakAlive"] >= 2 and trace["peakActive"] == 1, f"[{tag}] 塌落过程刚体块未经历活动期: {trace}"
    assert d["alive"] == 0 and d["active"] == 0 and d["gone"] is True and d["meshVisible"] is False, (
        f"[{tag}] 塌落结束后仍有残留块/未隐藏: {d}"
    )
    assert d["spawned"] == death["spawned"], f"[{tag}] 塌落期间分块计数异常变化: {death['spawned']} -> {d['spawned']}"
    assert d["destroyedCount"] >= 1, f"[{tag}] 塌落完成后摧毁计数未增加: {d['destroyedCount']}"
    assert trace["ticks"] <= 150, f"[{tag}] 普通建筑塌落历时过长（{trace['ticks']} tick）"
    assert trace["peakDraw"] <= 22, f"[{tag}] 塌落期间 drawCalls 峰値过高: {trace['peakDraw']}"
    assert not trace.get("slowTick"), f"[{tag}] 塌落期间出现 {trace['slowTick']} 个 >40ms 的 update 卡顿 tick"

    # 2.5) 玩法：摧毁计分 + 连击 + 右下角战果提示
    kill_ins = page.evaluate("() => { Yushi.combat.update(1/60, {}); return Yushi.combat.inspect(); }")
    assert kill_ins["score"] > 0 and kill_ins["lastGain"] > 0 and kill_ins["combo"] >= 1 and kill_ins["comboMax"] == kill_ins["combo"], (
        f"[{tag}] 摧毁目标后战果/连击未累计: score={kill_ins['score']} gain={kill_ins['lastGain']} combo={kill_ins['combo']} max={kill_ins['comboMax']}"
    )
    assert kill_ins["hint"] and "刚摧毁" in kill_ins["hint"] and " 分" in kill_ins["hint"] and "已毁 " in kill_ins["hint"], (
        f"[{tag}] 摧毁后右下角提示未显示得分/连击: {kill_ins['hint']!r}"
    )

    # 3) X / reset 恢复：原建筑完整复原，无残留刚体块，战果/连击/冷却全部清零
    reset_res = page.evaluate("""([x, y, z]) => {
      const pt = [x, y + 80, z];
      if (Yushi.combat.inspect().cooldown <= 0) Yushi.combat.debugFireAt(pt[0], pt[1], pt[2]);
      const cdBefore = Yushi.combat.inspect().cooldown;
      Yushi.combat.reset(false); Yushi.combat.update(1/60, {});
      const ins = Yushi.combat.inspect();
      return {cdBefore, cooldown: ins.cooldown, score: ins.score, combo: ins.combo, comboMax: ins.comboMax, lastGain: ins.lastGain, hint: ins.hint};
    }""", picked["point"])
    assert reset_res["cdBefore"] > 0, f"[{tag}] 开火后冷却未生效: {reset_res}"
    assert reset_res["cooldown"] == 0, f"[{tag}] X 恢复后主炮冷却未清零（仍无法立即开炮）: {reset_res}"
    assert reset_res["score"] == 0 and reset_res["combo"] == 0 and reset_res["comboMax"] == 0 and reset_res["lastGain"] == 0, (
        f"[{tag}] X 恢复后战果/连击未清零: {reset_res}"
    )
    after = page.evaluate("(id) => Yushi.combat.recordById(id)", tid)
    ins_after = page.evaluate("() => Yushi.combat.inspect()")
    assert after["hp"] == before["hp"] and after["destroying"] is False and after["destroyed"] is False, f"[{tag}] 恢复后血量/状态异常: {after}"
    assert after["meshVisible"] is True and after["uGone"] is False and after["gone"] is False, f"[{tag}] 恢复后原建筑网格未重新显示: {after}"
    assert all(approx(a, b, 1e-4) for a, b in zip(after["meshPos"], before["meshPos"])), f"[{tag}] 恢复后建筑位置偏移: {after['meshPos']} vs {before['meshPos']}"
    assert all(approx(a, b, 1e-4) for a, b in zip(after["meshScale"], before["meshScale"])), f"[{tag}] 恢复后建筑缩放异常: {after['meshScale']} vs {before['meshScale']}"
    assert ins_after["buildingBlocksAlive"] == 0 and ins_after["buildingFracturesActive"] == 0, (
        f"[{tag}] 恢复后仍有残留分块: alive={ins_after['buildingBlocksAlive']} active={ins_after['buildingFracturesActive']}"
    )

    # 复位坦克位置/朝向，避免污染后续套件
    rest = page.evaluate("""([x, z, h]) => {
      Yushi.combat.reset(false);
      Yushi.combat.placeVehicle(x, z, h);
      Yushi.combat.setTestHeading(h);
      Yushi.combat.update(0.0001, {});
      return Yushi.combat.inspect().vehiclePos;
    }""", [start_state["pos"][0], start_state["pos"][2], start_state["heading"]])
    assert math.hypot(rest[0] - start_state["pos"][0], rest[2] - start_state["pos"][2]) < 2.0, (
        f"[{tag}] 分块测试后坦克未复原: {rest} vs {start_state['pos']}"
    )
    assert not page.errors, f"[{tag}] 建筑分块解体测试期间出现 console.error / pageerror:\n" + "\n".join(page.errors[:20])
    print(f"[通过] [{tag}] 普通建筑命中破口贴花 + 分块解体塌落（{spawned_count} 块，{trace['ticks']} tick / {trace['ticks']/60:.2f}s 落尽，峰值 drawCalls {trace['peakDraw']}）+ 复原（{time.time() - t0:.1f}s）", flush=True)


def run_desktop(browser, base_url, out_dir):
    print("\n========== 套件 1：桌面 HTTP 全套硬断言 ==========", flush=True)
    t0 = time.time()
    ctx = browser.new_context(viewport={"width": 1280, "height": 800}, service_workers="block")
    page = ctx.new_page()
    attach_watchers(page, "desktop")
    # 本轮桌面套件全程在“模拟 Global Speed 热键拦截”环境下跑，确保修复后 WASD 与全部快捷键稳定可用。
    page.add_init_script(KEY_CONFLICT_SIM_JS)
    boot_page(page, f"{base_url}?lite=0")

    # 0. 初始状态与真实模型
    ins0 = page.evaluate("() => Yushi.combat.inspect()")
    assert not ins0["active"], "页面初始化后不应自动进入战斗"
    assert ins0["models"]["tank"] and ins0["models"]["plane"], f"精细模型未就绪: {ins0['models']}"
    assert ins0["models"]["tankMeshes"] >= 20 and ins0["models"]["planeMeshes"] >= 20, f"精细模型网格过少: {ins0['models']}"
    assert ins0["models"]["tankMeshes"] == 31 and ins0["models"]["planeMeshes"] == 50, f"非预期模型网格数: {ins0['models']}"
    assert page.locator("#combatHud").count() == 0, "旧的上方 #combatHud 专用面板未从 DOM 移除"
    btn_html = page.locator("#combatButton").inner_html()
    assert "<svg" in btn_html and "<small>B</small>" in btn_html, "#combatButton 图标或快捷键提示被覆盖"
    spawn_pos = ins0["playerPos"]
    print("[通过] 初始模型预加载：坦克 31 网格、飞机 50 网格，按钮 SVG/B 标记完好", flush=True)

    # 0b. 键盘焦点吸收器：模拟 Global Speed 类倍速扩展在 window 捕获阶段 stopImmediatePropagation。
    focus_id = page.evaluate("() => document.activeElement && document.activeElement.id")
    assert focus_id == "keySink", f"桌面端初始焦点未落在只读键盘吸收器上: {focus_id!r}"
    # 先复现根因：焦点一旦掉到 body，扩展会吞掉 W 并弹出左上角速度数字 1.0，游戏收不到键。
    repro = page.evaluate("""() => {
      window.__gsSimBlocked.length = 0;
      document.getElementById('keySink').blur();
      return document.activeElement === document.body || document.activeElement === document.documentElement;
    }""")
    assert repro, "无法把焦点移到 body 以复现扩展劫持"
    page.keyboard.down("w")
    blocked_repro = page.evaluate("() => window.__gsSimBlocked.slice()")
    assert blocked_repro == ["KeyW"], f"模拟扩展未在焦点丢失时拦截 W: {blocked_repro}"
    assert "w" not in page.evaluate("() => Yushi.combatDebug().keysDown"), "焦点丢失时 W 不应写入 keys（应被扩展吞掉）"
    assert page.locator("#gsSimHud").inner_text() == "1.0", "模拟扩展未显示左上角速度数字 1.0"
    page.keyboard.up("w")
    # 恢复焦点后：只读输入让扩展提前返回，W/A/S/D 全部送达游戏，左上角速度数字不再出现。
    page.evaluate("""() => {
      document.getElementById('keySink').focus({preventScroll:true});
      window.__gsSimBlocked.length = 0;
      document.getElementById('gsSimHud')?.remove();
    }""")
    for key in ("w", "a", "s", "d"):
        page.keyboard.down(key)
        assert key in page.evaluate("() => Yushi.combatDebug().keysDown"), f"扩展环境下按 {key.upper()} 未写入 keys"
        page.keyboard.up(key)
        assert key not in page.evaluate("() => Yushi.combatDebug().keysDown"), f"扩展环境下松开 {key.upper()} 未清除 keys"
    blocked_after = page.evaluate("() => window.__gsSimBlocked.slice()")
    assert blocked_after == [], f"焦点吸收器生效后仍被模拟扩展拦截: {blocked_after}"
    assert page.locator("#gsSimHud").count() == 0, "焦点吸收器生效后左上角仍出现倍速数字"
    print("[通过] 扩展冲突回归：焦点丢失可复现 W 被吞+左上角 1.0；只读吸收器让 WASD 全部送达且扩展零拦截", flush=True)

    # 1. 奶嘴模式按 B 拒绝进入战斗
    page.locator("#modes button").nth(2).click()
    assert page.evaluate("() => document.activeElement && document.activeElement.id") == "keySink", "点击模式按钮后焦点未回到键盘吸收器"
    assert page.evaluate("() => Yushi.combatDebug().choice") == 2, "未能切换到奶嘴模式"
    page.keyboard.press("b")
    page.wait_for_timeout(300)
    assert page.evaluate("() => Yushi.combat.active") is False, "奶嘴模式按 B 不应进入战斗"
    page.locator("#combatButton").click()
    page.wait_for_timeout(400)
    assert page.evaluate("() => Yushi.combat.active") is False, "奶嘴模式点击战斗按钮不应进入战斗"
    assert page.evaluate("() => Yushi.combatDebug().choice") == 2
    page.locator("#modes button").nth(0).click()
    assert page.evaluate("() => Yushi.combatDebug().choice") == 0, "切回奶娃失败"
    print("[通过] 奶嘴模式隔离：按 B 与点按钮均拒绝进入战斗", flush=True)

    # 2. 俯瞰互斥（进入战斗自动退出俯瞰，战斗中禁用俯瞰）、地图与拍照互斥
    page.keyboard.press("v")
    page.wait_for_timeout(200)
    assert page.evaluate("() => Yushi.combatDebug().over") is True, "按 V 未进入俯瞰"
    page.keyboard.press("b")
    page.wait_for_function("() => Yushi.combat.active === true", timeout=20000)
    dbg = page.evaluate("() => Yushi.combatDebug()")
    assert dbg["over"] is False and dbg["choice"] == 0, f"从俯瞰进入战斗后状态异常: {dbg}"
    page.keyboard.press("b")
    assert page.evaluate("() => Yushi.combat.active") is False, "按 B 退出战斗失败"

    page.keyboard.press("g")
    page.wait_for_function("() => Yushi.combatDebug().atlasOpen === true", timeout=10000)
    page.keyboard.press("b")
    page.wait_for_timeout(300)
    assert page.evaluate("() => Yushi.combat.active") is False, "地图打开时按 B 不应进入战斗"
    page.evaluate("() => document.getElementById('atlas').close()")
    page.wait_for_function("() => Yushi.combatDebug().atlasOpen === false", timeout=10000)

    page.locator("#photo").click()
    page.wait_for_function("() => Yushi.combatDebug().studioActive === true", timeout=10000)
    assert page.evaluate("() => document.activeElement && document.activeElement.id") == "keySink", "进入拍照模式后焦点未回到键盘吸收器"
    page.keyboard.down("w")
    assert "w" in page.evaluate("() => Yushi.combatDebug().keysDown"), "拍照模式下 W 未送达（被键盘吸收器或扩展吞掉）"
    page.keyboard.up("w")
    assert "w" not in page.evaluate("() => Yushi.combatDebug().keysDown"), "拍照模式下松开 W 未清除"
    page.keyboard.press("b")
    page.wait_for_timeout(300)
    assert page.evaluate("() => Yushi.combat.active") is False, "拍照模式按 B 不应进入战斗"
    page.keyboard.press("Escape")
    page.wait_for_function("() => Yushi.combatDebug().studioActive === false", timeout=10000)
    print("[通过] 俯瞰 / 地图 / 拍照与战斗互斥", flush=True)

    # 3. 真模型加载、坦克贴地与初始朝向
    page.keyboard.press("b")
    page.wait_for_function("() => Yushi.combat.active === true", timeout=20000)
    force_frame(page)
    ins = page.evaluate("() => Yushi.combat.inspect()")
    dbg = page.evaluate("() => Yushi.combatDebug()")
    assert ins["type"] == "tank" and ins["tankVisible"] and not ins["planeVisible"]
    assert ins["hasRealModel"] and ins["meshCount"] == 31, f"坦克不是真模型: {ins}"
    assert abs(ins["minY"] - (ins["ground"] + 0.02)) < 0.15, f"坦克底部悬空/陷地: minY={ins['minY']} ground={ins['ground']}"
    assert abs(dbg["playerRotY"] - (math.pi - ins["heading"])) < 1e-3, "角色朝向与航向约定不一致"
    fwd_dot_nose = dot2(ins["forward"][0], ins["forward"][2], ins["nose"][0], ins["nose"][2])
    assert fwd_dot_nose > 0.999, "车头本地 -Z 与航向前向不一致"
    cam_hlen = math.hypot(dbg["camDir"][0], dbg["camDir"][2])
    cam_fwd_dot = dot2(dbg["camDir"][0] / cam_hlen, dbg["camDir"][2] / cam_hlen, ins["forward"][0], ins["forward"][2])
    assert cam_fwd_dot > 0.99, f"镜头水平朝向与车头不一致: {cam_fwd_dot}"
    assert dbg["actorVisible"] is False and dbg["catVisible"] is False and dbg["mouthVisible"] is False
    assert dbg["disabled"]["home"] and dbg["disabled"]["view"] and dbg["disabled"]["photo"] and dbg["disabled"]["openMap"]
    assert all(dbg["disabled"]["modes"])
    assert page.locator("#combatButton").get_attribute("aria-pressed") == "true"
    assert page.locator("#modes button").nth(0).get_attribute("aria-pressed") == "false"

    # 右下角纯文字提示（无面板背景、位置在右下、文案非旧固定文案）
    assert page.locator("#combatTip").is_visible() is True
    tip_info = page.evaluate("""() => {
      const el = document.getElementById('combatTip'), r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return { inNav: el.parentElement.tagName === 'NAV', x: r.x, y: r.y, w: r.width, h: r.height,
        bg: cs.backgroundColor, moveHidden: document.getElementById('moveHelp').hidden,
        extraHidden: document.getElementById('navExtraHelp').hidden, text: el.textContent, vw: innerWidth, vh: innerHeight };
    }""")
    assert tip_info["inNav"] and tip_info["x"] > 200 and tip_info["y"] > tip_info["vh"] * 0.5, f"提示未在右下角 nav 内: {tip_info}"
    assert tip_info["bg"] in ("rgba(0, 0, 0, 0)", "transparent"), f"右下角提示不应有面板背景: {tip_info['bg']}"
    assert tip_info["moveHidden"] and tip_info["extraHidden"] and tip_info["text"].strip(), f"旧漫游提示未隐藏或战斗提示为空: {tip_info}"
    page.screenshot(path=str(out_dir / "desktop_tank_initial.png"))
    print("[通过] 坦克真模型贴地、车头/移动/角色/镜头方向初态一致、右下角纯文字提示就位", flush=True)

    # 4. 真实 W 键前进：车头、位移、角色、镜头方向一致
    clear_h = page.evaluate("""() => {
      const c = Yushi.combat, [x0,,z0] = c.inspect().vehiclePos;
      const trySpot = (x, z) => {
        for (let i = 0; i < 48; i++) {
          const h = i / 48 * Math.PI * 2, s = Math.sin(h), co = -Math.cos(h);
          let ok = true;
          const gy0 = Yushi.combat.inspect().ground;
          for (let d = 0.5; d <= 18; d += 0.5) {
            if (!c.canTankPlace(x + s * d, z + co * d, h)) { ok = false; break; }
          }
          if (ok) { c.setTestHeading(h); c.update(0.0001, {}); return h; }
        }
        return null;
      };
      let h = trySpot(x0, z0);
      if (h !== null) return h;
      // 出生点若停得离校门栏杆近，换到附近空地再测前进
      for (const r of [8, 14, 22, 32]) {
        for (let a = 0; a < 24; a++) {
          const ang = a / 24 * Math.PI * 2;
          const px = x0 + Math.cos(ang) * r, pz = z0 + Math.sin(ang) * r;
          if (!c.canTankPlace(px, pz, 0)) continue;
          c.placeVehicle(px, pz, 0);
          const q = c.inspect().vehiclePos;
          h = trySpot(q[0], q[2]);
          if (h !== null) return h;
        }
      }
      return null;
    }""")
    assert clear_h is not None, "坦克附近找不到直线净空测试车道"
    pos0 = page.evaluate("() => Yushi.combat.inspect().vehiclePos")
    page.keyboard.down("w")
    assert "w" in page.evaluate("() => Yushi.combatDebug().keysDown"), "W 按下后未写入 main 的 keys"
    ins_w = step_combat(page, 34)
    page.keyboard.up("w")
    assert "w" not in page.evaluate("() => Yushi.combatDebug().keysDown"), "W 松开后未从 keys 清除"
    dx, dz = ins_w["vehiclePos"][0] - pos0[0], ins_w["vehiclePos"][2] - pos0[2]
    dist_moved = math.hypot(dx, dz)
    assert dist_moved > 2.0, f"坦克按 W 移动距离过小: {dist_moved}"
    move_dot_nose = dot2(dx / dist_moved, dz / dist_moved, ins_w["nose"][0], ins_w["nose"][2])
    assert move_dot_nose > 0.98, f"移动方向与车头不一致: dot={move_dot_nose}"
    force_frame(page)
    dbg_w = page.evaluate("() => Yushi.combatDebug()")
    chlen = math.hypot(dbg_w["camDir"][0], dbg_w["camDir"][2])
    assert dot2(dbg_w["camDir"][0] / chlen, dbg_w["camDir"][2] / chlen, dx / dist_moved, dz / dist_moved) > 0.99, "转向/移动后镜头未朝向移动方向"
    assert abs(ins_w["minY"] - (ins_w["ground"] + 0.02)) < 0.15, "移动后坦克未贴地"
    assert "km/h" in ins_w["hint"] and "已毁" in ins_w["hint"], f"行进时右下角提示未随车速状态变化: {ins_w['hint']}"
    print(f"[通过] W 前进：位移 {dist_moved:.2f}m，移动/车头点积 {move_dot_nose:.4f}，镜头跟随，提示='{ins_w['hint'].splitlines()[0]}'", flush=True)

    # 5. A/D 转向方向（屏幕左右）验证
    cam_d = page.evaluate("() => Yushi.combatDebug().camDir")
    right_x, right_z = -cam_d[2], cam_d[0]  # horizontal forward cross up -> screen right
    rl = math.hypot(right_x, right_z)
    right_x, right_z = right_x / rl, right_z / rl
    h0 = page.evaluate("() => Yushi.combat.heading")
    page.keyboard.down("d")
    step_combat(page, 32)
    page.keyboard.up("d")
    h_d = page.evaluate("() => Yushi.combat.heading")
    fwd_d = page.evaluate("() => Yushi.combat.forwardVector().toArray()")
    assert wrap_pi(h_d - h0) > 0.3, f"D 键航向增量方向错误: h0={h0} hD={h_d}"
    assert dot2(fwd_d[0], fwd_d[2], right_x, right_z) > 0.2, "D 键应向屏幕右侧转，结果朝左"
    page.keyboard.down("a")
    step_combat(page, 38)
    page.keyboard.up("a")
    h_a = page.evaluate("() => Yushi.combat.heading")
    assert wrap_pi(h_a - h_d) < -0.35, f"A 键应向屏幕左侧转: hD={h_d} hA={h_a}"
    force_frame(page)
    dbg_turn = page.evaluate("() => Yushi.combatDebug()")
    ins_turn = page.evaluate("() => Yushi.combat.inspect()")
    chlen = math.hypot(dbg_turn["camDir"][0], dbg_turn["camDir"][2])
    assert dot2(dbg_turn["camDir"][0] / chlen, dbg_turn["camDir"][2] / chlen, ins_turn["forward"][0], ins_turn["forward"][2]) > 0.99
    assert approx(dbg_turn["yaw"], ins_turn["heading"], 1e-3), "镜头 yaw 与航向不一致"
    page.screenshot(path=str(out_dir / "desktop_tank_turned.png"))
    print("[通过] A 左 D 右与屏幕左右一致，转向后车头/镜头/角色朝向仍统一", flush=True)

    # 6. 空格开火且不跳跃；R/E/1-3/V/G 在战斗中不串扰
    pcount_before = page.evaluate("() => Yushi.combat.inspect().projectileCount")
    page.keyboard.down(" ")
    assert " " in page.evaluate("() => Yushi.combatDebug().keysDown"), "空格未写入 keys"
    ins_fire = step_combat(page, 2)
    page.keyboard.up(" ")
    assert ins_fire["projectileCount"] > pcount_before, "空格未发射炮弹"
    last_dir = ins_fire["projectileDirs"][-1]
    fvec = ins_fire["forward"]
    assert dot2(last_dir[0], last_dir[2], fvec[0], fvec[2]) / (math.hypot(last_dir[0], last_dir[2]) or 1) > 0.99, (
        f"炮弹初速方向与车头航向不一致: dir={last_dir} forward={fvec}"
    )
    assert page.evaluate("() => Yushi.combatDebug().leap") is False, "战斗中空格触发了跳跃"
    assert "装填" in ins_fire["hint"] or "命中" in ins_fire["hint"], f"刚开炮后提示未切到装填/命中状态: {ins_fire['hint']}"
    step_idle(page, 35)  # 冷却结束后提示回到就绪/待命/附近目标
    hint_ready = page.evaluate("() => Yushi.combat.inspect().hint")
    assert "装填" not in hint_ready and "W/S" in hint_ready, f"炮冷却结束后提示未恢复: {hint_ready}"

    before_h, before_p = ins_turn["heading"], ins_turn["vehiclePos"]
    for k in ["1", "2", "3", "r", "g", "v", "f", "m", "e"]:
        page.keyboard.press(k)
    page.wait_for_timeout(200)
    step_combat(page, 4)
    dbg_iso = page.evaluate("() => Yushi.combatDebug()")
    ins_iso = page.evaluate("() => Yushi.combat.inspect()")
    assert ins_iso["active"] is True and dbg_iso["choice"] == 0, "战斗中按键导致切模式或退出战斗"
    assert not dbg_iso["over"] and not dbg_iso["atlasOpen"] and not dbg_iso["studioActive"] and not dbg_iso["ride"]
    assert dbg_iso["leap"] is False, "战斗中切了跳跃状态"
    # 位置未因 R 回新校门而跳走
    assert math.hypot(ins_iso["vehiclePos"][0] - ins_iso["playerPos"][0], ins_iso["vehiclePos"][2] - ins_iso["playerPos"][2]) < 0.2
    assert dbg_iso["disabled"]["home"] and all(dbg_iso["disabled"]["modes"])
    # 禁用的模式按钮即使代码 click 也不触发
    mode_guard = page.evaluate("""() => {
      document.querySelectorAll('#modes button')[2].click();
      document.getElementById('home').click();
      return { active: Yushi.combat.active, choice: Yushi.combatDebug().choice };
    }""")
    assert mode_guard["active"] is True and mode_guard["choice"] == 0, "禁用按钮仍触发切换/回家"
    print("[通过] 空格只开火不跳跃；R 不回家、1/2/3/V/G/F 全部隔离，入口按钮禁用生效", flush=True)

    # 7. 树木（实例矩阵）与建筑段（分段网格）真实命中摧毁、视觉消失、碰撞移除、X 精确复原
    px, pz = ins_iso["vehiclePos"][0], ins_iso["vehiclePos"][2]
    trees = page.evaluate("([x,z]) => Yushi.combat.findTargetsNear(x,z,220,30,'tree').filter(t=>!t.gone)", [px, pz])
    secs = page.evaluate("([x,z]) => Yushi.combat.findTargetsNear(x,z,240,40,'section').filter(t=>!t.gone)", [px, pz])
    assert len(trees) >= 1 and len(secs) >= 1, f"附近可摧毁目标不足: trees={len(trees)} secs={len(secs)}"

    tree_t = trees[0]
    sec_t = secs[0]
    tree_before = page.evaluate("(id) => Yushi.combat.recordById(id)", tree_t["id"])
    sec_before = page.evaluate("(id) => Yushi.combat.recordById(id)", sec_t["id"])
    assert tree_before["instScale"] is not None and tree_before["instScale"] > 0.5, "树木初始实例矩阵缩放异常"
    d0 = page.evaluate("() => Yushi.combat.inspect().destroyedCount")

    # 树：放在树旁 24m 处
    place_tank_before_target(page, tree_t["id"], dist=24)
    tree_after, t_shots, tree_dmg = shoot_until_gone(page, tree_t["id"])
    assert tree_after["gone"] is True, f"树木未被摧毁: {tree_after}, shots={t_shots}"
    assert tree_after["instScale"] < 1e-3, f"树木被毁但实例矩阵缩放未归零（画面仍会显示）: {tree_after['instScale']}"
    assert tree_dmg or tree_after["destroyed"], "树木未经历伤害扣减"

    # 建筑段
    place_tank_before_target(page, sec_t["id"], dist=28)
    sec_after, s_shots, sec_dmg = shoot_until_gone(page, sec_t["id"])
    assert sec_after["gone"] is True and sec_after["uGone"] is True and sec_after["meshVisible"] is False, (
        f"建筑段被毁但画面显隐未同步: {sec_after}, shots={s_shots}"
    )
    assert max(abs(v) for v in sec_after["meshScale"]) < 1e-2, f"建筑段缩放未归零: {sec_after['meshScale']}"
    assert sec_dmg, "建筑段血量未下降，非真实伤害摧毁"

    # 撞毁后碰撞失效验证：obstacleAt 不会在原地返回这个已销毁目标
    obs_tree = page.evaluate("([x,z]) => Yushi.obstacleAt(x,z,0)", [tree_t["x"], tree_t["z"]])
    assert not (obs_tree and abs(obs_tree["x"] - tree_t["x"]) < 0.6 and abs(obs_tree["z"] - tree_t["z"]) < 0.6 and not obs_tree["gone"]), (
        f"被毁树木仍产生碰撞障碍: {obs_tree}"
    )
    obs_sec = page.evaluate("([x,z]) => Yushi.obstacleAt(x,z,0)", [sec_t["x"], sec_t["z"]])
    assert not (obs_sec and obs_sec.get("section") and abs(obs_sec["x"] - sec_t["x"]) < 2 and abs(obs_sec["z"] - sec_t["z"]) < 2 and not obs_sec["gone"]), (
        f"被毁建筑段仍在阻挡碰撞: {obs_sec}"
    )

    # 画面渲染一帧确认视觉显隐与摧毁计数，并拍爆炸/冒烟画面
    target2 = next((t for t in secs if t["id"] != sec_t["id"] and not page.evaluate("(id)=>Yushi.combat.recordById(id).gone", t["id"])), None)
    if target2:
        place_tank_before_target(page, target2["id"], dist=26)
        page.evaluate("() => Yushi.combat.fire()")
        page.evaluate("""() => {
          for (let i = 0; i < 240; i++) {
            Yushi.combat.update(1/120, {});
            const c = Yushi.combat.inspect();
            if (c.effectCount >= 8) break;
          }
        }""")
        page.screenshot(path=str(out_dir / "desktop_battle_boom.png"))

    force_frame(page)
    sec_rendered = page.evaluate("(id) => Yushi.combat.recordById(id)", sec_t["id"])
    tree_rendered = page.evaluate("(id) => Yushi.combat.recordById(id)", tree_t["id"])
    assert sec_rendered["gone"] and sec_rendered["meshVisible"] is False, f"真实渲染后建筑段仍可见: {sec_rendered}"
    assert tree_rendered["gone"] and tree_rendered["instScale"] < 1e-3, "真实渲染后树木仍可见"
    d_after = page.evaluate("() => Yushi.combat.inspect().destroyedCount")
    assert d_after >= d0 + 2, f"战斗自计摧毁数未正确累加: d0={d0} d_after={d_after}"
    hint_kill = page.evaluate("() => Yushi.combat.inspect().hint")
    assert f"已毁 {d_after} 处" in hint_kill, f"摧毁后右下角提示未显示累计摧毁数: {hint_kill}"
    print(f"[通过] 真实炮弹摧毁树木（实例缩放 {tree_after['instScale']:.2e}）与建筑段（hp {sec_before['baseHp']} 扣减摧毁），画面与碰撞同步消失，计数 {d_after} 准确", flush=True)

    # X 恢复场景：精确复原本场破坏且不波及其他
    page.keyboard.press("x")
    page.wait_for_timeout(100)
    tree_rest = page.evaluate("(id) => Yushi.combat.recordById(id)", tree_t["id"])
    sec_rest = page.evaluate("(id) => Yushi.combat.recordById(id)", sec_t["id"])
    ins_rest = page.evaluate("() => Yushi.combat.inspect()")
    assert tree_rest["gone"] is False and abs(tree_rest["instScale"] - tree_before["instScale"]) < 1e-4, (
        f"树木实例矩阵未精确复原: before={tree_before['instScale']} after={tree_rest['instScale']}"
    )
    assert sec_rest["gone"] is False and sec_rest["uGone"] is False, "建筑段未恢复可见"
    assert all(approx(a, b, 1e-4) for a, b in zip(sec_rest["meshPos"], sec_before["meshPos"])), (
        f"建筑段位置未复原: {sec_rest['meshPos']} vs {sec_before['meshPos']}"
    )
    assert all(approx(a, b, 1e-4) for a, b in zip(sec_rest["meshScale"], sec_before["meshScale"])), "建筑段缩放未复原"
    assert ins_rest["destroyedCount"] == 0 and ins_rest["touchedCount"] == 0 and ins_rest["projectileCount"] == 0
    assert "刚摧毁" not in ins_rest["hint"], f"恢复场景后提示仍停留在刚摧毁: {ins_rest['hint']}"
    print("[通过] X 恢复场景：实例矩阵/网格位置缩放精确还原，战斗计数清零", flush=True)

    verify_fine_destruction(page, full=True, out_dir=out_dir, tag="desktop")
    verify_traffic_and_crush(page, tag="desktop")
    verify_building_fracture(page, tag="desktop")

    # 8. 飞机：N 切换（位置跟随而非 (0,0)）、E 下降、Q 上升、W 前进、俯仰有界、导弹制导命中
    tpos_before_plane = ins_rest["vehiclePos"]
    page.keyboard.press("n")
    page.wait_for_function("() => Yushi.combat.type === 'plane' && Yushi.combat.active", timeout=20000)
    ins_p = page.evaluate("() => Yushi.combat.inspect()")
    assert ins_p["planeVisible"] and not ins_p["tankVisible"] and ins_p["meshCount"] == 50
    assert math.hypot(ins_p["vehiclePos"][0] - tpos_before_plane[0], ins_p["vehiclePos"][2] - tpos_before_plane[2]) < 35, (
        f"切飞机后水平位置丢失（飞到 (0,0)）: {ins_p['vehiclePos']} vs {tpos_before_plane}"
    )
    y0 = ins_p["vehiclePos"][1]
    page.keyboard.down("e")
    assert "e" in page.evaluate("() => Yushi.combatDebug().keysDown"), "飞机按 E 后 keys 中没有 e（被吞键）"
    ins_e = step_combat(page, 40)
    page.keyboard.up("e")
    assert ins_e["vehiclePos"][1] < y0 - 3, f"按 E 未下降: y0={y0} yE={ins_e['vehiclePos'][1]}"
    assert "正在下降" in ins_e["hint"] and "离地" in ins_e["hint"], f"按 E 下降时提示未切到下降状态: {ins_e['hint']}"
    assert abs(ins_e["pitch"]) <= 0.33 and abs(ins_e["roll"]) <= 0.3, f"飞机姿态角失控: {ins_e['pitch']}, {ins_e['roll']}"

    y_e = ins_e["vehiclePos"][1]
    page.keyboard.down("q")
    ins_q = step_combat(page, 40)
    page.keyboard.up("q")
    assert ins_q["vehiclePos"][1] > y_e + 3, f"按 Q 未上升: yE={y_e} yQ={ins_q['vehiclePos'][1]}"
    assert "正在爬升" in ins_q["hint"], f"按 Q 上升时提示未切到爬升状态: {ins_q['hint']}"
    assert abs(ins_q["pitch"]) <= 0.33 and abs(ins_q["roll"]) <= 0.3

    # 导弹发射方向与机头一致 + 制导命中目标
    cur = page.evaluate("() => Yushi.combat.inspect()")
    planes_targets = page.evaluate("([x,z]) => Yushi.combat.findTargetsNear(x,z,180,40,'section').filter(t=>!t.gone)", [cur["vehiclePos"][0], cur["vehiclePos"][2]])
    assert planes_targets, "飞机附近找不到建筑段目标"
    pt = planes_targets[0]
    launch_info = page.evaluate("""([tx, tz]) => {
      const px = tx, pz = tz - 80;
      Yushi.combat.placeVehicle(px, pz, 0);
      const p = Yushi.combat.inspect().vehiclePos;
      const h = Math.atan2(tx - p[0], -(tz - p[2]));
      Yushi.combat.setTestHeading(h);
      Yushi.combat.update(0.0001, {});
      return { preHint: Yushi.combat.inspect().hint };
    }""", [pt["x"], pt["z"]])
    page.wait_for_timeout(160)  # 刷新锁定缓存
    lock_hint = page.evaluate("() => { Yushi.combat.update(0.02, {}); return Yushi.combat.inspect().hint; }")
    assert "已锁定目标" in lock_hint and "距离" in lock_hint, f"机头对准目标后提示未显示锁定距离: {lock_hint}"
    launch_info = page.evaluate("""([tx, tz]) => {
      const p = Yushi.combat.inspect().vehiclePos;
      const h = Math.atan2(tx - p[0], -(tz - p[2]));
      Yushi.combat.setTestHeading(h);
      Yushi.combat.update(0.0001, {});
      const f = Yushi.combat.forwardVector().toArray();
      Yushi.combat.fire();
      const ins = Yushi.combat.inspect();
      return { dir: ins.projectileDirs[ins.projectileDirs.length - 1], fwd: f, count: ins.projectileCount, destroyedBefore: ins.destroyedCount };
    }""", [pt["x"], pt["z"]])
    assert launch_info["count"] >= 1, "飞机空格/开火未生成导弹"
    ldir = launch_info["dir"]
    assert abs(ldir[1]) < 0.5, f"导弹出膛俯仰异常: {ldir}"
    lnorm = math.hypot(ldir[0], ldir[2])
    assert dot2(ldir[0] / lnorm, ldir[2] / lnorm, launch_info["fwd"][0], launch_info["fwd"][2]) > 0.99, "导弹初始水平射向与航向不一致"

    # 步进真实导弹制导：逐枚追踪其“实际锁定的目标 id”，验证该目标血量扣减并被摧毁
    volley = page.evaluate("""() => {
      const killed = new Set(), damaged = new Set();
      let lockedShots = 0, shots = 0, anyLockDistOk = false;
      for (let s = 0; s < 10 && killed.size < 1; s++) {
        // 步进清空导弹冷却（0.4s）
        for (let i = 0; i < 30; i++) Yushi.combat.update(1/60, {});
        // 若仍有未落地老弹先等其结束，保证单发因果可追踪
        for (let i = 0; i < 240 && Yushi.combat.inspect().projectileCount > 0; i++) Yushi.combat.update(1/60, {});
        // 找当前机头附近可锁定目标，并将机头对准该目标中心
        const pos = Yushi.combat.inspect().vehiclePos;
        const near = Yushi.combat.findTargetsNear(pos[0], pos[2], 160, 10).filter(t => !t.gone && t.dist > 15);
        if (near.length) {
          const cand = near[0];
          const h = Math.atan2(cand.x - pos[0], -(cand.z - pos[2]));
          Yushi.combat.setTestHeading(h);
          Yushi.combat.update(0.0001, {});
        }
        shots++;
        Yushi.combat.fire();
        const ins0 = Yushi.combat.inspect();
        const tids = ins0.projectileTargets.filter(v => v !== null);
        if (!tids.length) continue;
        const tid = tids[tids.length - 1];
        lockedShots++;
        const before = Yushi.combat.recordById(tid);
        // 等待这枚导弹命中/爆炸（弹消失）
        for (let i = 0; i < 240 && Yushi.combat.inspect().projectileCount > 0; i++) Yushi.combat.update(1/60, {});
        // 推进坍塌动画至结束
        for (let i = 0; i < 75; i++) Yushi.combat.update(1/60, {});
        const after = Yushi.combat.recordById(tid);
        if (after && after.hp < before.hp) damaged.add(tid);
        if (after && after.gone) killed.add(tid);
      }
      return { killed: killed.size, killedIds: [...killed], damaged: damaged.size, lockedShots, shots, destroyedTotal: Yushi.combat.inspect().destroyedCount };
    }""")
    assert volley["lockedShots"] >= 1, f"战机导弹全程未锁定任何目标: {volley}"
    assert volley["damaged"] >= 1, f"锁定后导弹未命中造成实际血量伤害: {volley}"
    assert volley["killed"] >= 1, f"制导导弹命中后未摧毁锁定目标: {volley}"
    assert volley["destroyedTotal"] >= 1, f"导弹摧毁后本场计数未增加: {volley}"
    killed_tid = volley["killedIds"][0]
    page.screenshot(path=str(out_dir / "desktop_plane_flight.png"))

    # N 从飞机切回坦克，落地贴地
    p_xy = page.evaluate("() => Yushi.combat.inspect().vehiclePos")
    page.keyboard.press("n")
    page.wait_for_function("() => Yushi.combat.type === 'tank' && Yushi.combat.active", timeout=20000)
    ins_t2 = page.evaluate("() => Yushi.combat.inspect()")
    assert ins_t2["tankVisible"] and not ins_t2["planeVisible"]
    assert abs(ins_t2["minY"] - (ins_t2["ground"] + 0.02)) < 0.15, "飞机切回坦克后未贴地"
    assert math.hypot(ins_t2["vehiclePos"][0] - p_xy[0], ins_t2["vehiclePos"][2] - p_xy[2]) < 35, "飞机切坦克后位置偏移异常"
    page.keyboard.press("n")
    page.wait_for_function("() => Yushi.combat.type === 'plane' && Yushi.combat.active", timeout=20000)
    print("[通过] N 双向切换位置连续、E 下降 / Q 上升生效、俯仰有界、导弹制导命中并真实摧毁目标", flush=True)

    # 9. 高空飞机退出 -> 落地面、不残留跳跃、保留破坏；R 回家不重置破坏；X 场外恢复
    ins_pre_exit = page.evaluate("() => Yushi.combat.inspect()")
    assert ins_pre_exit["destroyedCount"] > 0
    page.keyboard.press("b")
    assert page.evaluate("() => Yushi.combat.active") is False, "飞机按 B 未退出战斗"
    dbg_exit = page.evaluate("() => Yushi.combatDebug()")
    assert abs(dbg_exit["playerPos"][1] - dbg_exit["playerGround"] - 0.025) < 0.6, (
        f"退出飞机后未落在地面: playerY={dbg_exit['playerPos'][1]} ground={dbg_exit['playerGround']}"
    )
    assert not dbg_exit["leap"] and not dbg_exit["ride"] and not dbg_exit["over"]
    assert dbg_exit["actorVisible"] is True and dbg_exit["catVisible"] is False
    assert not dbg_exit["disabled"]["home"] and not dbg_exit["disabled"]["view"] and not any(dbg_exit["disabled"]["modes"])
    assert page.locator("#combatTip").is_visible() is False, "退出战斗后右下角战斗提示应隐藏"
    assert page.locator("#moveHelp").is_visible() is True and page.locator("#home").is_visible() is True
    assert page.evaluate("(id) => Yushi.combat.recordById(id).gone", killed_tid) is True, "退出战斗不应清空战场破坏痕迹"
    force_frame(page)
    assert page.evaluate("() => Yushi.combatDebug().actorVisible") is True
    page.screenshot(path=str(out_dir / "desktop_after_exit.png"))

    page.keyboard.press("r")
    page.wait_for_timeout(100)
    dbg_home = page.evaluate("() => Yushi.combatDebug()")
    assert math.hypot(dbg_home["playerPos"][0] - spawn_pos[0], dbg_home["playerPos"][2] - spawn_pos[2]) < 6, "场外按 R 未回新校门"
    assert page.evaluate("(id) => Yushi.combat.recordById(id).gone", killed_tid) is True, "R 回家不应重置战斗破坏"

    page.keyboard.press("x")
    page.wait_for_timeout(100)
    assert page.evaluate("(id) => Yushi.combat.recordById(id).gone", killed_tid) is False, "退出后按 X 未恢复战斗破坏"
    assert page.evaluate("() => Yushi.combat.inspect().touchedCount") == 0
    print("[通过] 高空退出落地且不续跳、退出保留破坏、R 回家不污染战场、X 可恢复", flush=True)

    # 10. 奶嘴真实吞噬进度与战斗 reset 互不污染
    page.locator("#modes button").nth(2).click()
    assert page.evaluate("() => Yushi.combatDebug().choice") == 2
    mouth_pos = page.evaluate("() => Yushi.combatDebug().playerPos")
    snacks = page.evaluate("([x,z]) => Yushi.nearbyItems(x,z,55,400).filter(a=>!a.gone && !a.fall && a.r > 0.1 && a.r < 0.9)", [mouth_pos[0], mouth_pos[2]])
    if not snacks:
        snacks = page.evaluate("([x,z]) => Yushi.nearbyItems(x,z,120,400).filter(a=>!a.gone && !a.fall && a.r > 0.1 && a.r < 0.95)", [mouth_pos[0], mouth_pos[2]])
    assert snacks, "奶嘴附近找不到可吞食的小物件（奶嘴模式隔离数值测试需要真实吞噬样本）"
    snack = snacks[0]
    page.evaluate("([x,z]) => Yushi.placeOnGround(x,z)", [snack["x"], snack["z"]])
    # 奶嘴吞噬动画在 main simulate 内由真实帧推进：先等到 fall，再继续等到结算为 gone
    score_before = int(page.locator("#score").inner_text() or "0")
    gone_now = []
    for _ in range(14):
        force_frame(page)
        gone_now = page.evaluate("([x,z]) => Yushi.nearbyItems(x,z,16,300).filter(a=>a.gone)", [snack["x"], snack["z"]])
        if gone_now:
            break
    assert gone_now, f"奶嘴多帧推进后仍未产生已吞噬 gone 记录: snack={snack}, scoreBefore={score_before}, scoreNow={page.locator('#score').inner_text()}"
    mouth_gone_refs = [[round(g["x"], 1), round(g["z"], 1), g["kind"]] for g in gone_now]
    mouth_score = page.locator("#score").inner_text()

    # 切回奶娃 -> 战斗打掉别的目标 -> X 恢复并退出 -> 回奶嘴验证被吞物件仍 gone、分数不变
    page.locator("#modes button").nth(0).click()
    assert page.evaluate("() => Yushi.combatDebug().choice") == 0
    page.keyboard.press("b")
    page.wait_for_function("() => Yushi.combat.active === true", timeout=20000)
    cur = page.evaluate("() => Yushi.combat.inspect()")
    near_trees = page.evaluate("([x,z]) => Yushi.combat.findTargetsNear(x,z,200,10,'tree').filter(t=>!t.gone)", [cur["vehiclePos"][0], cur["vehiclePos"][2]])
    assert near_trees
    bt = near_trees[0]
    place_tank_before_target(page, bt["id"], dist=22)
    bt_after, _, _ = shoot_until_gone(page, bt["id"])
    assert bt_after["gone"] is True
    page.keyboard.press("x")
    assert page.evaluate("(id) => Yushi.combat.recordById(id).gone", bt["id"]) is False
    page.keyboard.press("b")
    assert page.evaluate("() => Yushi.combat.active") is False

    page.locator("#modes button").nth(2).click()
    assert page.evaluate("() => Yushi.combatDebug().choice") == 2
    assert page.locator("#score").inner_text() == mouth_score, "奶嘴分数被战斗模式改变"
    still_gone = page.evaluate("""([x,z,refs]) => {
      const list = Yushi.nearbyItems(x,z,18,400).filter(a => a.gone);
      return refs.every(([rx, rz, kind]) =>
        list.some(a => a.kind === kind && Math.hypot(a.x - rx, a.z - rz) < 1.5)
      );
    }""", [snack["x"], snack["z"], mouth_gone_refs])
    assert still_gone, "战斗恢复场景把奶嘴已经吞掉的物品复活了（跨模式污染）"
    page.locator("#modes button").nth(0).click()
    print("[通过] 奶嘴真实吞噬结果被 suspended 完整保留，战斗 X 恢复与 B 退出不污染奶嘴世界", flush=True)

    # 11. 全局“重新开始”复原所有战斗与奶嘴破坏
    page.keyboard.press("b")
    page.wait_for_function("() => Yushi.combat.active === true", timeout=20000)
    cur = page.evaluate("() => Yushi.combat.inspect()")
    secs2 = page.evaluate("([x,z]) => Yushi.combat.findTargetsNear(x,z,200,10,'section').filter(t=>!t.gone)", [cur["vehiclePos"][0], cur["vehiclePos"][2]])
    if secs2:
        place_tank_before_target(page, secs2[0]["id"], dist=25)
        shoot_until_gone(page, secs2[0]["id"])
    page.evaluate("() => document.getElementById('reset').click()")
    page.wait_for_timeout(150)
    ins_r = page.evaluate("() => Yushi.combat.inspect()")
    assert not ins_r["active"] and ins_r["touchedCount"] == 0 and ins_r["destroyedCount"] == 0
    print("[通过] 全局「重新开始」完整复位战斗与世界状态", flush=True)

    # 错误汇总硬断言
    blocked_end = page.evaluate("() => window.__gsSimBlocked.slice()")
    assert blocked_end == [], f"桌面套件全程仍有按键被模拟扩展拦截: {blocked_end}"
    assert not page.errors, "桌面套件出现 console.error / pageerror:\n" + "\n".join(page.errors[:20])
    ctx.close()
    print(f"[完成] 桌面套件通过，耗时 {time.time() - t0:.1f}s，console/page 错误 0", flush=True)


def run_file(browser, out_dir):
    print("\n========== 套件 2：file:// 离线协议直接打开 ==========", flush=True)
    t0 = time.time()
    ctx = browser.new_context(viewport={"width": 1024, "height": 700}, service_workers="block")
    page = ctx.new_page()
    attach_watchers(page, "file")
    file_url = (ROOT / "index.html").as_uri()
    boot_page(page, file_url)
    ins = page.evaluate("() => Yushi.combat.inspect()")
    assert ins["models"]["tank"] and ins["models"]["plane"], "file:// 下精细模型未加载成功"

    # 用底部按钮点击 + B 键双入口验证（file:// 下 events/脚本均正常）
    page.locator("#combatButton").click()
    page.wait_for_function("() => Yushi.combat.active === true", timeout=20000)
    step_combat(page, 5)
    force_frame(page)
    ins2 = page.evaluate("() => Yushi.combat.inspect()")
    assert ins2["hasRealModel"] and ins2["meshCount"] == 31 and ins2["tankVisible"], "file:// 下坦克未显示真模型"
    page.screenshot(path=str(out_dir / "file_tank.png"))

    # file:// 下真实开火摧毁一棵树并恢复
    trees = page.evaluate("([x,z]) => Yushi.combat.findTargetsNear(x,z,220,15,'tree').filter(t=>!t.gone)", [ins2["vehiclePos"][0], ins2["vehiclePos"][2]])
    assert trees, "file:// 下附近找不到树目标"
    place_tank_before_target(page, trees[0]["id"], dist=24)
    t_after, _, _ = shoot_until_gone(page, trees[0]["id"])
    assert t_after["gone"] is True and t_after["instScale"] < 1e-3, "file:// 下坦克炮弹未能摧毁树木"
    page.keyboard.press("x")
    assert page.evaluate("(id) => Yushi.combat.recordById(id).gone", trees[0]["id"]) is False, "file:// 下恢复失败"
    verify_fine_destruction(page, full=False, out_dir=None, tag="file")
    page.keyboard.press("b")
    assert page.evaluate("() => Yushi.combat.active") is False

    assert not page.errors, "file:// 出现 console.error / pageerror:\n" + "\n".join(page.errors[:20])
    ctx.close()
    print(f"[完成] file:// 套件通过，耗时 {time.time() - t0:.1f}s", flush=True)


def run_mobile(browser, base_url, out_dir):
    print("\n========== 套件 3：手机触屏（390x844, coarse pointer） ==========", flush=True)
    t0 = time.time()
    ctx = browser.new_context(
        viewport={"width": 390, "height": 844},
        device_scale_factor=1,
        is_mobile=True,
        has_touch=True,
        locale="zh-CN",
        service_workers="block",
    )
    page = ctx.new_page()
    attach_watchers(page, "mobile")
    boot_page(page, f"{base_url}")
    assert page.evaluate("() => matchMedia('(pointer:coarse)').matches") is True, "移动上下文未启用 coarse pointer"

    page.locator("#combatButton").tap()
    page.wait_for_function("() => Yushi.combat.active === true", timeout=20000)
    force_frame(page)
    assert page.locator("#combatHud").count() == 0 and page.locator("#combatLift").count() == 0
    assert page.locator("#combatTip").is_visible(), "手机战斗右下角文字提示未显示"
    assert page.locator("#pad").is_visible(), "触屏方向圆盘未显示"
    assert page.locator("#combatFireTouch").is_visible(), "触屏「开火」按钮未显示"
    assert page.locator("#leap").is_visible() is False
    assert page.locator("#home").is_visible() is False and page.locator("#view").is_visible() is False

    layout_sel = ["#combatTip", "#pad", "#actions", "#radar", "header", "#modes"]
    assert_no_overlap(page, layout_sel, "手机坦克纯文字提示与现有控件")
    page.screenshot(path=str(out_dir / "mobile_tank_hint.png"))

    # 触屏方向键按住 W：驱动移动并实时改变右下角提示
    box = page.locator('#pad button[data-key="w"]').bounding_box()
    cx, cy = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2
    page.mouse.move(cx, cy)
    page.mouse.down()
    assert "w" in page.evaluate("() => Yushi.combatDebug().keysDown"), "触屏方向键按下未写入 keys.w"
    page.evaluate("""() => {
      const c = Yushi.combat, [x0,,z0] = c.inspect().vehiclePos;
      for (const [x, z] of [[x0, z0], [x0+10, z0], [x0-10, z0], [x0, z0-12], [x0, z0+12]]) {
        if (!c.canTankPlace(x, z, 0)) continue;
        for (let i = 0; i < 48; i++) {
          const h = i / 48 * Math.PI * 2, s = Math.sin(h), co = -Math.cos(h);
          let ok = true;
          for (let d = 0.5; d <= 16; d += 0.5) if (!c.canTankPlace(x + s*d, z + co*d, h)) { ok = false; break; }
          if (ok) { c.placeVehicle(x, z, h); c.setTestHeading(h); c.update(0.0001, {}); return; }
        }
      }
    }""")
    p0 = page.evaluate("() => Yushi.combat.inspect().vehiclePos")
    ins_move = step_combat(page, 25)
    page.mouse.up()
    p1 = ins_move["vehiclePos"]
    assert math.hypot(p1[0] - p0[0], p1[2] - p0[2]) > 1.2, "触屏方向键按住未驱动坦克移动"
    assert "行进" in ins_move["hint"] and "km/h" in ins_move["hint"], f"触屏行进提示未实时变化: {ins_move['hint']}"
    print(f"[通过] 触屏方向键驱动移动，右下角提示='{ins_move['hint'].splitlines()[0]}'", flush=True)

    # 按住「开火」连发且不跳跃
    step_idle(page, 30)  # 先让速度/冷却稳定
    fbox = page.locator("#combatFireTouch").bounding_box()
    page.mouse.move(fbox["x"] + fbox["width"] / 2, fbox["y"] + fbox["height"] / 2)
    page.mouse.down()
    before_hold = page.evaluate("() => Yushi.combat.inspect().shotsFired")
    ins_hold = step_combat(page, 40)
    after_hold = ins_hold["shotsFired"]
    page.mouse.up()
    assert after_hold >= before_hold + 1, f"按住触屏开火按钮未连发: {before_hold} -> {after_hold}"
    assert page.evaluate("() => Yushi.combatDebug().leap") is False, "触屏开火触发了角色跳跃"

    # 点左下现有「战斗」图标循环：坦克 -> 战机 -> 退出
    page.locator("#combatButton").tap()
    page.wait_for_function("() => Yushi.combat.type === 'plane' && Yushi.combat.active", timeout=20000)
    force_frame(page)
    assert "点「开火」" in page.evaluate("() => document.getElementById('combatTip').textContent")
    assert_no_overlap(page, layout_sel, "手机战机纯文字提示与现有控件")
    page.screenshot(path=str(out_dir / "mobile_plane_hint.png"))

    # 战机点「开火」发射导弹
    c0 = page.evaluate("() => Yushi.combat.inspect().shotsFired")
    page.locator("#combatFireTouch").tap()
    step_combat(page, 2)
    assert page.evaluate("() => Yushi.combat.inspect().shotsFired") > c0, "战机触屏点「开火」未发射导弹"

    page.locator("#combatButton").tap()
    assert page.evaluate("() => Yushi.combat.active") is False, "战机状态点左下「战斗」图标未退出"
    assert not page.locator("#combatTip").is_visible()
    assert not page.locator("#combatFireTouch").is_visible()
    assert page.locator("#home").is_visible() and page.locator("#view").is_visible() and page.locator("#photo").is_visible()
    dbg_end = page.evaluate("() => Yushi.combatDebug()")
    assert not dbg_end["leap"] and abs(dbg_end["playerPos"][1] - dbg_end["playerGround"] - 0.025) < 0.6

    assert not page.errors, "手机套件出现 console.error / pageerror:\n" + "\n".join(page.errors[:20])
    ctx.close()
    print(f"[完成] 手机触屏套件通过，耗时 {time.time() - t0:.1f}s", flush=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--suite", default="all", choices=["all", "desktop", "file", "mobile"])
    parser.add_argument("--skip-build", action="store_true")
    parser.add_argument("--out", default=str(DEFAULT_OUT))
    args = parser.parse_args()

    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)

    if not args.skip_build:
        run_static_checks()

    t_all = time.time()
    with LocalServer() as server:
        print(f"测试服务: {server.base_url}", flush=True)
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True, timeout=60000, args=GPU_ARGS + ["--allow-file-access-from-files"])
            try:
                if args.suite in ("all", "desktop"):
                    run_desktop(browser, server.base_url, out_dir)
                if args.suite in ("all", "file"):
                    run_file(browser, out_dir)
                if args.suite in ("all", "mobile"):
                    run_mobile(browser, server.base_url, out_dir)
            finally:
                browser.close()
    print(f"\n全部所选套件硬断言通过！总耗时 {time.time() - t_all:.1f}s。截图目录：{out_dir}", flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
