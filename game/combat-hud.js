// Combat crosshair, reload ring, target-lock brackets and hit feedback HUD.
// Crosshair SVG structure, recoil scale animation, golden hit-ring and projection logic adapted from:
//   Hammas3D — https://github.com/Jung217/Hammas3D/blob/main/js/hud.js (MIT License)
//   Copyright (c) 2026 C.J.Chien — full MIT license in game/vendor/LICENSE-hammas3d.txt and credits.txt.
// Extended locally for this game with tank reload arc, projectile-impact reticle and aircraft lock brackets.
// Pure DOM/SVG layer with pointer-events:none: no panels, no background boxes, zero click interception.
;(function(api){
'use strict'

const SVG_NS='http://www.w3.org/2000/svg'
const RING_R=28, RING_C=2*Math.PI*RING_R

function projectToScreen(point3,camera){
 // Adapted from Hammas3D projectToScreen (behind-camera check via view-space z).
 const viewZ=point3.clone().applyMatrix4(camera.matrixWorldInverse).z
 const v=point3.clone().project(camera)
 return {
  x:(v.x*.5+.5)*window.innerWidth,
  y:(-v.y*.5+.5)*window.innerHeight,
  visible:viewZ<-camera.near&&v.z<=1.01&&v.z>=-1.01
 }
}

function svgEl(tag,attrs){
 const el=document.createElementNS(SVG_NS,tag)
 for(const k in attrs)el.setAttribute(k,attrs[k])
 return el
}

function createCombatHud(){
 const layer=document.createElement('div')
 layer.id='combatAimLayer'
 layer.setAttribute('aria-hidden','true')
 layer.hidden=true

 // 1. Reticle (Hammas3D ring + 4 ticks + dot, scaled to 80x80 viewBox, plus reload arc).
 const reticle=document.createElement('div')
 reticle.id='cbReticle'
 const rSvg=svgEl('svg',{ viewBox:'0 0 80 80', class:'cb-reticle-svg' })
 const ring=svgEl('circle',{ cx:40,cy:40,r:22,class:'cb-ring' })
 const reload=svgEl('circle',{ cx:40,cy:40,r:RING_R,class:'cb-reload',transform:'rotate(-90 40 40)' })
 reload.style.strokeDasharray=RING_C.toFixed(3)
 reload.setAttribute('stroke-dashoffset','0')
 const ticks=[
  svgEl('line',{ x1:40,y1:4,x2:40,y2:15,class:'cb-tick' }),
  svgEl('line',{ x1:40,y1:65,x2:40,y2:76,class:'cb-tick' }),
  svgEl('line',{ x1:4,y1:40,x2:15,y2:40,class:'cb-tick' }),
  svgEl('line',{ x1:65,y1:40,x2:76,y2:40,class:'cb-tick' }),
 ]
 const dot=svgEl('circle',{ cx:40,cy:40,r:2.3,class:'cb-dot' })
 rSvg.append(ring,reload,...ticks,dot)
 const rangeEl=document.createElement('div')
 rangeEl.className='cb-range'
 reticle.append(rSvg,rangeEl)

 // 2. Target lock brackets (pure vector corners + pure text label, no background box).
 const lockBox=document.createElement('div')
 lockBox.id='cbLockBox'
 lockBox.hidden=true
 const lSvg=svgEl('svg',{ viewBox:'-50 -50 100 100', class:'cb-lock-svg' })
 const lPath=svgEl('path',{ d:'M-26-42H-42V-26 M26-42H42V-26 M42 26V42H26 M-26 42H-42V26', class:'cb-lock-path' })
 const lRing=svgEl('circle',{ cx:0,cy:0,r:9,class:'cb-lock-ring' })
 lSvg.append(lPath,lRing)
 const lockLabel=document.createElement('div')
 lockLabel.className='cb-lock-label'
 lockBox.append(lSvg,lockLabel)

 const hitLayer=document.createElement('div')
 hitLayer.id='cbHitLayer'
 layer.append(reticle,lockBox,hitLayer)
 document.body.appendChild(layer)

 const activeHits=new Set()
 const timers=new Set()
 let visible=false, lastClass='', lastDash='', lastRange='', lastLockLabel='', lastBoxW=0, lastLockHidden=null
 let retPos={ x:0,y:0 }, lockPos={ x:0,y:0 }, retShown=false
 let firesAnimated=0, hitCounter=0

 function clearHits(){
  for(const t of timers){ clearTimeout(t) }
  timers.clear()
  for(const n of activeHits){ if(n.parentNode)n.parentNode.removeChild(n) }
  activeHits.clear()
 }

 function setActive(on){
  on=!!on
  if(visible===on)return
  visible=on
  layer.hidden=!on
  if(!on){
   reticle.classList.remove('fire')
   lockBox.hidden=true
   clearHits()
  }
 }

 function update(info,camera){
  setActive(!!(info&&info.active))
  if(!visible||!camera)return

  const pt=projectToScreen(info.aimPoint,camera)
  retShown=pt.visible
  if(pt.visible){
   const x=Math.max(40,Math.min(window.innerWidth-40,pt.x))
   const y=Math.max(40,Math.min(window.innerHeight-40,pt.y))
   retPos.x=x;retPos.y=y
   reticle.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,-50%)`
  }
  reticle.style.opacity=retShown?'1':'0'

  const reloading=info.cooldown>0.02
  const cls=(reloading?'is-reloading':'is-ready')+(info.onTarget?' on-target':'')+(info.type==='plane'?' is-plane':'')
  if(cls!==lastClass){ lastClass=cls; reticle.classList.remove('is-ready','is-reloading','on-target','is-plane'); for(const c of cls.split(' '))if(c)reticle.classList.add(c) }

  const cdMax=info.cooldownMax||0.4
  const frac=Math.max(0,Math.min(1,1-info.cooldown/Math.max(.01,cdMax)))
  const dash=(RING_C*(1-frac)).toFixed(2)
  if(dash!==lastDash){ lastDash=dash; reload.setAttribute('stroke-dashoffset',dash); reload.style.strokeDashoffset=dash }

  const rtxt=Number.isFinite(info.aimDist)?`${Math.max(0,Math.round(info.aimDist))} m`:''
  if(rtxt!==lastRange){ lastRange=rtxt; rangeEl.textContent=rtxt }

  const showLock=!!(info.lockPoint&&info.lockVisible)
  if(showLock){
   const lp=projectToScreen(info.lockPoint,camera)
   if(lp.visible){
    const lx=Math.max(52,Math.min(window.innerWidth-52,lp.x))
    const ly=Math.max(52,Math.min(window.innerHeight-88,lp.y))
    lockPos.x=lx;lockPos.y=ly
    lockBox.style.transform=`translate3d(${lx.toFixed(1)}px,${ly.toFixed(1)}px,0) translate(-50%,-50%)`
    lockBox.className=info.locked?'is-locked':'is-soft'
    const w=Math.max(34,Math.min(170,Math.round(info.lockBoxSize||64)))
    if(w!==lastBoxW){ lastBoxW=w; lSvg.style.width=w+'px'; lSvg.style.height=w+'px' }
    const lt=info.lockLabel||''
    if(lt!==lastLockLabel){ lastLockLabel=lt; lockLabel.textContent=lt }
    if(lastLockHidden!==false){ lockBox.hidden=false; lastLockHidden=false }
   }else if(lastLockHidden!==true){ lockBox.hidden=true; lastLockHidden=true }
  }else if(lastLockHidden!==true){
   lockBox.hidden=true; lastLockHidden=true
  }
 }

 function onFire(){
  if(!visible)return
  firesAnimated++
  reticle.classList.remove('fire')
  void reticle.offsetWidth
  reticle.classList.add('fire')
 }

 function onHit(x,y,killed){
  if(!visible)return
  hitCounter++
  const ringEl=document.createElement('div')
  ringEl.className=killed?'cb-hit-ring kill':'cb-hit-ring'
  ringEl.style.left=x.toFixed(1)+'px';ringEl.style.top=y.toFixed(1)+'px'

  const markEl=document.createElement('div')
  markEl.className=killed?'cb-hitmark kill':'cb-hitmark'
  markEl.style.left=x.toFixed(1)+'px';markEl.style.top=y.toFixed(1)+'px'
  const ms=svgEl('svg',{ viewBox:'0 0 44 44', width:'100%', height:'100%' })
  ms.appendChild(svgEl('path',{ d:'M9 9l9 9 M35 9l-9 9 M9 35l9-9 M35 35l-9-9' }))
  markEl.appendChild(ms)

  hitLayer.append(ringEl,markEl)
  activeHits.add(ringEl);activeHits.add(markEl)
  const t=setTimeout(()=>{
   if(ringEl.parentNode)ringEl.parentNode.removeChild(ringEl)
   if(markEl.parentNode)markEl.parentNode.removeChild(markEl)
   activeHits.delete(ringEl);activeHits.delete(markEl)
   timers.delete(t)
  },killed?520:380)
  timers.add(t)
 }

 function reset(){ clearHits() }

 return {
  element:layer,
  setActive, update, onFire, onHit, reset, projectToScreen,
  get visible(){ return visible },
  inspect(){
   return {
    visible, reticleX:retPos.x, reticleY:retPos.y, reticleShown:retShown,
    reloading:reticle.classList.contains('is-reloading'),
    onTarget:reticle.classList.contains('on-target'),
    reloadOffset:reload.getAttribute('stroke-dashoffset'),
    fireClass:reticle.classList.contains('fire'),
    firesAnimated, hitCounter, activeHits:activeHits.size,
    lockVisible:!lockBox.hidden, lockX:lockPos.x, lockY:lockPos.y,
    lockLabel:lockBox.hidden?'':lockLabel.textContent
   }
  }
 }
}

api.combatHudFactory={ createCombatHud, projectToScreen }
})(globalThis.Yushi)
