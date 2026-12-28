// Combat VFX bridge built on top of the MIT-licensed @adatechnology/game-vfx and
// @adatechnology/game-vfx-three open-source packages (Explosion Lab compositor + shaders).
// Upstream: https://github.com/Andersonfrfilho/adatechnology-game-kit
// Copyright (c) 2026 Anderson Fernandes, MIT License (full text in vendor/LICENSE-adatechnology.txt and credits.txt).
// Kept in an IIFE so concatenating entry.json sources never leaks top-level names.
;(function(api,T){
'use strict'

function createCombatVfx({ scene, camera, height, isLake, waterLevelAt, touchDevice }){
 let renderer=null, world=null, water=null, waterLayer=null
 let error=null, cleanClock=0, shakeClock=0, seq=17
 const savedPos=new T.Vector3(), savedQuat=new T.Quaternion()

 function cleanMeshes(){
  const roots=[]
  if(renderer&&renderer.root)roots.push(renderer.root)
  if(waterLayer&&waterLayer.group)roots.push(waterLayer.group)
  for(const r of roots){
   r.userData.noReflection=true
   r.traverse(o=>{
    o.userData.noReflection=true
    if(o.isMesh||o.isPoints||o.isInstancedMesh){
     o.castShadow=false;o.receiveShadow=false
     if(o.isInstancedMesh||o.isPoints)o.frustumCulled=false
    }
   })
  }
 }

 try{
  const G3=globalThis.GameVfxThree, G=globalThis.GameVfx
  if(!G3||typeof G3.createVfxRenderer!=='function')throw Error('GameVfxThree IIFE 未加载')
  // Wall-specific explosion definitions derived from MIT presets: keep fireballs,
  // smoke, dust, shrapnel and flash, but suppress oversized long-lived boulders
  // and ground-craters on vertical facades (wall craters use oriented decals).
  let tunedExplosions
  if(G&&G.EXPLOSIONS){
   tunedExplosions=Object.assign({},G.EXPLOSIONS)
   const derive=(newId,baseId,over)=>{
    const b=G.EXPLOSIONS[baseId];if(!b)return
    tunedExplosions[newId]=Object.assign({},b,over)
   }
   derive('wall_shell_breach','at4_84mm',{
    fireballs:14, heat:.82,
    smoke:Object.assign({},G.EXPLOSIONS.at4_84mm.smoke,{count:15,life:2.8}),
    dust:Object.assign({},G.EXPLOSIONS.at4_84mm.dust,{count:28}),
    shrapnel:Object.assign({},G.EXPLOSIONS.at4_84mm.shrapnel,{count:150,speed:40}),
    chunks:{count:8,colors:[9078140,10197468,7301730],hot:.2},
    mark:{scorch:0,crater:0,dent:0},
    flash:Object.assign({},G.EXPLOSIONS.at4_84mm.flash,{light:40,life:.34,intensity:3.0}),
    shock:{duration:.26},
    shake:1.15,
    push:9
   })
   derive('wall_missile_blast','pg7v',{
    fireballs:18, heat:.86,
    smoke:Object.assign({},G.EXPLOSIONS.pg7v.smoke,{count:16,life:3.0}),
    chunks:{count:10,colors:[9078140,10197468,7301730],hot:.2},
    mark:{scorch:0},
    flash:Object.assign({},G.EXPLOSIONS.pg7v.flash,{light:50,life:.36,intensity:3.5}),
    shock:{duration:.28},
    shake:1.3
   })
   derive('missile_ground','pg7v',{
    fireballs:20, heat:.88,
    smoke:Object.assign({},G.EXPLOSIONS.pg7v.smoke,{count:16,life:3.2}),
    chunks:{count:14,colors:[9078140,10197468,7301730],hot:.25},
    flash:Object.assign({},G.EXPLOSIONS.pg7v.flash,{light:48,life:.38,intensity:3.8}),
    shock:{duration:.3},
    shake:1.45,
    push:10
   })
   derive('small_hit_burst','m72_66mm',{
    chunks:{count:2,colors:[9078140,10197468],hot:.2},
    mark:{scorch:0},
    smoke:Object.assign({},G.EXPLOSIONS.m72_66mm.smoke,{life:2.6})
   })
   derive('collapse_blast','m72_66mm',{
    fireballs:12, heat:.8,
    smoke:Object.assign({},G.EXPLOSIONS.m72_66mm.smoke,{count:20,life:3.4}),
    dust:Object.assign({},G.EXPLOSIONS.m72_66mm.dust,{count:38}),
    chunks:{count:6,colors:[9078140,10197468,7301730],hot:.2},
    flash:Object.assign({},G.EXPLOSIONS.m72_66mm.flash,{light:36,life:.3,intensity:2.4}),
    mark:{scorch:0,crater:0,dent:0},
    shake:1.2
   })
  }
  renderer=G3.createVfxRenderer(T,{
   scene, camera,
   vfx:{
    profile:touchDevice?'medium':'high', seed:20261227,
    ...(tunedExplosions?{explosions:tunedExplosions}:{}),
    groundAt:(x,z)=>{const h=height(x,z);return h>-60?h:-12},
    markGroundAt:(x,z)=>{const h=height(x,z);return h>-60?h:0},
    marklessAt:(x,z)=>{const h=height(x,z);return isLake?!!isLake(x,z,h):false},
    cratersAt:(x,z)=>{const h=height(x,z);return h>-60&&!(isLake&&isLake(x,z,h))}
   },
   puffStyle:'soft',
   puffLook:{ detail:2, flameOpacity:0.92, smokeOpacity:0.6, writesDepth:false },
   lightDirection:[-0.58,0.75,-0.22],
   lightScale:Math.PI,
   pointScale:touchDevice?540:700,
   markLimits:{ maxGroundMarks:44, maxRocks:96 }
  })
  world=renderer.world
  if(renderer.root.parent!==scene)scene.add(renderer.root)
  // Pre-attach Workshop layers (including their fixed-size PointLight pool) at init
  // by playing one tiny far-underground puff so attachWorkshopLayers() runs before first frame.
  try{ world.play('muzzle_ak',[0,-480,0],{ seed:1 }); renderer.update(0.01); world.clear(); renderer.update(0) }catch(e){}
  cleanMeshes()

  if(G&&typeof G.createWaterEffects==='function'&&typeof G3.createWaterEffectsLayer==='function'){
   water=G.createWaterEffects({
    seed:99,
    levelAt:(x,z)=>waterLevelAt?waterLevelAt(x,z):null,
    limits:{ drops:520, rings:90, foam:88, columns:28, bubbles:180, mist:210, waves:28 }
   })
   waterLayer=G3.createWaterEffectsLayer(T,water,{
    foam:[0.98,0.99,1.0],
    deep:[0.16,0.34,0.44],
    dropScale:3.2
   })
   waterLayer.group.userData.noReflection=true
   if(waterLayer.group.parent!==scene)scene.add(waterLayer.group)
   cleanMeshes()
  }
 }catch(e){
  error=String(e&&e.stack||e)
  console.error('[combat-fx] 初始化失败',e)
 }

 const nextSeed=()=>((seq=Math.imul(seq,1664525)+1013904223>>>0)%1000000)
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
 function groundY(x,z){const h=height(x,z);return h>-60?h:-10}
 function lakeLevelAt(x,z,h=groundY(x,z)){
  if(!waterLevelAt)return null
  const w=waterLevelAt(x,z,h)
  if(w!=null)return w
  // Check without y constraint too (impact point above lake water).
  return waterLevelAt(x,z,-Infinity)
 }

 // Splash helper on lake water (columns + spray + rings + foam, never scorch marks on water).
 function waterSplash(point,power=1){
  if(!world)return false
  const x=point.x,z=point.z
  const wl=lakeLevelAt(x,z)
  if(wl==null)return false
  const bed=height(x,z)
  const depth=clamp(wl-(bed>-60?bed:wl-8),1.5,14)
  const ok=(fn)=>{try{fn()}catch(e){console.warn('[combat-fx] water fx 调用异常',e.message)}}
  if(water){
   // planWaterBlast peaks at scaledDepth = 0.6 (burstDepth = 0.6 * tnt^(1/3) below surface)
   // and scales column height with tnt^(1/4): tnt=5.4 gives ~15m main column + side jets + foam + waves.
   const tnt=clamp(6*power,4.2,16)
   const sc=Math.cbrt(tnt)
   const by=wl-Math.min(depth*0.7,0.6*sc)
   ok(()=>water.blast({ point:[x,by,z], level:wl, depth, tnt, kind:'blast' }))
  }
  const s=nextSeed()
  ok(()=>world.play('impact_water',[x,wl+.15,z],{ normal:[0,1,0], seed:s }))
  return true
 }

 function explode(point,kind='shell',dir=null,scaleOpt=1,sourceKey=null,normal=null){
  if(!world)return false
  // Surface normal points OUT of the wall toward the shooter; offset blast centers
  // slightly along it so fireballs and sparks are not swallowed inside solid masonry.
  let nx=0,ny=1,nz=0
  if(normal){
   if(Array.isArray(normal)){nx=normal[0];ny=normal[1];nz=normal[2]}
   else{nx=normal.x;ny=normal.y;nz=normal.z}
  }else if(dir){
   if(Array.isArray(dir)){nx=-dir[0];ny=-dir[1];nz=-dir[2]}
   else{nx=-dir.x;ny=-dir.y;nz=-dir.z}
  }
  const nl=Math.hypot(nx,ny,nz)||1;nx/=nl;ny/=nl;nz/=nl
  if(ny<0.02){ny=Math.max(ny,0.08)}
  const nArr=[nx,ny,nz]
  const p=[point.x,point.y,point.z]
  const pOut=[point.x+nx*1.45,point.y+ny*1.45,point.z+nz*1.45]
  const d=dir?(Array.isArray(dir)?dir:[dir.x,dir.y,dir.z]):[0,0,-1]
  const s=nextSeed()
  const ok=(fn)=>{try{return fn()}catch(e){console.warn('[combat-fx] 特效调用异常',e.message);return null}}

  // Direct lake water impact: water column & spray instead of dirt blast.
  if(kind==='water'){ waterSplash(point,scaleOpt||1.2); renderer.update(0); return true }
  const wl=lakeLevelAt(point.x,point.z)
  if(wl!=null&&point.y<=wl+.6&&isLake&&isLake(point.x,point.z,point.y)){
   waterSplash(point,kind==='missile'?1.8:1.0); renderer.update(0); return true
  }

  const gy=groundY(point.x,point.z)
  if(kind==='shell'){
   ok(()=>world.explosion('at4_84mm',p,{ scale:scaleOpt||0.62, direction:d, seed:s, source:sourceKey||undefined }))
   ok(()=>world.play('impact_concrete',p,{ direction:d, normal:nArr, seed:nextSeed() }))
  }else if(kind==='wallHit'){
   // Lethal tank shell impact on a wall: fireball + smoke + masonry spall from the preset, plus concrete sparks.
   // Do NOT stack extra workshop dust recipes here (double smoke turns into white cotton-ball fog).
   ok(()=>world.explosion('wall_shell_breach',pOut,{ scale:clamp(scaleOpt||0.9,.5,1.4), direction:nArr, seed:s, source:sourceKey||undefined }))
   ok(()=>world.play('impact_concrete',pOut,{ direction:d, normal:nArr, seed:nextSeed() }))
   // 顺着弹着法线方向喷出一股定向尘浪，像墙体被凿开时向外冲出的粉尘；再露出一小簇钢筋碎屑。
   ok(()=>world.burst('dust',pOut,[nx,Math.max(.3,ny),nz],6,3.2))
   ok(()=>world.play('rebar_expose',pOut,{ direction:d, normal:nArr, seed:nextSeed() }))
  }else if(kind==='missile'){
   ok(()=>world.explosion('wall_missile_blast',pOut,{ scale:scaleOpt||1.1, direction:nArr, seed:s, source:sourceKey||undefined }))
   ok(()=>world.play('impact_concrete',pOut,{ direction:d, normal:nArr, seed:nextSeed() }))
   ok(()=>world.burst('dust',pOut,[nx,Math.max(.3,ny),nz],8,3.4))
   ok(()=>world.play('rebar_expose',pOut,{ direction:d, normal:nArr, seed:nextSeed() }))
   // Ground fire only on/near the ground — never floating on a high wall facade.
   if(sourceKey&&point.y-gy<5)ok(()=>world.fire({ point:[point.x,gy+.2,point.z], radius:1.5, height:3.2, life:7, source:sourceKey }))
  }else if(kind==='chunk'){
   // Per-chunk break: lightweight concrete dust + fine grit sprites (real 3D chunk meshes + brick chips carry the visual).
   const cp=[point.x+nx*.5,point.y+ny*.5,point.z+nz*.5]
   ok(()=>world.burst('dust',cp,[nx,Math.max(.3,ny),nz],4,2.4))
   ok(()=>world.burst('chips',cp,[nx,Math.max(.25,ny),nz],4,2.6))
  }else if(kind==='blockDust'){
   // Ordinary building block fracture: small billowing dust puff, count scales with block size.
   const n=Math.max(2,Math.round(7*clamp(scaleOpt||1,.4,1.4)))
   ok(()=>world.burst('dust',[point.x,point.y,point.z],[(Math.random()-.5)*.5,1,(Math.random()-.5)*.5],n,2.4))
  }else if(kind==='blockLand'){
   // Block hitting the ground: low ground-hugging dust ring + fine grit/chips.
   const gp=[point.x,Math.max(gy+.45,point.y),point.z],s=clamp(scaleOpt||1,.35,1.4)
   ok(()=>world.burst('dust',gp,[0,1,0],Math.max(2,Math.round(8*s)),3.4))
   ok(()=>world.burst('dust',gp,[1,0.15,.4],Math.max(1,Math.round(4*s)),2.2))
   ok(()=>world.burst('chips',gp,[0,1,0],Math.max(3,Math.round(8*s)),3.0))
  }else if(kind==='collapse'){
   // Whole-section collapse: brick masonry blast + masonry dust clouds (no building_collapse showroom timeline).
   const r=scaleOpt||1
   const baseP=[point.x,groundY(point.x,point.z)+.45,point.z]
   ok(()=>world.explosion('collapse_blast',p,{ scale:clamp(r*.95,.55,1.45), direction:[0,0.6,-0.8], seed:s, source:sourceKey||undefined }))
   ok(()=>world.play('collapse_dust_masonry',baseP,{ seed:nextSeed() }))
   ok(()=>world.play('collapse_dust_masonry',[baseP[0]+r*2.4,baseP[1]+1.1,baseP[2]-r*1.8],{ seed:nextSeed() }))
   ok(()=>world.play('breach_dust_masonry',[baseP[0]-1.2,baseP[1]+1,baseP[2]+.8],{ seed:nextSeed() }))
   if(sourceKey)ok(()=>world.fire({ point:baseP, radius:clamp(r*1.4,1.1,2.8), height:3.2, life:9, source:sourceKey }))
  }else if(kind==='vehicle'){
   ok(()=>world.explosion('car_fuel_tank',p,{ scale:scaleOpt||0.8, seed:s, source:sourceKey||undefined }))
   ok(()=>world.play('car_explosion',p,{ seed:nextSeed() }))
   if(sourceKey)ok(()=>world.fire({ point:[point.x,gy+.2,point.z], radius:1.3, height:2.6, life:10, source:sourceKey }))
  }else if(kind==='crush'){
   ok(()=>world.play('impact_wood',p,{ direction:d, seed:s }))
   ok(()=>world.burst('dust',[point.x,groundY(point.x,point.z)+.5,point.z],[0,1,0],10,4))
  }else if(kind==='hit'){
   // Non-lethal wall impact: small flash + sparks + concrete spall at exact contact point.
   ok(()=>world.explosion('small_hit_burst',pOut,{ scale:.28, direction:nArr, seed:s }))
   ok(()=>world.play('impact_concrete',pOut,{ direction:d, normal:nArr, seed:nextSeed() }))
   ok(()=>world.burst('dust',pOut,[nx,Math.max(.3,ny),nz],4,2.0))
  }
  // Immediately sync instance buffers so the very first rendered frame already shows the explosion.
  try{ renderer.update(0); cleanMeshes() }catch(e){}
  return true
 }

 function muzzle(point,dir,isTank){
  if(!world)return
  const p=[point.x,point.y,point.z], d=[dir.x,dir.y,dir.z], s=nextSeed()
  try{
   if(isTank){
    world.play('muzzle_barrett',p,{ direction:d, seed:s })
    world.burst('flash',[p[0]+d[0]*1.2,p[1]+d[1]*1.2,p[2]+d[2]*1.2],d,3,4)
   }else{
    world.play('launcher_backblast',p,{ direction:d, seed:s })
    world.play('muzzle_flash',p,{ direction:d, seed:nextSeed() })
   }
   renderer.update(0)
  }catch(e){ console.warn('[combat-fx] 炮口焰异常',e.message) }
 }

 // Attach continuous tracer glow & thin smoke trail driven by live projectile position via VFX track().
 // Note: game-vfx trail puffs grow 6x (growTo=6 default), so radius stays tiny (0.11m -> ~0.66m)
 // to form a crisp narrow contrail ribbon that never obscures the aircraft view.
 function trail(projectile,isMissile){
  if(!world)return
  const track=()=>projectile.alive?{ point:[projectile.pos.x,projectile.pos.y,projectile.pos.z] }:null
  const start=[projectile.pos.x,projectile.pos.y,projectile.pos.z]
  try{
   if(isMissile){
    world.play('smoke_trail',start,{ track, values:{ spacing:1.7, radius:0.11, life:2.1, smokeHeat:0.2, smokeColor:0xf2efe8 } })
    world.play('tracer',start,{ track, values:{ radius:0.34, intensity:11, life:0.2, color:0xff8f36 } })
   }else{
    world.play('tracer',start,{ track, values:{ radius:0.3, intensity:16, life:0.16, color:0xffd06a } })
   }
  }catch(e){ console.warn('[combat-fx] 尾迹异常',e.message) }
 }

 function update(dt,visible=true){
  if(!renderer)return
  if(renderer.root.visible!==visible)renderer.root.visible=visible
  if(waterLayer&&waterLayer.group.visible!==visible)waterLayer.group.visible=visible
  if(!visible)return
  renderer.update(dt)
  if(water){
   try{
    if(camera){ try{ water.setCamera([camera.position.x,camera.position.y,camera.position.z]) }catch(e){ water.setCamera(camera.position.x,camera.position.y,camera.position.z) } }
    water.update(dt); waterLayer.sync()
   }catch(e){}
  }
  cleanClock+=dt
  if(cleanClock>.45){ cleanClock=0; cleanMeshes() }
 }

 function present(){
  if(!renderer||!renderer.root.visible)return
  try{ renderer.present() }catch(e){}
 }

 function clear(){
  if(world){
   try{ world.clear() }catch(e){}
   try{ const eng=world.peekWorkshop&&world.peekWorkshop(); if(eng&&typeof eng.clear==='function')eng.clear() }catch(e){}
  }
  if(water){ try{ water.clear() }catch(e){} }
  if(renderer){ try{ renderer.update(0); renderer.present() }catch(e){} }
  if(waterLayer){ try{ waterLayer.sync() }catch(e){} }
 }

 function shakeOffset(){
  if(!renderer||!world)return null
  const scr=renderer.screen()
  const amp=scr&&scr.shake||0
  if(!(amp>0.05))return null
  shakeClock+=1/60
  const reach=Math.min(0.75,amp*0.055)
  return [
   Math.sin(shakeClock*71)*reach,
   Math.sin(shakeClock*53+1)*reach*0.65,
   Math.sin(shakeClock*67+2)*reach
  ]
 }

 function beforePaint(cam){
  if(!renderer||!world||!renderer.root.visible)return false
  const off=shakeOffset()
  if(!off)return false
  savedPos.copy(cam.position);savedQuat.copy(cam.quaternion)
  cam.position.x+=off[0];cam.position.y+=off[1];cam.position.z+=off[2]
  return true
 }
 function afterPaint(cam){
  cam.position.copy(savedPos);cam.quaternion.copy(savedQuat)
 }

 function stats(){
  if(!world)return { available:false, error, puffs:0, sparks:0, glows:0, chunks:0, fires:0, shocks:0, active:0 }
  const s=world.stats()
  let ws=0, marks=0, pls=0, wsNormal=0, wsDebris=0, wsStreaks=0
  try{ if(water){ const s=water.stats(); ws=s.drops+s.rings+s.columns+s.mist } }catch(e){}
  try{
   const eng=world.peekWorkshop&&world.peekWorkshop()
   if(eng){ wsNormal=eng.normal?eng.normal.count:0; wsDebris=eng.debris?eng.debris.count:0; wsStreaks=eng.streaks?eng.streaks.count:0 }
  }catch(e){}
  try{ if(renderer&&renderer.root)renderer.root.traverse(o=>{ if(o.isPointLight)pls++ }) }catch(e){}
  try{ marks=world.pools().marks.entries.length }catch(e){}
  const active=s.puffs+s.sparks+s.glows+s.chunks+ws
  return {
   available:true, error:null,
   puffs:s.puffs, sparks:s.sparks, glows:s.glows, chunks:s.chunks,
   wsNormal, wsDebris, wsStreaks, workshopActive:wsNormal+wsDebris+wsStreaks,
   fires:s.fires, shocks:s.shocks, rings:s.rings, blastLights:s.blastLights, fireLights:s.fireLights,
   waterActive:ws, marks, drawCalls:renderer.stats().drawCalls, pointLights:pls, active
  }
 }

 function setVisible(v){
  v=!!v
  if(renderer&&renderer.root)renderer.root.visible=v
  if(waterLayer&&waterLayer.group)waterLayer.group.visible=v
 }

 return {
  available:!!world,
  get error(){ return error },
  explode, muzzle, trail, waterSplash,
  update, present, clear, stats, beforePaint, afterPaint, setVisible,
  get root(){ return renderer?renderer.root:null }
 }
}

api.combatVfx=createCombatVfx
})(globalThis.Yushi,globalThis.THREE)
