;(function(api,T){
'use strict'

const V=T.Vector3,clamp=T.MathUtils.clamp
const wrapAngle=a=>Math.atan2(Math.sin(a),Math.cos(a))

function fromBase64(text){
 if(typeof text!=='string')throw Error('战斗模型数据不是 base64 文本')
 if(Uint8Array.fromBase64)return Uint8Array.fromBase64(text)
 const raw=atob(text),out=new Uint8Array(raw.length)
 for(let i=0;i<out.length;i++)out[i]=raw.charCodeAt(i)
 return out
}

function combatSystem({
 scene,player,height,inside,isLake=()=>false,items,notify,sim,
 animateItem,beforeEnter,land,onEnter,onExit,onVehicleChange,onModeChange,
 camera=null,waterLevelAt=null,onDirty=null,zones=[],syncCameraPose=null
}){
 const {GLTFLoader}=T
 if(!GLTFLoader)throw Error('THREE.GLTFLoader 未加载，无法载入战斗载具模型')
 if(typeof animateItem!=='function')throw Error('combatSystem 缺少 animateItem 接口')

 // Groups stay empty and hidden until the real Tevy models finish loading.
 // There is intentionally NO box-fallback geometry to fall back to.
 const tank=new T.Group(),plane=new T.Group()
 tank.name='CombatTank';plane.name='CombatPlane'
 tank.rotation.order=plane.rotation.order='YXZ'
 tank.userData.muzzle=new V(0,1.30,-3.45)
 plane.userData.muzzle=new V(0,1.10,-6.10)
 scene.add(tank,plane)
 tank.visible=plane.visible=false

 const modelStatus={tank:false,plane:false,loading:true,tankMeshes:0,planeMeshes:0,errors:{}}
 const modelPromises={}
 function loadModel(kind,path,group){
  const task=(async()=>{
   const encoded=await api.data(path)
   const bytes=fromBase64(encoded)
   const buffer=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)
   const gltf=await new GLTFLoader().parseAsync(buffer,'')
   const model=gltf.scene
   if(!model)throw Error(path+' 未包含场景根节点')
   let meshes=0,textured=0
   model.traverse(o=>{
    if(!o.isMesh)return
    meshes++
    o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false
    o.userData.combatModel=true
    const mats=Array.isArray(o.material)?o.material:[o.material]
    if(mats.some(m=>m&&m.map))textured++
   })
   model.updateMatrixWorld(true)
   const box=new T.Box3().setFromObject(model),size=box.getSize(new V())
   if(meshes<20)throw Error(path+' 网格数量异常：'+meshes)
   if(textured<1)throw Error(path+' 缺少基础贴图')
   if(size.y<1||size.z<4)throw Error(path+' 尺寸异常：'+size.toArray().map(n=>n.toFixed(2)).join(','))
   // Standard GLBs are pre-oriented: nose -Z, bottom y=0, X/Z centered.
   // Do NOT rotate 180 degrees here. Only zero a tiny residual offset.
   if(Math.abs(box.min.y)>1e-4)model.position.y-=box.min.y
   model.position.x=0;model.position.z=0
   model.updateMatrixWorld(true)
   const box2=new T.Box3().setFromObject(model)
   model.position.x-=(box2.min.x+box2.max.x)*.5
   model.position.z-=(box2.min.z+box2.max.z)*.5
   group.add(model)
   group.userData.model=model
   group.userData.meshCount=meshes
   group.userData.ready=true
   modelStatus[kind]=true
   modelStatus[kind+'Meshes']=meshes
   return model
  })()
  modelPromises[kind]=task.then(value=>({ok:true,value}),err=>{
   modelStatus.errors[kind]=String(err&&err.message||err)
   console.error('[战斗] '+kind+' 精细模型加载失败（不会使用方块兜底）：',err)
   return {ok:false,error:err}
  })
  return modelPromises[kind]
 }
 const tankReady=loadModel('tank','combat-tank.glb',tank)
 const planeReady=loadModel('plane','combat-plane.glb',plane)
 const modelsReadyPromise=Promise.all([tankReady,planeReady]).then(results=>{
  modelStatus.loading=false
  return results.every(r=>r.ok)
 })

 const state={
  active:false,requested:false,type:'tank',vehicle:tank,
  heading:0,speed:0,pitch:0,roll:0,recoil:0,liftDir:0,
  cooldown:0,destroyed:0,shotsFired:0,loading:false,
  lastFireAt:-1e9,lastHitAt:-1e9,lastDestroyAt:-1e9,lastFireLock:false,
  nearCount:0,nearAt:0,lockRec:null,lockAt:0,viewVisible:true,
  score:0,combo:0,comboMax:0,comboAt:-1e9,lastGain:0,nextMilestone:10,crushedTraffic:0,
  wallHitFx:0,scorchSpawned:0,craterSpawned:0,wallChipsSpawned:0,chunksCollapsed:0
 }
 const projectiles=[],effects=[],destruction=[],shaking=[]
 const destroyedSet=new Set(),touched=new Map()
 let enterToken=0

 // Targetable records: EVERY campus building block (Architecture regardless of
 // `section` being 0, 1, ... — previously `if(a.section)` missed section 0!),
 // fences/walls/gates (Fence), trees/bushes, street furniture (Lamp/Bench/Bin/
 // BlueBin/Cone/Crate) and parked non-moving vehicles. Moving traffic,
 // pedestrians and pacifier-only `pushable` items are excluded.
 const isBuildingItem=a=>a.kind==='Architecture'||a.kind==='Fence'||!!a.section
 const targetRecords=new Map(),targetList=[],targetById=new Map()
 let nextTargetId=1
 let buildingTargets=0,architectureTargets=0,fenceTargets=0,propTargets=0
 for(const a of items){
  if(a.dormant||a.virtual||a.walker||a.path||a.pushable)continue
  const building=isBuildingItem(a)
  const isProp=!!a.prop
  const ok=building||a.kind==='Tree'||a.kind==='Bush'||(isProp&&a.kind!=='Ball')||
   (!isProp&&!a.mesh&&(a.kind==='Bus'||a.kind==='Car'||a.kind==='Taxi')&&!a.service)
  if(!ok)continue
  const baseHp=building?(a.kind==='Fence'?1:(a.r>=18?5:(a.r>=10?4:3))):1
  const rec={
   id:nextTargetId++,a,baseHp,hp:baseHp,destroying:false,destroyed:false,
   building,kind:a.kind,prop:isProp
  }
  targetRecords.set(a,rec);targetList.push(rec);targetById.set(rec.id,rec)
  if(building){buildingTargets++;if(a.kind==='Architecture')architectureTargets++;if(a.kind==='Fence')fenceTargets++}
  if(isProp)propTargets++
 }

 const $=id=>document.getElementById(id)
 const ui={button:$('combatButton'),tip:$('combatTip'),fireTouch:$('combatFireTouch')}
 const touchDevice=window.matchMedia?.('(pointer:coarse)').matches||false
 const padKeys={}
 const clearPadKeys=()=>{for(const k of Object.keys(padKeys))padKeys[k]=false}
 window.addEventListener('blur',clearPadKeys)
 document.addEventListener('visibilitychange',clearPadKeys)

 // Shared geometries and materials for projectiles and fallback particle effects.
 const sphereGeo=new T.SphereGeometry(1,12,10)
 const boxGeo=new T.BoxGeometry(1,1,1)
 const missileGeo=new T.ConeGeometry(.22,1.7,10).rotateX(-Math.PI/2)
 const missileMat=new T.MeshStandardMaterial({color:0xdde3e6,roughness:.5,metalness:.3,emissive:0x332211})
 const fireMat=new T.MeshBasicMaterial({color:0xff7a1f})
 const coreMat=new T.MeshBasicMaterial({color:0xffe680})
 const smokeMat=new T.MeshLambertMaterial({color:0x62686b,transparent:true,opacity:.62,depthWrite:false})
 const sparkMat=new T.MeshBasicMaterial({color:0xffc94a})
 const NEG_Z=new V(0,0,-1)

 // Glowing tracer shell template (elongated hot core + additive halo sleeve) and
 // missile exhaust plume geometry so projectiles themselves look vivid.
 const shellCoreGeo=new T.CylinderGeometry(.11,.09,1.9,8).rotateX(Math.PI/2)
 const shellCoreMat=new T.MeshBasicMaterial({color:0xfff1b8})
 const shellHaloGeo=new T.SphereGeometry(.32,10,8)
 const shellHaloMat=new T.MeshBasicMaterial({color:0xff8f24,transparent:true,opacity:.62,blending:T.AdditiveBlending,depthWrite:false})
 const plumeGeo=new T.ConeGeometry(.24,1.15,8).rotateX(Math.PI/2)
 const plumeMat=new T.MeshBasicMaterial({color:0xffa030,transparent:true,opacity:.88,blending:T.AdditiveBlending,depthWrite:false})
 function makeShellMesh(){
  const g=new T.Group()
  const core=new T.Mesh(shellCoreGeo,shellCoreMat),halo=new T.Mesh(shellHaloGeo,shellHaloMat)
  halo.scale.set(1,1,4.2)
  g.add(core,halo)
  return g
 }
 function makeMissileMesh(){
  const g=new T.Group()
  const body=new T.Mesh(missileGeo,missileMat)
  const plume=new T.Mesh(plumeGeo,plumeMat)
  plume.position.z=1.22
  g.add(body,plume)
  return g
 }

 // Three reusable fallback flash lights (only used when game-vfx is unavailable).
 const flashLights=[]
 for(let i=0;i<3;i++){
  const light=new T.PointLight(0xffa040,0,34,2)
  light.position.y=-500;light.castShadow=false
  scene.add(light)
  flashLights.push({light,age:1,dur:.24})
 }
 let flashCursor=0
 function flash(pos,power=1){
  if(fx&&fx.available)return // game-vfx brings its own fixed pooled blast/fire lights
  const f=flashLights[flashCursor++%flashLights.length]
  f.light.position.copy(pos);f.light.position.y+=1.2
  f.light.intensity=48*power;f.age=0;f.dur=.24
 }

 // Open-source MIT VFX bridge (@adatechnology/game-vfx + game-vfx-three) and
 // crosshair HUD (adapted from MIT Hammas3D js/hud.js).
 const fx=typeof api.combatVfx==='function'?api.combatVfx({
  scene, camera, height, isLake, waterLevelAt, touchDevice
 }):{ available:false, stats:()=>({available:false,active:0}), update(){}, present(){}, clear(){}, trail(){}, muzzle(){}, explode(){return false}, beforePaint(){return false}, afterPaint(){}, setVisible(){} }
 if(fx.setVisible)fx.setVisible(true)
 const hud=api.combatHudFactory?api.combatHudFactory.createCombatHud():null

 const chipGeo=new T.DodecahedronGeometry(1,0)
 const chipMats=[
  new T.MeshStandardMaterial({color:0x9a4836,roughness:.9,flatShading:true}),
  new T.MeshStandardMaterial({color:0xa9a296,roughness:.92,flatShading:true}),
  new T.MeshStandardMaterial({color:0x5c5852,roughness:.95,flatShading:true})
 ]
 const wallDustMat=new T.MeshLambertMaterial({color:0xd2cbbf,transparent:true,opacity:.7,depthWrite:false})
 let scorchMat=null,scorchGeo=null
 function getScorchMat(){
  if(scorchMat)return scorchMat
  const cv=document.createElement('canvas');cv.width=cv.height=128
  const ctx=cv.getContext('2d')
  const g=ctx.createRadialGradient(64,64,3,64,64,62)
  g.addColorStop(0,'rgba(14,11,10,0.96)');g.addColorStop(.22,'rgba(25,20,17,0.92)')
  g.addColorStop(.48,'rgba(52,43,35,0.66)');g.addColorStop(.74,'rgba(76,66,55,0.24)');g.addColorStop(1,'rgba(80,70,60,0)')
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
  // Irregular soot splashes and radial cracks so craters never look like perfect circles.
  for(let i=0;i<26;i++){
   const a=Math.random()*Math.PI*2,r=12+Math.random()*40,s=4+Math.random()*11
   ctx.fillStyle='rgba(20,16,14,'+(0.12+Math.random()*.28).toFixed(2)+')'
   ctx.beginPath();ctx.arc(64+Math.cos(a)*r,64+Math.sin(a)*r,s,0,Math.PI*2);ctx.fill()
  }
  ctx.strokeStyle='rgba(20,16,14,0.45)';ctx.lineWidth=1.6
  for(let i=0;i<9;i++){
   const a=i/9*Math.PI*2+Math.random()*.3
   ctx.beginPath();ctx.moveTo(64,64);ctx.lineTo(64+Math.cos(a)*46,64+Math.sin(a)*46);ctx.stroke()
  }
  const tex=new T.CanvasTexture(cv)
  scorchMat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4})
  scorchGeo=new T.PlaneGeometry(1,1)
  return scorchMat
 }

 function addParticle(geo,mat,pos,scale,vel,dur,grow=1.4,gravity=0,kind='fx',parent=null){
  if(effects.length>430)return null
  const m=new T.Mesh(geo,mat)
  m.castShadow=false;m.receiveShadow=false
  if(kind==='scorch'||kind==='crater'||kind==='chip'||kind==='wdust')m.userData.noReflection=true
  if(kind==='scorch')m.userData.scorchDecal=true
  let localPos=pos.clone(),localScale=scale,localDir=null
  const target=parent||scene
  if(parent){
   parent.updateMatrixWorld()
   localPos=parent.worldToLocal(pos.clone())
   const ps=parent.scale.x||1
   localScale=scale/Math.max(.01,ps)
  }
  m.position.copy(localPos);m.scale.setScalar(localScale)
  target.add(m)
  const e={mesh:m,parent:target,age:0,dur,vel:vel?vel.clone():new V(),scale:localScale,grow,gravity,rot:(Math.random()-.5)*5,kind}
  effects.push(e)
  return e
 }

 function removeEffect(e){
  if(e.parent)e.parent.remove(e.mesh);else scene.remove(e.mesh)
 }

 function addScorchDecal(worldPoint,n,attachMesh,size,dur=45,chunkRec=null){
  let scorches=0,oldest=null
  for(const e of effects)if(e.kind==='scorch'){scorches++;if(!oldest||e.age>oldest.age)oldest=e}
  if(scorches>=110&&oldest){removeEffect(oldest);const ix=effects.indexOf(oldest);if(ix>=0)effects.splice(ix,1)}
  const host=attachMesh&&attachMesh.visible?attachMesh:null
  const sMat=getScorchMat(),sGeo=scorchGeo
  const dec=addParticle(sGeo,sMat,worldPoint.clone().addScaledVector(n,.06),size,null,dur,0,0,'scorch',host)
  if(dec){
   let ln=n.clone()
   if(host){
    const q=host.getWorldQuaternion(new T.Quaternion()).invert()
    ln.applyQuaternion(q).normalize()
   }
   dec.mesh.quaternion.setFromUnitVectors(new V(0,0,1),ln)
   dec.mesh.rotateZ(Math.random()*Math.PI*2)
   state.scorchSpawned++
   if(chunkRec)dec.chunkRec=chunkRec
  }
  return dec
 }

 // 弹着破口贴花：不规则黑洞 + 尘土白边 + 放射裂纹，给每一发命中墙面都留下清晰的局部破损痕迹。
 let craterMat=null
 function getCraterMat(){
  if(craterMat)return craterMat
  const cv=document.createElement('canvas');cv.width=cv.height=128
  const ctx=cv.getContext('2d')
  // 外圈震碎的浅色粉尘晕
  let rg=ctx.createRadialGradient(64,64,10,64,64,62)
  rg.addColorStop(0,'rgba(186,176,160,0.30)');rg.addColorStop(.45,'rgba(188,178,162,0.26)');rg.addColorStop(.72,'rgba(168,158,144,0.12)');rg.addColorStop(1,'rgba(168,158,144,0)')
  ctx.fillStyle=rg;ctx.beginPath();ctx.arc(64,64,62,0,Math.PI*2);ctx.fill()
  // 不规则锯齿弹孔
  const spikes=13,pts=[]
  for(let i=0;i<spikes;i++){
   const a0=i/spikes*Math.PI*2,a1=(i+.5)/spikes*Math.PI*2
   pts.push([64+Math.cos(a0)*(20+Math.random()*7),64+Math.sin(a0)*(20+Math.random()*7)])
   pts.push([64+Math.cos(a1)*(11+Math.random()*7),64+Math.sin(a1)*(11+Math.random()*7)])
  }
  ctx.fillStyle='rgba(16,12,10,0.97)';ctx.beginPath()
  pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fill()
  rg=ctx.createRadialGradient(64,64,2,64,64,22)
  rg.addColorStop(0,'rgba(5,4,3,1)');rg.addColorStop(.55,'rgba(26,19,14,0.95)');rg.addColorStop(1,'rgba(52,40,30,0)')
  ctx.fillStyle=rg;ctx.beginPath();ctx.arc(64,64,22,0,Math.PI*2);ctx.fill()
  // 放射状裂纹
  for(let i=0;i<11;i++){
   const a0=i/11*Math.PI*2+Math.random()*.45
   let r=15+Math.random()*6,a=a0
   const seg=3+Math.floor(Math.random()*3)
   ctx.strokeStyle='rgba(15,11,9,'+(0.55+Math.random()*.32).toFixed(2)+')'
   ctx.lineWidth=1.1+Math.random()*1.3
   ctx.beginPath();ctx.moveTo(64+Math.cos(a)*r,64+Math.sin(a)*r)
   for(let s=0;s<seg;s++){
    a+=(Math.random()-.5)*.36;r=Math.min(60,r+6+Math.random()*9)
    ctx.lineTo(64+Math.cos(a)*r,64+Math.sin(a)*r)
   }
   ctx.stroke()
  }
  // 四散的小碎屑斑点
  for(let i=0;i<14;i++){
   const a=Math.random()*Math.PI*2,r=22+Math.random()*34,s=1.4+Math.random()*2.2
   ctx.fillStyle='rgba(24,18,14,'+(0.25+Math.random()*.35).toFixed(2)+')'
   ctx.beginPath();ctx.arc(64+Math.cos(a)*r,64+Math.sin(a)*r,s,0,Math.PI*2);ctx.fill()
  }
  const tex=new T.CanvasTexture(cv)
  craterMat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-5})
  return craterMat
 }
 function addCraterDecal(worldPoint,n,attachMesh,size,dur=45,chunkRec=null){
  let craters=0,oldest=null
  for(const e of effects)if(e.kind==='crater'){craters++;if(!oldest||e.age>oldest.age)oldest=e}
  if(craters>=80&&oldest){removeEffect(oldest);const ix=effects.indexOf(oldest);if(ix>=0)effects.splice(ix,1)}
  const host=attachMesh&&attachMesh.visible?attachMesh:null
  if(!scorchGeo)getScorchMat()
  const dec=addParticle(scorchGeo,getCraterMat(),worldPoint.clone().addScaledVector(n,.075),size,null,dur,0,0,'crater',host)
  if(dec){
   let ln=n.clone()
   if(host){
    const q=host.getWorldQuaternion(new T.Quaternion()).invert()
    ln.applyQuaternion(q).normalize()
   }
   dec.mesh.quaternion.setFromUnitVectors(new V(0,0,1),ln)
   dec.mesh.rotateZ(Math.random()*Math.PI*2)
   if(chunkRec)dec.chunkRec=chunkRec
   state.craterSpawned++
  }
  return dec
 }

 // Non-wall impacts (ground / tree / vehicle): small 3D masonry-like debris spray only,
// no wall-oriented scorch/crater decals floating at the contact point.
 function spallDebris(point,n,count,maxS=.16){
  const nn=n&&n.lengthSq()>1e-6?n.clone().normalize():new V(0,1,0)
  for(let i=0;i<count;i++){
   const vel=nn.clone().multiplyScalar(2.5+Math.random()*5)
   vel.x+=(Math.random()-.5)*5;vel.y+=1.2+Math.random()*3.4;vel.z+=(Math.random()-.5)*5
   const s=.06+Math.random()*maxS,pos=point.clone().addScaledVector(nn,.12+Math.random()*.2)
   const gy=height(pos.x,pos.z)
   const e=addParticle(chipGeo,chipMats[i%3],pos,s,vel,1+Math.random()*.5,0,-22,'chip',null)
   if(e){e.spinX=(Math.random()-.5)*14;e.spinZ=(Math.random()-.5)*14;e.floorY=(gy>-60?gy:pos.y-8)+s*.8;state.wallChipsSpawned++}
  }
 }
 function wallContactFX(point,normal,rec,strong=true,blastKind=null,blastPower=null,emitBlast=true){
  const n=normal&&normal.lengthSq()>1e-6?normal.clone().normalize():new V(0,1,0)
  // Decal is parented to the struck mesh (chunk or building block) BEFORE damage is applied,
  // so it rides the block as it tumbles and is hidden together with it — never floats mid-air.
  const chunkOnMerged=!!(rec&&rec.isChunk&&rec.group&&rec.group.mergedMesh)
  const attachMesh=chunkOnMerged?rec.group.mergedMesh:((rec&&rec.a&&rec.a.mesh)?rec.a.mesh:null)
  const size=(strong?2.7:1.65)+Math.random()*.7
  addScorchDecal(point,n,attachMesh,size,45,chunkOnMerged?rec:null)
  addCraterDecal(point,n,attachMesh,size*(strong?.58:.46),45,chunkOnMerged?rec:null)
  state.wallHitFx++
  // Flying masonry chips bursting out along surface normal (bounce on ground).
  const chips=strong?16:6
  for(let i=0;i<chips;i++){
   const vel=n.clone().multiplyScalar(5+Math.random()*10)
   vel.x+=(Math.random()-.5)*8;vel.y+=2+Math.random()*5;vel.z+=(Math.random()-.5)*8
   const s=.12+Math.random()*(strong?.2:.13)
   const pos=point.clone().addScaledVector(n,.18+Math.random()*.3)
   const gy=height(pos.x,pos.z)
   const e=addParticle(chipGeo,chipMats[i%3],pos,s,vel,1.2+Math.random()*.6,0,-22,'chip',null)
   if(e){e.spinX=(Math.random()-.5)*16;e.spinZ=(Math.random()-.5)*16;e.floorY=(gy>-60?gy:pos.y-10)+s*.8;state.wallChipsSpawned++}
  }
  // 重型炮弹：额外崩出几块较大的墙皮/砖块，飞溅层次更明显。
  if(strong){
   for(let i=0;i<3;i++){
    const vel=n.clone().multiplyScalar(3+Math.random()*5)
    vel.x+=(Math.random()-.5)*5;vel.y+=1.5+Math.random()*3.2;vel.z+=(Math.random()-.5)*5
    const s=.3+Math.random()*.22
    const pos=point.clone().addScaledVector(n,.32+Math.random()*.3)
    const gy=height(pos.x,pos.z)
    const e=addParticle(chipGeo,chipMats[(i+1)%3],pos,s,vel,1.5+Math.random()*.5,0,-22,'chip',null)
    if(e){e.spinX=(Math.random()-.5)*9;e.spinZ=(Math.random()-.5)*9;e.floorY=(gy>-60?gy:pos.y-10)+s*.8;state.wallChipsSpawned++}
   }
  }
    // Wall surface dust & smoke are supplied by game-vfx masonry presets (no opaque white cotton-ball spheres).
if(emitBlast)blast(point,blastPower??(strong?.8:.5),blastKind||(strong?'wallHit':'hit'),null,null,n)
 }

 // Rich explosion entry point: delegates to game-vfx Explosion Lab when loaded,
 // otherwise keeps the legacy primitive fallback so nothing ever silently no-ops.
 function blast(pos,power=1,kind='shell',dir=null,sourceKey=null,normal=null){
  if(fx&&fx.available){ fx.explode(pos,kind,dir,power,sourceKey,normal); return }
  flash(pos,power)
  addParticle(sphereGeo,coreMat,pos,1.1*power,null,.22,2.4,0)
  addParticle(sphereGeo,fireMat,pos,1.5*power,null,.42,2.2,0)
  for(let i=0;i<6;i++){
   const a=i/6*Math.PI*2+Math.random()*.4
   const off=new V(Math.cos(a)*.9*power,.4+Math.random()*.8,Math.sin(a)*.9*power)
   const p=pos.clone().add(off)
   const vel=new V(Math.cos(a)*(3+Math.random()*3)*power,2+Math.random()*3,Math.sin(a)*(3+Math.random()*3)*power)
   addParticle(sphereGeo,smokeMat,p,.85*power,vel,1.15+Math.random()*.45,1.7,1.4)
  }
  for(let i=0;i<8;i++){
   const a=Math.random()*Math.PI*2,s=(5+Math.random()*11)*Math.sqrt(power)
   addParticle(boxGeo,sparkMat,pos,.3*power,new V(Math.cos(a)*s,5+Math.random()*9,Math.sin(a)*s),.7+Math.random()*.25,0,-24)
  }
 }
 function impactSparks(pos,power=1,dir=null,normal=null){
  if(fx&&fx.available){ fx.explode(pos,'hit',dir,power,null,normal); return }
  for(let i=0;i<4;i++){
   const a=Math.random()*Math.PI*2,s=(4+Math.random()*7)*power
   addParticle(sphereGeo,sparkMat,pos,.24*power,new V(Math.cos(a)*s,3+Math.random()*4,Math.sin(a)*s),.32,0,-22)
  }
 }
 function updateEffects(dt){
  for(const f of flashLights){
   if(f.age>=f.dur)continue
   f.age+=dt
   f.light.intensity=Math.max(0,48*(1-f.age/f.dur))
  }
  for(let i=effects.length-1;i>=0;i--){
   const e=effects[i];e.age+=dt
   const u=e.age/e.dur
   if(u>=1){removeEffect(e);effects.splice(i,1);continue}
   if(e.kind==='chip'){
    e.vel.y+=e.gravity*dt
    e.mesh.position.addScaledVector(e.vel,dt)
    e.mesh.rotation.x+=e.spinX*dt;e.mesh.rotation.z+=e.spinZ*dt
    if(e.mesh.position.y<e.floorY&&e.vel.y<0){
     e.mesh.position.y=e.floorY;e.vel.y*=-.32;e.vel.x*=.58;e.vel.z*=.58;e.spinX*=.5;e.spinZ*=.5
    }
    const tail=u>.78?(1-u)/.22:1
    e.mesh.scale.setScalar(Math.max(.001,e.scale*tail))
   }else if(e.kind==='scorch'||e.kind==='crater'){
    if(e.chunkRec&&(e.chunkRec.destroying||e.chunkRec.destroyed||e.chunkRec.a.gone)){removeEffect(e);effects.splice(i,1);continue}
    const tail=u>.82?(1-u)/.18:1
    e.mesh.scale.setScalar(Math.max(.001,e.scale*tail))
   }else{
    e.vel.y+=e.gravity*dt
    e.mesh.position.addScaledVector(e.vel,dt)
    e.mesh.rotation.x+=e.rot*dt;e.mesh.rotation.y+=e.rot*.7*dt
    e.mesh.scale.setScalar(Math.max(.001,e.scale*(1+e.grow*u)*(1-u*u)))
   }
  }
 }

 const targetRadius=a=>{
  if(a.kind==='Fence')return clamp((a.r||2)*.36,1.2,5.5)
  if(a.kind==='Architecture'||a.section)return clamp((a.r||6)*.78,2.4,14)
  if(a.kind==='Tree')return clamp((a.r||2.5)*.55,1.1,3.4)
  if(a.kind==='Bush')return clamp((a.r||1.2)*.75,.85,2.4)
  if(a.prop)return clamp((a.r||.8)*.85,.75,2.4)
  return clamp((a.r||2)*.72,1.3,4.5)
 }
 const targetHeight=a=>Math.max(1.3,a.h||1.8)
 const itemByMesh=new Map()
 for(const it of items)if(it&&it.mesh)itemByMesh.set(it.mesh,it)
 function refreshRecBox(rec){
  const a=rec.a
  if(a.mesh){
   const g=a.mesh.geometry
   if(g){
    if(!g.boundingBox)g.computeBoundingBox()
    const bb=g.boundingBox
    if(bb){
     a.mesh.updateMatrixWorld()
     const m=a.mesh.matrixWorld.elements
     const xs=[bb.min.x,bb.max.x],ys=[bb.min.y,bb.max.y],zs=[bb.min.z,bb.max.z]
     let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity,z0=Infinity,z1=-Infinity
     for(const x of xs)for(const y of ys)for(const z of zs){
      const wx=m[0]*x+m[4]*y+m[8]*z+m[12],wy=m[1]*x+m[5]*y+m[9]*z+m[13],wz=m[2]*x+m[6]*y+m[10]*z+m[14]
      if(wx<x0)x0=wx;if(wx>x1)x1=wx;if(wy<y0)y0=wy;if(wy>y1)y1=wy;if(wz<z0)z0=wz;if(wz>z1)z1=wz
     }
     rec.wx0=x0;rec.wx1=x1;rec.wy0=y0;rec.wy1=y1;rec.wz0=z0;rec.wz1=z1
     return
    }
   }
  }
  rec.wx0=a.x-rec.hitR;rec.wx1=a.x+rec.hitR
  rec.wy0=a.y;rec.wy1=a.y+rec.hitH
  rec.wz0=a.z-rec.hitR;rec.wz1=a.z+rec.hitR
 }
 for(const rec of targetList){
  rec.hitR=targetRadius(rec.a);rec.hitH=targetHeight(rec.a)
  refreshRecBox(rec)
 }

 function remember(a){
  if(touched.has(a))return
  touched.set(a,{
   gone:!!a.gone,fall:!!a.fall,tilt:a.tilt||0,drop:a.drop||0,
   shrink:a.shrink??1,axisX:a.axisX,axisZ:a.axisZ,angle:a.angle,
   pos:a.mesh?a.mesh.position.clone():null,
   quat:a.mesh?a.mesh.quaternion.clone():null,
   scale:a.mesh?a.mesh.scale.clone():null,
   renderOrder:a.mesh?a.mesh.renderOrder||0:0,
   uGone:!!(a.mesh&&a.mesh.userData.gone),
   visible:a.mesh?a.mesh.visible:false
  })
 }
 function removeShaking(a){
  for(let i=shaking.length-1;i>=0;i--)if(shaking[i].a===a)shaking.splice(i,1)
 }
 function chunkBreakBurst(rec){
  const a=rec.a,c=new V(a.x,a.y+rec.hitH*.45,a.z)
  // 每个碎块断裂都带起一小团尘雾与细碎石屑，颗粒更密（game-vfx 粒子池有上限，不会无限叠加）。
  if(fx&&fx.available)fx.explode(c,'chunk',null,1)
  else addParticle(sphereGeo,wallDustMat,c,1.4,new V(0,.8,0),.9,1.8,0,'wdust')
  // Local masonry chips spalling off the breaking block (bounce on ground, short-lived).
  const gyBase=height(a.x,a.z)
  for(let i=0;i<5;i++){
   const vel=new V((Math.random()-.5)*12,1.8+Math.random()*6,(Math.random()-.5)*12)
   const s=.09+Math.random()*.2,pos=c.clone()
   pos.x+=(Math.random()-.5)*rec.hitR*.8;pos.y+=(Math.random()-.5)*1.5;pos.z+=(Math.random()-.5)*rec.hitR*.8
   const e=addParticle(chipGeo,chipMats[i%3],pos,s,vel,1.2+Math.random()*.6,0,-22,'chip',null)
   const gy=height(pos.x,pos.z)
   if(e){e.spinX=(Math.random()-.5)*15;e.spinZ=(Math.random()-.5)*15;e.floorY=(gy>-60?gy:(gyBase>-60?gyBase:0))+s*.8;state.wallChipsSpawned++}
  }
 }
 function startChunkFall(rec,delay=0){
  if(!rec||rec.destroying||rec.destroyed)return
  remember(rec.a)
  rec.hp=0;rec.destroying=true
  state.lastDestroyAt=performance.now()
  removeShaking(rec.a)
  const a=rec.a
  const gy=height(a.x,a.z)
  const floorY=gy>-60?gy:(a.y-rec.hitH*2)
  const dropDist=Math.max(1.2,a.y-floorY+.25)
  const ax=(Math.random()-.5)*1.8||.7,az=(Math.random()>.5?1:-1)*(.7+Math.random()*.7)
  const len=Math.hypot(ax,az)||1
  destruction.push({
   rec,t:0,delay,
   duration:clamp(.32+Math.sqrt(dropDist)*.13,.38,1.15),
   maxTilt:.7+Math.random()*.9,
   axisX:ax/len,axisZ:az/len,
   sink:dropDist,groundDrop:dropDist,
   propMode:false,isMesh:true,isChunk:true,burstDone:false
  })
  if(delay<=0){chunkBreakBurst(rec);destruction[destruction.length-1].burstDone=true}
  if(rec.group){rec.group.supportDirty=true;rec.group.physicsDirty=true}
 }
 // ---- 战果积分与连击（4.5 秒内连续摧毁同一目标群可叠连击倍率，最高 ×3.25） ----
 const COMBO_WINDOW=4500
 function killPoints(rec){
  const a=rec.a
  if(rec.building)return a.kind==='Fence'?20:(rec.baseHp>=5?150:100)
  const k=a.kind
  if(k==='Tree'||k==='Bush')return 15
  if(k==='Bus')return 100
  if(k==='Car'||k==='Taxi')return 60
  if(rec.prop)return 12
  return 30
 }
 function awardKill(points){
  const now=performance.now()
  if(state.combo>0&&now-state.comboAt<=COMBO_WINDOW)state.combo++
  else state.combo=1
  state.comboAt=now
  if(state.combo>state.comboMax)state.comboMax=state.combo
  const mult=1+Math.min(state.combo-1,9)*.25
  const gain=Math.round(points*mult)
  state.lastGain=gain
  state.score+=gain
  return gain
 }
 function finishDestroy(rec,silentBlast=false,impactPos=null){
  const a=rec.a,snap=touched.get(a)
  removeShaking(a)
  rec.destroying=false;rec.destroyed=true
  a.gone=true;a.fall=false;a.shrink=0;a.tilt=0;a.drop=0;a.combatAnim=false
  if(a.mesh){
   if(snap&&snap.pos)a.mesh.position.copy(snap.pos)
   else a.mesh.position.set(a.x,a.y,a.z)
   if(snap&&snap.quat)a.mesh.quaternion.copy(snap.quat)
   a.mesh.scale.setScalar(.0001)
   a.mesh.userData.gone=true;a.mesh.userData.combatAnim=false
   a.mesh.visible=false;a.mesh.renderOrder=0
  }else if(a.parts){
   animateItem(a,.0001)
  }else{
   // Prefab props (Lamp/Bench/...) and parked vehicles: main's prefabs loop hides a.gone.
   a.shrink=0
  }
  if(rec.isChunk){
   state.chunksCollapsed++
   rec._visualFall=false
   if(a.mesh){a.mesh.matrixAutoUpdate=false;a.mesh.updateMatrix()}
   maskChunkInMerged(rec)
   if(rec.group){rec.group.physicsDirty=true;rec.group.supportDirty=true;flushGroupMerged(rec.group)}
   onDirty?.()
   return
  }
  const fresh=!destroyedSet.has(rec)
  destroyedSet.add(rec)
  if(fresh)awardKill(killPoints(rec))
  if(!silentBlast&&fx&&fx.available){
   const p=impactPos||new V(a.x,a.y+Math.min(3,rec.hitH*.25),a.z)
   if(rec.building)fx.explode(p,'collapse',null,clamp(rec.hitR/11,.5,1.1),'bld-'+rec.id)
   else if(a.parts)fx.explode(p,'crush',null,1)
   else if(!rec.prop)fx.explode(p,'vehicle',null,1,'veh-'+rec.id)
  }
  onDirty?.()
 }
 // ---- 普通建筑分块解体 ----
// 对非精细切片的建筑块（Architecture，涵盖全校 350+ 栋/段建筑）：在摧毁瞬间按楼层与平面格子
// 把原网格的三角形分组为独立刚体块（共享原材质与顶点色，无需裁剪三角形，也不破坏原渲染几何），
// 各块错峰倾斜、外倒、下坠、落地扬尘并最终退场，取代原先“整栋建筑像积木一样整体下沉”。
const MAX_BUILDING_BLOCKS=24
let buildingBlocksSpawned=0
function disposeBlockMesh(b){
 if(!b||!b.mesh)return
 if(b.mesh.parent)b.mesh.parent.remove(b.mesh)
 if(b.mesh.geometry)b.mesh.geometry.dispose()
 b.mesh=null
}
function disposeBlockEntry(d){
 if(!d||!d.blocks)return
 for(const b of d.blocks)disposeBlockMesh(b)
 d.blocks=null
}
function buildBuildingBlocks(rec){
 const a=rec.a,mesh=a.mesh
 if(!mesh||!mesh.geometry)return null
 const g=mesh.geometry,posA=g.attributes&&g.attributes.position
 if(!posA||!posA.count)return null
 mesh.updateMatrixWorld()
 const useIndex=!!g.index
 const triCount=(useIndex?g.index.count:posA.count)/3
 if(triCount<70)return null
 const m=mesh.matrixWorld.elements
 const nmat=new T.Matrix3().getNormalMatrix(mesh.matrixWorld),ne=nmat.elements
 const nV=posA.count
 const wp=new Float32Array(nV*3)
 const normalA=g.attributes.normal
 const wn=normalA?new Float32Array(nV*3):null
 let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity,z0=Infinity,z1=-Infinity
 const plainPos=!posA.isInterleavedBufferAttribute&&posA.array,posArr=posA.array
 const plainN=normalA&&!normalA.isInterleavedBufferAttribute&&normalA.array,nArrSrc=plainN?normalA.array:null
 for(let i=0;i<nV;i++){
  let lx,ly,lz
  if(plainPos){const k=i*3;lx=posArr[k];ly=posArr[k+1];lz=posArr[k+2]}
  else{lx=posA.getX(i);ly=posA.getY(i);lz=posA.getZ(i)}
  const wx=m[0]*lx+m[4]*ly+m[8]*lz+m[12]
  const wy=m[1]*lx+m[5]*ly+m[9]*lz+m[13]
  const wz=m[2]*lx+m[6]*ly+m[10]*lz+m[14]
  const k=i*3;wp[k]=wx;wp[k+1]=wy;wp[k+2]=wz
  if(wx<x0)x0=wx;if(wx>x1)x1=wx;if(wy<y0)y0=wy;if(wy>y1)y1=wy;if(wz<z0)z0=wz;if(wz>z1)z1=wz
  if(wn){
   let nx,ny,nz
   if(plainN){const nk=i*normalA.itemSize;nx=nArrSrc[nk];ny=nArrSrc[nk+1];nz=nArrSrc[nk+2]}
   else{nx=normalA.getX(i);ny=normalA.getY(i);nz=normalA.getZ(i)}
   const tx=ne[0]*nx+ne[3]*ny+ne[6]*nz,ty=ne[1]*nx+ne[4]*ny+ne[7]*nz,tz=ne[2]*nx+ne[5]*ny+ne[8]*nz
   const tl=Math.hypot(tx,ty,tz)||1;wn[k]=tx/tl;wn[k+1]=ty/tl;wn[k+2]=tz/tl
  }
 }
 const Wx=x1-x0,Wy=y1-y0,Wz=z1-z0
 if(Wy<4.5||Wx<=.5||Wz<=.5)return null
 // 更细的楼层/开间网格：每层约 4.4m、平面每格约 11m；超预算时优先合并平面格子，保留楼层细分。
 let ny=clamp(Math.round(Wy/4.4),2,7),nx=clamp(Math.ceil(Wx/11),1,4),nz=clamp(Math.ceil(Wz/11),1,4)
 while(nx*ny*nz>MAX_BUILDING_BLOCKS){
  if(nx>=nz&&nx>1)nx--
  else if(nz>1)nz--
  else if(ny>2)ny--
  else break
 }
 const cellsN=nx*ny*nz
 if(cellsN<2)return null
 const sx=Wx/nx,sy=Wy/ny,sz=Wz/nz
 const cellTris=new Array(cellsN)
 const idxArr=useIndex?g.index.array:null
 for(let t=0;t<triCount;t++){
  const ia=useIndex?idxArr[t*3]:t*3,ib=useIndex?idxArr[t*3+1]:t*3+1,ic=useIndex?idxArr[t*3+2]:t*3+2
  const ax=wp[ia*3],ay=wp[ia*3+1],az=wp[ia*3+2]
  const bx=wp[ib*3],by=wp[ib*3+1],bz=wp[ib*3+2]
  const cx=wp[ic*3],cy=wp[ic*3+1],cz=wp[ic*3+2]
  const mx=(ax+bx+cx)/3,my=(ay+by+cy)/3,mz=(az+bz+cz)/3
  const ix=clamp(Math.floor((mx-x0)/sx),0,nx-1)
  const iy=clamp(Math.floor((my-y0)/sy),0,ny-1)
  const iz=clamp(Math.floor((mz-z0)/sz),0,nz-1)
  const ci=ix+nx*(iz+nz*iy)
  let arr=cellTris[ci];if(!arr)arr=cellTris[ci]=[]
  arr.push(ia,ib,ic)
 }
 const map=new Int32Array(nV);map.fill(-1)
 const attrNames=[]
 for(const k in g.attributes)if(k!=='position'&&k!=='normal'&&g.attributes[k]&&g.attributes[k].itemSize)attrNames.push(k)
 const blocks=[]
 for(let ci=0;ci<cellsN;ci++){
  const tris=cellTris[ci]
  if(!tris||tris.length<6)continue
  const origList=[],newIdx=new Uint32Array(tris.length)
  for(let i=0;i<tris.length;i++){
   const oi=tris[i];let ni=map[oi]
   if(ni<0){ni=origList.length;map[oi]=ni;origList.push(oi)}
   newIdx[i]=ni
  }
  const nc=origList.length
  let bx0=Infinity,bx1=-Infinity,by0=Infinity,by1=-Infinity,bz0=Infinity,bz1=-Infinity
  for(let i=0;i<nc;i++){
   const oi=origList[i]*3,wx=wp[oi],wy=wp[oi+1],wz=wp[oi+2]
   if(wx<bx0)bx0=wx;if(wx>bx1)bx1=wx;if(wy<by0)by0=wy;if(wy>by1)by1=wy;if(wz<bz0)bz0=wz;if(wz>bz1)bz1=wz
  }
  const px=(bx0+bx1)*.5,py=(by0+by1)*.5,pz=(bz0+bz1)*.5
  const bg=new T.BufferGeometry()
  const pArr=new Float32Array(nc*3)
  for(let i=0;i<nc;i++){const oi=origList[i]*3;pArr[i*3]=wp[oi]-px;pArr[i*3+1]=wp[oi+1]-py;pArr[i*3+2]=wp[oi+2]-pz}
  bg.setAttribute('position',new T.BufferAttribute(pArr,3))
  if(wn){
   const nArr=new Float32Array(nc*3)
   for(let i=0;i<nc;i++){const oi=origList[i]*3;nArr[i*3]=wn[oi];nArr[i*3+1]=wn[oi+1];nArr[i*3+2]=wn[oi+2]}
   bg.setAttribute('normal',new T.BufferAttribute(nArr,3))
  }
  for(const name of attrNames){
   const attr=g.attributes[name],n=attr.itemSize,src=attr.array
   let out
   if(src&&!attr.isInterleavedBufferAttribute){
    const Ctor=src.constructor;out=new Ctor(nc*n)
    for(let i=0;i<nc;i++){const so=origList[i]*n,oo=i*n;for(let c=0;c<n;c++)out[oo+c]=src[so+c]}
   }else{
    out=new Float32Array(nc*n)
    for(let i=0;i<nc;i++){const oi=origList[i],oo=i*n;for(let c=0;c<n;c++)out[oo+c]=c===0?attr.getX(oi):c===1?attr.getY(oi):c===2?attr.getZ(oi):attr.getW(oi)}
   }
   bg.setAttribute(name,new T.BufferAttribute(out,n,attr.normalized))
  }
  bg.setIndex(new T.BufferAttribute(newIdx,1))
  if(!wn)bg.computeVertexNormals()
  bg.computeBoundingBox();bg.computeBoundingSphere()
  const bm=new T.Mesh(bg,mesh.material)
  bm.position.set(px,py,pz);bm.castShadow=false;bm.receiveShadow=false;bm.frustumCulled=false
  bm.userData.noReflection=true;bm.userData.buildingBlock=true
  scene.add(bm)
  blocks.push({mesh:bm,px,py,pz,cx:px,cy:py,cz:pz,iy:Math.floor(ci/(nx*nz)),h:(by1-by0),done:false,started:false})
  for(let i=0;i<origList.length;i++)map[origList[i]]=-1
 }
 if(blocks.length<2){for(const b of blocks)disposeBlockMesh(b);return null}
 buildingBlocksSpawned+=blocks.length
 return blocks
}
function spawnBuildingFractureFX(rec,blocks,impactPos){
 const a=rec.a
 const H=Math.max(2,rec.wy1-rec.wy0)
 const cx=impactPos?impactPos.x:a.x,cy=impactPos?impactPos.y:Math.min(rec.wy1-.5,a.y+H*.55),cz=impactPos?impactPos.z:a.z
 if(fx&&fx.available){
  fx.explode(new V(cx,cy,cz),'blockDust',null,1)
  if(H>16)fx.explode(new V(a.x,Math.min(rec.wy1-.5,a.y+H*.72),a.z),'blockDust',null,1)
 }
 // 立面崩落碎砖（重力 + 地面弹跳）
 const n=Math.min(26,8+Math.round(H/3))
 for(let i=0;i<n;i++){
  const ang=Math.random()*Math.PI*2,r=.45+Math.random()*.5
  const px=cx+Math.cos(ang)*rec.hitR*r,pz=cz+Math.sin(ang)*rec.hitR*r
  const py=Math.min(rec.wy1-.3,Math.max(rec.wy0+.4,cy+(Math.random()-.5)*Math.min(12,H*.55)))
  const vel=new V(Math.cos(ang)*(2.5+Math.random()*6.5),2+Math.random()*5,Math.sin(ang)*(2.5+Math.random()*6.5))
  const s=.15+Math.random()*.27
  const e=addParticle(chipGeo,chipMats[i%3],new V(px,py,pz),s,vel,1.5+Math.random()*.8,0,-22,'chip',null)
  if(e){e.spinX=(Math.random()-.5)*14;e.spinZ=(Math.random()-.5)*14;const gy=height(px,pz);e.floorY=(gy>-60?gy:py-12)+s*.8}
 }
}
function updateBlockCollapse(d,dt){
 const rec=d.rec,a=rec.a
 d.t+=dt
 let allDone=true
 for(const b of d.blocks){
  if(b.done)continue
  const lt=d.t-b.delay
  if(lt<0){allDone=false;continue}
  if(!b.started){
   b.started=true
   const H=Math.max(2,rec.wy1-rec.wy0)
   if(fx&&fx.available&&((b.iy%2===0)||b.cy>rec.wy0+H*.7))fx.explode(b.mesh.position,'blockDust',null,.65)
  }
  const u=clamp(lt/b.dur,0,1),ease=u*u
  b.mesh.position.set(b.px+b.driftX*ease*b.drift,b.py-ease*b.dropDist,b.pz+b.driftZ*ease*b.drift)
  b.mesh.quaternion.setFromAxisAngle(b.axisV,ease*b.tiltMax)
  b.mesh.scale.setScalar(1-.1*ease)
  if(u>=1){
   const lx=b.px+b.driftX*b.drift,lz=b.pz+b.driftZ*b.drift,ly=Math.max(b.floorY,b.py-b.dropDist)+.35
   b.done=true
   disposeBlockMesh(b)
   if(fx&&fx.available)fx.explode(new V(lx,ly,lz),'blockLand',null,.72)
   // 每块落地再崩出 2 粒碎砖，地面细碎颗粒更明显。
   for(let i=0;i<2;i++){
    const ang=Math.random()*Math.PI*2,sp=2+Math.random()*3.5,s=.08+Math.random()*.1
    const pos=new V(lx+Math.cos(ang)*.5,ly+.1,lz+Math.sin(ang)*.5)
    const e=addParticle(chipGeo,chipMats[(b.iy+i)%3],pos,s,new V(Math.cos(ang)*sp,1.8+Math.random()*2.6,Math.sin(ang)*sp),1+Math.random()*.5,0,-22,'chip',null)
    if(e){e.spinX=(Math.random()-.5)*14;e.spinZ=(Math.random()-.5)*14;e.floorY=ly-.15}
   }
   continue
  }
  allDone=false
 }
 if(!allDone)return
 const p=new V(a.x,a.y+Math.min(4,targetHeight(a)*.4),a.z)
 const ix=destruction.indexOf(d);if(ix>=0)destruction.splice(ix,1)
 finishDestroy(rec,true)
 if(fx&&fx.available){
  // 楼体已经拆块落尽：只补几团落地扬尘（不再起明火闪光，避免塌完瞬间无端爆亮）。
  const gy=Math.max(height(a.x,a.z),a.y-.2),H=Math.max(2,rec.wy1-rec.wy0)
  fx.explode(new V(a.x,gy+.6,a.z),'blockLand',null,1)
  fx.explode(new V(a.x,gy+1.3,a.z),'blockDust',null,1)
  if(H>10)fx.explode(new V(a.x,gy+H*.26,a.z),'blockDust',null,1)
 }else blast(p,1.45)
 onDirty?.()
}
function startDestroy(rec,impactPos){
  if(rec.destroying||rec.destroyed)return
  if(rec.isChunk){startChunkFall(rec,0);return}
  state.lastDestroyAt=performance.now()
  const a=rec.a
  remember(a)
  rec.destroying=true
  removeShaking(a)
  const fastVehicle=!a.mesh&&!a.parts&&!a.prop
  if(fastVehicle){
   // Parked vehicles explode immediately into fire and disappear.
   blast(impactPos||new V(a.x,a.y+1,a.z),1.1,'vehicle',null,'veh-'+rec.id)
   finishDestroy(rec,true)
   return
  }
  const isMesh=!!a.mesh,isProp=!a.mesh&&!a.parts
  // 普通建筑（非精细切片）：分块解体塌落；校门、清源楼等已切片构件仍走精细碎块逻辑。
  if(isMesh&&rec.building&&a.kind==='Architecture'&&!a.mesh.userData.gone&&!a.mesh.userData.combatChunks){
   const blocks=buildBuildingBlocks(rec)
   if(blocks){
    const H=Math.max(2,rec.wy1-rec.wy0)
    for(const b of blocks){
     const relY=clamp((b.cy-rec.wy0)/H,0,1)
     let dImp=.45
     if(impactPos){
      const dd=Math.hypot(b.cx-impactPos.x,(b.cy-impactPos.y)*.6,b.cz-impactPos.z)
      dImp=clamp(1-dd/Math.max(6,rec.hitR*2.2),0,1)
     }
     const ox=b.cx-a.x,oz=b.cz-a.z,ol=Math.hypot(ox,oz)
     const ang=ol>1e-3?Math.atan2(ox,oz):Math.random()*Math.PI*2
     const gxb=height(b.cx,b.cz)
     const floorY=gxb>-60?gxb:a.y-2
     b.axisV=new V(Math.sin(ang),0,-Math.cos(ang)).normalize()
     b.delay=clamp((1-relY)*.20+(1-dImp)*.24+Math.random()*.06,0,.5)
     b.dur=.58+Math.random()*.15
     b.dropDist=Math.max(1.2,b.py-floorY+Math.min(2.2,b.h*.35))
     b.tiltMax=.32+Math.random()*.75
     b.drift=(.5+Math.random()*1.3)*(.6+Math.min(1,rec.hitR/12)*.6)
     b.driftX=Math.sin(ang);b.driftZ=Math.cos(ang)
     b.floorY=floorY
    }
    destruction.push({rec,t:0,duration:.95+H*.011,blockMode:true,blocks,isMesh:true,propMode:false})
    a.mesh.userData.combatAnim=false
    a.mesh.userData.gone=true
    a.mesh.visible=false
    spawnBuildingFractureFX(rec,blocks,impactPos)
    return
   }
  }
  destruction.push({
   rec,t:0,
   duration:isProp?.42:(a.parts?.92:clamp(.62+targetHeight(a)*.016,.72,1.1)),
   maxTilt:isProp?1.25:(a.parts?.78:.32),
   axisX:(Math.random()-.5)*.55,axisZ:.45+Math.random()*.4,
   sink:isProp?targetHeight(a)*.65:(a.parts?targetHeight(a)*.42+1.1:targetHeight(a)*.9+1.4),
   propMode:isProp,isMesh
  })
 }
 function hitTarget(rec,impactPos,damage,dir=null,normal=null){
  if(!rec)return false
  const a=rec.a
  if(a.dormant||a.virtual||a.gone||a.fall||rec.destroying||rec.destroyed)return false
  remember(a)
  rec.hp=Math.max(0,rec.hp-damage)
  state.lastHitAt=performance.now()
  if(rec.hp>0){
   // Non-lethal building hit: short physical shudder of the mesh (and synced zone model).
   // Contact explosion/decal/chips are emitted once per impact by projectileImpact.
   if(a.mesh&&!shaking.some(s=>s.a===a)){
    shaking.push({a,t:0,dur:rec.isChunk?.24:.34,amp:Math.min(rec.isChunk?.12:.32,(rec.isChunk?.06:.11)+.04*damage)})
   }
   return true
  }
  startDestroy(rec,impactPos)
  return true
 }
 function updateDestruction(dt){
  for(let i=destruction.length-1;i>=0;i--){
   const d=destruction[i],a=d.rec.a
   if(d.blockMode){updateBlockCollapse(d,dt);continue}
   if(d.isChunk){
    if(d.delay>0){
     d.delay-=dt
     if(d.delay>0)continue
    }
    if(!d.rec._visualFall){
     d.rec._visualFall=true
     maskChunkInMerged(d.rec)
     if(a.mesh){a.mesh.matrixAutoUpdate=true;a.mesh.visible=true;a.mesh.castShadow=false}
     flushGroupMerged(d.rec.group)
    }
    if(!d.burstDone){chunkBreakBurst(d.rec);d.burstDone=true}
    d.t+=dt
    const u=clamp(d.t/d.duration,0,1),ease=u*u
    a.drop=ease*(d.groundDrop||d.sink);a.tilt=ease*d.maxTilt;a.axisX=d.axisX;a.axisZ=d.axisZ
    if(a.mesh){
     a.mesh.userData.combatAnim=true
     animateItem(a,Math.max(.8,1-.12*ease))
    }
    if(u>=1){
     destruction.splice(i,1)
     const landX=a.mesh?a.mesh.position.x:a.x,landZ=a.mesh?a.mesh.position.z:a.z
     finishDestroy(d.rec,true)
     if(fx&&fx.available){
      const gy=height(landX,landZ),ly=(gy>-60?gy:a.y-d.groundDrop)+.3
      if(d.rec.id%2===0)fx.explode(new V(landX,ly,landZ),'crush',null,.35)
      else fx.explode(new V(landX,ly,landZ),'blockDust',null,.4)
     }
     onDirty?.()
    }
    continue
   }
   d.t+=dt
   const u=clamp(d.t/d.duration,0,1),ease=u*u
   if(d.propMode){
    // Street furniture (prefabs InstancedMesh): prefabs loop reads drop/tilt/shrink.
    a.drop=ease*d.sink;a.tilt=ease*d.maxTilt;a.shrink=Math.max(.05,1-.65*ease)
   }else{
    a.drop=ease*d.sink
    a.tilt=ease*d.maxTilt
    a.axisX=d.axisX;a.axisZ=d.axisZ
    a.shrink=1-(a.parts?.14:.22)*ease
    if(a.mesh){
     a.mesh.userData.combatAnim=true
     animateItem(a,Math.max(.0001,a.shrink))
     // Pre-collapse structural shudder on top of the base mesh transform.
     if(u<.82){
      const j=(1-u/.82)*Math.min(.32,targetHeight(a)*.018)
      a.mesh.position.x+=Math.sin(d.t*53)*j
      a.mesh.position.z+=Math.cos(d.t*61)*j
     }
    }else if(a.parts)animateItem(a,Math.max(.0001,a.shrink))
   }
   if(u>=1){
    const p=new V(a.x,a.y+Math.min(4,targetHeight(a)*.4),a.z)
    destruction.splice(i,1)
    const wasMesh=d.isMesh,wasProp=d.propMode,wasParts=!!a.parts
    finishDestroy(d.rec,true)
    if(fx&&fx.available){
     if(wasMesh)fx.explode(new V(a.x,Math.max(height(a.x,a.z),a.y)+.3,a.z),'collapse',null,clamp(d.rec.hitR/11,.5,1.1),'bld-'+d.rec.id)
     else if(wasProp)fx.explode(p,'crush',null,1)
     else if(wasParts)fx.explode(p,'crush',null,1)
    }else{
     blast(p,wasMesh?1.45:1.05)
    }
    onDirty?.()
   }
  }
  updateChunkGroups(dt)
  // Non-lethal hit shake (decaying sinusoidal offset, exact position restore when done).
  for(let i=shaking.length-1;i>=0;i--){
   const s=shaking[i],a=s.a
   if(a.gone||a.mesh===null||!a.mesh||a.drop>0){ shaking.splice(i,1); continue }
   s.t+=dt
   if(s.t>=s.dur){ a.mesh.position.set(a.x,a.y,a.z); a.mesh.userData.combatAnim=false; shaking.splice(i,1); continue }
   const k=1-s.t/s.dur,off=Math.sin(s.t*68)*s.amp*k
   a.mesh.position.set(a.x+off,a.y,a.z-off*.6)
   a.mesh.userData.combatAnim=true
  }
  // Self-heal the counter so it always reflects combat-destroyed records that
  // are still destroyed right now (handles external restarts cleanly).
  for(const rec of destroyedSet)if(!rec.a.gone)destroyedSet.delete(rec)
  state.destroyed=destroyedSet.size
 }

 function restoreOne(a,snap){
  removeShaking(a)
  a.gone=snap.gone;a.fall=snap.fall;a.tilt=snap.tilt;a.drop=snap.drop
  a.shrink=snap.shrink;a.axisX=snap.axisX;a.axisZ=snap.axisZ
  if(snap.angle!==undefined)a.angle=snap.angle
  a.combatAnim=false
  const rec=targetRecords.get(a)
  if(rec){rec.hp=rec.baseHp;rec.destroying=false;rec.destroyed=false}
  if(a.mesh){
   a.mesh.position.copy(snap.pos);a.mesh.quaternion.copy(snap.quat)
   a.mesh.scale.copy(snap.scale);a.mesh.renderOrder=snap.renderOrder
   a.mesh.userData.gone=snap.uGone;a.mesh.userData.combatAnim=false
   a.mesh.visible=snap.visible&&!snap.uGone
  }else if(a.parts){
   // tilt=0, drop=0 => transform matrix is Identity, restoring exact m.
   animateItem(a,snap.shrink)
  }
 }

 // ---- Exact mesh raycasting (AABB broad phase + true triangle intersection) ----
 const aimRc=new T.Raycaster()
 const rayDirV=new V()
 function rayAABB(ox,oy,oz,dx,dy,dz,x0,y0,z0,x1,y1,z1,maxD){
  let tmin=0,tmax=maxD
  if(Math.abs(dx)<1e-8){if(ox<x0||ox>x1)return -1}else{
   let t1=(x0-ox)/dx,t2=(x1-ox)/dx;if(t1>t2){const q=t1;t1=t2;t2=q}
   if(t1>tmin)tmin=t1;if(t2<tmax)tmax=t2;if(tmin>tmax)return -1
  }
  if(Math.abs(dy)<1e-8){if(oy<y0||oy>y1)return -1}else{
   let t1=(y0-oy)/dy,t2=(y1-oy)/dy;if(t1>t2){const q=t1;t1=t2;t2=q}
   if(t1>tmin)tmin=t1;if(t2<tmax)tmax=t2;if(tmin>tmax)return -1
  }
  if(Math.abs(dz)<1e-8){if(oz<z0||oz>z1)return -1}else{
   let t1=(z0-oz)/dz,t2=(z1-oz)/dz;if(t1>t2){const q=t1;t1=t2;t2=q}
   if(t1>tmin)tmin=t1;if(t2<tmax)tmax=t2;if(tmin>tmax)return -1
  }
  return tmin
 }
 // Exact closed-cylinder entry (side wall + top/bottom caps), returns entry t and outward normal.
 function rayCylEntry(ox,oy,oz,dx,dy,dz,cx,y0,cz,R,H,maxD){
  let bt=Infinity,bnx=0,bny=0,bnz=0
  const y1=y0+H
  const a=dx*dx+dz*dz,bx=ox-cx,bz=oz-cz
  if(a>1e-10){
   const B=2*(dx*bx+dz*bz),C=bx*bx+bz*bz-R*R,disc=B*B-4*a*C
   if(disc>=0){
    const sq=Math.sqrt(disc)
    for(const t of [(-B-sq)/(2*a),(-B+sq)/(2*a)]){
     if(t<0||t>maxD||t>=bt)continue
     const y=oy+dy*t
     if(y>=y0&&y<=y1){bt=t;bnx=(bx+dx*t)/R;bny=0;bnz=(bz+dz*t)/R}
    }
   }
  }
  if(Math.abs(dy)>1e-8){
   for(const cy of [y0,y1]){
    const t=(cy-oy)/dy
    if(t<0||t>maxD||t>=bt)continue
    const px=bx+dx*t,pz=bz+dz*t
    if(px*px+pz*pz<=R*R){bt=t;bnx=0;bny=cy===y0?-1:1;bnz=0}
   }
  }
  return bt<Infinity?{t:bt,nx:bnx,ny:bny,nz:bnz}:null
 }

 function targetPoolRecordActive(rec){
  const a=rec.a
  return !(rec._removedFromList||a.gone||a.fall||a.dormant||a.virtual||rec.destroying||rec.destroyed)
 }

 // Cast ray from origin along normalized dir; returns first exact contact
 // { rec, point, normal, t } or null. For meshes uses real triangle Raycaster so
 // shells hit the actual wall/roof face (including sloped roofs & open arches).
 const GRID_CS=20, GRID_PAD=3.0
 let rayGrid=null, rayGridDirty=true, rayQueryStamp=0, nearQueryStamp=0
 const gKey=(ix,iz)=>(ix+32768)*65536+(iz+32768)
 function ensureRayGrid(){
  if(rayGrid&&!rayGridDirty)return
  const m=new Map()
  for(const rec of targetList){
   if(rec._removedFromList)continue
   const a=rec.a
   let bx0,bx1,bz0,bz1
   if(a.mesh&&!a.prop&&!a.parts&&rec.wx0!==undefined){bx0=rec.wx0;bx1=rec.wx1;bz0=rec.wz0;bz1=rec.wz1}
   else{bx0=a.x-rec.hitR;bx1=a.x+rec.hitR;bz0=a.z-rec.hitR;bz1=a.z+rec.hitR}
   bx0-=GRID_PAD;bx1+=GRID_PAD;bz0-=GRID_PAD;bz1+=GRID_PAD
   const ix0=Math.floor(bx0/GRID_CS),ix1=Math.floor(bx1/GRID_CS)
   const iz0=Math.floor(bz0/GRID_CS),iz1=Math.floor(bz1/GRID_CS)
   for(let ix=ix0;ix<=ix1;ix++)for(let iz=iz0;iz<=iz1;iz++){
    const k=gKey(ix,iz)
    let arr=m.get(k)
    if(!arr){arr=[];m.set(k,arr)}
    arr.push(rec)
   }
  }
  rayGrid=m;rayGridDirty=false
 }
 // Walk only XZ grid cells crossed by the ray (2D DDA) instead of scanning 10k+ records.
 function forEachRayCandidate(origin,dx,dz,maxDist,visit){
  ensureRayGrid()
  const cs=GRID_CS,ox=origin.x,oz=origin.z
  let ix=Math.floor(ox/cs),iz=Math.floor(oz/cs)
  const stepX=dx>=0?1:-1,stepZ=dz>=0?1:-1
  const tStepX=Math.abs(dx)<1e-9?Infinity:cs/Math.abs(dx)
  const tStepZ=Math.abs(dz)<1e-9?Infinity:cs/Math.abs(dz)
  let tMaxX=Math.abs(dx)<1e-9?Infinity:((ix+(dx>=0?1:0))*cs-ox)/dx
  let tMaxZ=Math.abs(dz)<1e-9?Infinity:((iz+(dz>=0?1:0))*cs-oz)/dz
  const stamp=++rayQueryStamp
  const maxSteps=Math.ceil(maxDist*Math.hypot(dx,dz)/cs)+16
  let t=0,steps=0
  while(t<=maxDist&&steps++<maxSteps){
   const arr=rayGrid.get(gKey(ix,iz))
   if(arr){
    for(let i=0;i<arr.length;i++){
     const rec=arr[i]
     if(rec._rayQ===stamp)continue
     rec._rayQ=stamp
     visit(rec)
    }
   }
   if(tMaxX<tMaxZ){ix+=stepX;t=tMaxX;tMaxX+=tStepX}
   else{iz+=stepZ;t=tMaxZ;tMaxZ+=tStepZ}
  }
 }
 function raycastTargets(origin,dir,maxDist,pool=targetList){
  let dx=dir.x,dy=dir.y,dz=dir.z
  const len=Math.hypot(dx,dy,dz)||1;dx/=len;dy/=len;dz/=len
  rayDirV.set(dx,dy,dz)
  let best=null,bestT=maxDist
  const checkRec=rec=>{
   if(!targetPoolRecordActive(rec))return
   const a=rec.a
   let bx0,bx1,by0,by1,bz0,bz1
   if(a.mesh&&!a.prop&&!a.parts){
    if(a.mesh.userData.combatAnim){refreshRecBox(rec)}else if(rec.wx0===undefined)refreshRecBox(rec)
    bx0=rec.wx0;bx1=rec.wx1;by0=rec.wy0;by1=rec.wy1;bz0=rec.wz0;bz1=rec.wz1
   }else{
    bx0=a.x-rec.hitR;bx1=a.x+rec.hitR;by0=a.y;by1=a.y+rec.hitH;bz0=a.z-rec.hitR;bz1=a.z+rec.hitR
   }
   if(rec.isChunk){
    // Sliced chunks are rectangular architectural cells: direct slab AABB entry
    // is accurate to the wall face and avoids per-triangle Raycaster on ~1800 meshes.
    const tc=rayAABB(origin.x,origin.y,origin.z,dx,dy,dz,bx0,by0,bz0,bx1,by1,bz1,bestT)
    if(tc<0||tc>=bestT)return
    bestT=tc
    const px=origin.x+dx*tc,py=origin.y+dy*tc,pz=origin.z+dz*tc
    let nrm=new V(0,0,0)
    if(Math.abs(px-bx0)<.025)nrm.set(-1,0,0)
    else if(Math.abs(px-bx1)<.025)nrm.set(1,0,0)
    else if(Math.abs(py-by0)<.025)nrm.set(0,-1,0)
    else if(Math.abs(py-by1)<.025)nrm.set(0,1,0)
    else if(Math.abs(pz-bz0)<.025)nrm.set(0,0,-1)
    else nrm.set(0,0,1)
    if(nrm.dot(rayDirV)>0)nrm.negate()
    best={rec,point:new V(px,py,pz),normal:nrm,t:tc,hitType:'chunkBox'}
    return
   }
   const ta=rayAABB(origin.x,origin.y,origin.z,dx,dy,dz,bx0,by0,bz0,bx1,by1,bz1,bestT)
   if(ta<0||ta>=bestT)return
   const meshObj=(a.mesh&&!a.prop&&!a.parts)?a.mesh:null
   if(meshObj&&meshObj.geometry&&meshObj.geometry.attributes&&meshObj.geometry.attributes.position){
    const g=meshObj.geometry
    if(!g.boundingSphere)g.computeBoundingSphere()
    meshObj.updateMatrixWorld()
    const startDist=Math.max(0,ta-.8)
    aimRc.set(new V(origin.x+dx*startDist,origin.y+dy*startDist,origin.z+dz*startDist),rayDirV)
    aimRc.near=0;aimRc.far=Math.min(bestT-startDist+1.2,maxDist-startDist)
    const hits=aimRc.intersectObject(meshObj,false)
    if(hits&&hits.length){
     const h=hits[0]
     const dist=h.distance+startDist
     if(dist<=bestT+.01){
      bestT=dist
      let nrm
      if(h.face&&h.face.normal)nrm=h.face.normal.clone().transformDirection(meshObj.matrixWorld).normalize()
      else nrm=new V(-dx,-dy,-dz)
      if(nrm.dot(rayDirV)>0)nrm.negate()
      best={rec,point:h.point.clone(),normal:nrm,t:dist,hitType:'mesh'}
     }
    }
    return
   }
   const c=rayCylEntry(origin.x,origin.y,origin.z,dx,dy,dz,a.x,by0,a.z,rec.hitR,by1-by0,bestT)
   if(c&&c.t<bestT){
    bestT=c.t
    const pt=new V(origin.x+dx*c.t,origin.y+dy*c.t,origin.z+dz*c.t)
    let nrm=new V(c.nx,c.ny,c.nz)
    if(nrm.lengthSq()<1e-6)nrm.set(-dx,-dy,-dz)
    nrm.normalize()
    if(nrm.dot(rayDirV)>0)nrm.negate()
    best={rec,point:pt,normal:nrm,t:c.t,hitType:'cylinder'}
   }
  }
  if(pool===targetList)forEachRayCandidate(origin,dx,dz,maxDist,checkRec)
  else for(const rec of pool)checkRec(rec)
  return best
 }

 function segmentTarget(from,to,extraRadius=0,pool=targetList){
  const dx=to.x-from.x,dy=to.y-from.y,dz=to.z-from.z
  const d=Math.hypot(dx,dy,dz)
  if(d<1e-5)return null
  const dir=new V(dx/d,dy/d,dz/d)
  const hit=raycastTargets(from,dir,d+.05,pool)
  return hit?{rec:hit.rec,t:clamp(hit.t/d,0,1),point:hit.point,normal:hit.normal}:null
 }

 function lockTarget(origin,heading,coneRad,maxDist){
  const sinH=Math.sin(heading),cosH=Math.cos(heading),minDot=Math.cos(coneRad)
  let best=null,bestScore=Infinity
  for(const rec of targetList){
   if(!targetPoolRecordActive(rec))continue
   const a=rec.a
   const dx=a.x-origin.x,dz=a.z-origin.z,dist=Math.hypot(dx,dz)
   if(dist>maxDist||dist<4)continue
   const dot=(dx*sinH-dz*cosH)/dist
   if(dot<minDot)continue
   const ang=Math.acos(clamp(dot,-1,1))
   const score=ang*120+dist*.015
   if(score<bestScore){best=rec;bestScore=score}
  }
  return best
 }

 // Cone around an arbitrary 3D ray direction (used by plane crosshair/launch cone assist).
 function lockTargetAlong(origin,dir,coneRad,maxDist){
  let best=null,bestScore=Infinity
  const dx0=dir.x,dy0=dir.y,dz0=dir.z
  for(const rec of targetList){
   if(!targetPoolRecordActive(rec))continue
   const a=rec.a
   // Measure angle to the closest point on target's vertical span, not center below ground.
   const vx=a.x-origin.x,vz=a.z-origin.z
   const h2=vx*vx+vz*vz
   let t=h2>1e-6?(vx*dx0+vz*dz0)/(dx0*dx0+dz0*dz0||1e-6):maxDist
   t=clamp(t,0,maxDist)
   const py=clamp(origin.y+dy0*t,a.y+.4,a.y+rec.hitH)
   const wx=origin.x+dx0*t,wy=py,wz=origin.z+dz0*t
   const tx=a.x-wx,ty=py-wy,tz=a.z-wz
   const full=new V(a.x-(origin.x+dx0*t),clamp(a.y+rec.hitH*.45,a.y+.5,a.y+rec.hitH)-origin.y-dy0*t,a.z-(origin.z+dz0*t))
   // Angle between ray direction and vector from origin to target's vertical segment.
   let minAng=Math.PI
   for(const frac of [0,.5,1]){
    const cx=a.x-origin.x,cy=(a.y+rec.hitH*frac)-origin.y,cz=a.z-origin.z
    const cl=Math.hypot(cx,cy,cz)||1
    const dot=(cx*dx0+cy*dy0+cz*dz0)/cl
    const ang=Math.acos(clamp(dot,-1,1))
    if(ang<minAng)minAng=ang
   }
   const cd=Math.hypot(vx,vz)
   if(cd>maxDist)continue
   if(minAng>coneRad)continue
   const score=minAng*100+cd*.018
   if(score<bestScore){best=rec;bestScore=score}
  }
  return best
 }

 function launchBasis(pitchAngle){
  const q=new T.Quaternion().setFromEuler(new T.Euler(pitchAngle,-state.heading,0,'YXZ'))
  return {
   q,
   dir:new V(0,0,-1).applyQuaternion(q).normalize(),
   muzzle:state.vehicle.userData.muzzle.clone().applyQuaternion(q).add(state.vehicle.position)
  }
 }

 const SHELL_DAMAGE=3, SHELL_SPLASH=9, SHELL_SPLASH_DAMAGE=1
 const MISSILE_DAMAGE=5, MISSILE_SPLASH=14, MISSILE_SPLASH_DAMAGE=2
 const SHELL_SPEED=108, SHELL_GRAVITY=-4.2
 const TANK_CD=.34, PLANE_CD=.4
 const TANK_LOCK_CONE=.085 // ~4.9 deg soft-lock keeps shells within forward cone (dot>0.99)

 // Plane crosshair aim: center screen ray picks the point under crosshair, then re-traces along
 // the actual muzzle->target launch line so camera-to-muzzle parallax never hits an unaimed tree/wall.
 function computePlaneAim(){
  if(state.active&&state.type==='plane'&&syncCameraPose){try{syncCameraPose(true)}catch(e){}}
  const muzzle0=launchBasis(0).muzzle.clone()
  if(!camera){
   const b=launchBasis(clamp(state.pitch,-.22,.22))
   return {point:b.muzzle.clone().addScaledVector(b.dir,135),rec:null,normal:new V(0,1,0),origin:b.muzzle.clone(),dir:b.dir,dist:135,camDist:135}
  }
  camera.updateMatrixWorld()
  const origin=camera.position.clone()
  const dir=camera.getWorldDirection(new V()).normalize()
  const traceGround=(o,d,maxT)=>{
   let prevT=0
   for(let t=1;t<=maxT+1;t+=1){
    const tt=Math.min(t,maxT)
    const x=o.x+d.x*tt,y=o.y+d.y*tt,z=o.z+d.z*tt
    const wl=waterLevelAt?waterLevelAt(x,z):null,gy=height(x,z)
    if((wl!==null&&y<=wl+.06)||(gy>-60&&y<=gy+.12)){
     let lo=prevT,hi=tt
     for(let k=0;k<10;k++){
      const m=(lo+hi)*.5,mx=o.x+d.x*m,my=o.y+d.y*m,mz=o.z+d.z*m
      const mwl=waterLevelAt?waterLevelAt(mx,mz):null,mgy=height(mx,mz)
      if((mwl!==null&&my<=mwl+.06)||(mgy>-60&&my<=mgy+.12))hi=m;else lo=m
     }
     return {point:new V(o.x+d.x*hi,o.y+d.y*hi,o.z+d.z*hi),t:hi}
    }
    if(t>=maxT)break
    prevT=t
   }
   return null
  }
  const camRayHit=raycastTargets(origin,dir,450)
  const camGround=traceGround(origin,dir,450)
  let desired,desiredRec=null,desiredNormal=new V(0,1,0)
  if(camRayHit&&(!camGround||camRayHit.t<=camGround.t)){
   desired=camRayHit.point.clone();desiredRec=camRayHit.rec;desiredNormal=camRayHit.normal||desiredNormal
  }else if(camGround){
   desired=camGround.point
  }else{
   desired=origin.clone().addScaledVector(dir,450)
  }
  const toD=desired.clone().sub(muzzle0),L=toD.length()
  if(L>1){
   const dirM=toD.clone().divideScalar(L)
   const hM=raycastTargets(muzzle0,dirM,L+.6)
   const gM=traceGround(muzzle0,dirM,L+.6)
   if(hM&&hM.t<=L+.45&&(!gM||hM.t<=gM.t)){
    return {point:hM.point.clone(),rec:hM.rec,normal:hM.normal||desiredNormal,origin,dir,dist:muzzle0.distanceTo(hM.point),camDist:origin.distanceTo(hM.point)}
   }
   if(gM&&gM.t<=L+.3){
    return {point:gM.point,rec:null,normal:new V(0,1,0),origin,dir,dist:muzzle0.distanceTo(gM.point),camDist:origin.distanceTo(gM.point)}
   }
  }
  return {point:desired,rec:desiredRec,normal:desiredNormal,origin,dir,dist:muzzle0.distanceTo(desired),camDist:origin.distanceTo(desired)}
 }

 // Tank barrel direction: soft-lock within narrow forward cone (or flat ahead).
 function computeTankFireDir(muzzle){
  const lock=lockTarget(muzzle,state.heading,TANK_LOCK_CONE,235)
  if(lock){
   const a=lock.a
   const ty=lock.isChunk?(a.by0+(a.by1-a.by0)*.5):(a.y+lock.hitH*.38)
   const center=new V(a.x,ty,a.z)
   const toC=center.clone().sub(muzzle)
   const cd=toC.length()||1
   const h=raycastTargets(muzzle,toC.clone().normalize(),cd+25,[lock])
   const aimPt=h?h.point:center
   const dist=aimPt.distanceTo(muzzle)
   const tFlight=dist/SHELL_SPEED
   const dropComp=-.5*SHELL_GRAVITY*tFlight*tFlight
   return {dir:aimPt.clone().add(new V(0,dropComp,0)).sub(muzzle).normalize(),lock}
  }
  return {dir:launchBasis(-.012).dir,lock:null}
 }

 function currentLock(){
  const now=performance.now()
  const basis=launchBasis(clamp(state.pitch,-.22,.22))
  if(state.type==='plane'){
   const origin=basis.muzzle
   const alive=state.lockRec&&!state.lockRec.a.gone&&!state.lockRec.destroying&&!state.lockRec.destroyed
   if(now-state.lockAt<110&&alive){
    const d=Math.hypot(state.lockRec.a.x-origin.x,state.lockRec.a.z-origin.z)
    if(d<225)return state.lockRec
   }
   state.lockAt=now
      // Lock indicator follows crosshair ray first (cone fallback along camera center ray and nose heading).
   if(camera){
    camera.updateMatrixWorld()
    const cd=camera.getWorldDirection(new V()).normalize()
    const rayH=raycastTargets(camera.position,cd,225)
    state.lockRec=(rayH&&rayH.rec)||lockTargetAlong(camera.position,cd,.34,240)||lockTarget(origin,state.heading,.24,240)
   }else{
    state.lockRec=lockTarget(origin,state.heading,.16,225)
   }
   return state.lockRec
  }
  const muzzle=launchBasis(-.012).muzzle
  state.lockRec=lockTarget(muzzle,state.heading,TANK_LOCK_CONE,235)
  return state.lockRec
 }

 // ================= Fine-structure destruction (Gate 74 & Qingyuan 31) =================
 const CS=api.combatStructure||null
 const slicedParts=[],slicedBaseSet=new Set()
 let chunkIdSeq=1000000,groupSeq=0
 const fineLoadingSet=new Set(),fineFailedZones=new Set()
 const fineStartAt=performance.now()
 let fineForceFallback=false

 const SLICE_PROFILES={
 74:{label:'西校门',csX:3.3,csY:2.5,csZ:3.3,minTris:26,maxSpan:1.85},
 31:{label:'清源楼',csX:5.0,csY:3.1,csZ:5.0,minTris:44,maxSpan:1.7}
}

 function isTargetFineZone(z){
  if(!z||!z.base)return false
  if(z.id===74||z.id===31)return true
  if(SLICE_PROFILES[z.id])return true
  return false
 }

 function makeChunkMaterial(baseMat,isSampleLike){
  // Reuse exact campus material (mat vertexColors / sampleMat with finish attribute).
  if(baseMat)return baseMat
  return matFallback()
 }
 function matFallback(){
  for(const it of items)if(it.mesh&&it.mesh.material&&!it.mesh.material.isMeshBasicMaterial)return it.mesh.material
  return new T.MeshLambertMaterial({color:0xcfc6b8})
 }

 function buildGroupFromGeometry(zone,baseA,detailGeo,material,label,prof,usingSample){
  const baseMesh=baseA.mesh
  if(!CS||!baseMesh||!detailGeo||!detailGeo.index||!detailGeo.attributes.position)return false
  if(slicedBaseSet.has(baseA))return false
  const triCount=detailGeo.index.count/3
  if(triCount<800)return false
  const origin=[baseMesh.position.x,baseMesh.position.y,baseMesh.position.z]
  let partsData
  try{
   partsData=CS.slicePartGeometry({
    position:detailGeo.attributes.position.array,
    color:detailGeo.attributes.color?detailGeo.attributes.color.array:null,
    colorNormalized:true,
    uv:detailGeo.attributes.uv?detailGeo.attributes.uv.array:null,
    finish:detailGeo.attributes.finish?detailGeo.attributes.finish.array:null,
    index:detailGeo.index.array,
        origin,groundY:origin[1],csX:prof.csX,csY:prof.csY,csZ:prof.csZ,minTris:prof.minTris,maxSpan:prof.maxSpan||1.85
   })
  }catch(e){console.warn('建筑切块失败',label,e);return false}
  if(!partsData||partsData.length<6)return false

  const baseRec=targetRecords.get(baseA)
  const baseGeoIdx=baseMesh.geometry.index?baseMesh.geometry.index.array:null
  if(!baseGeoIdx)return false
  const origIndexCopy=new baseGeoIdx.constructor(baseGeoIdx)
  const origPosCopy=new Float32Array(baseMesh.geometry.attributes.position.array)
  // Physics uses its own geometry so collision rebuilds (broken chunks) never
  // touch the renderable base mesh's color/uv/normal/pane attributes.
  const physGeo=new T.BufferGeometry()
  physGeo.setAttribute('position',new T.BufferAttribute(new Float32Array(origPosCopy),3))
  physGeo.setIndex(new T.BufferAttribute(new origIndexCopy.constructor(origIndexCopy),1))
  physGeo.computeBoundingBox()
  baseMesh.userData.physicsGeometry=physGeo
  const group={
   id:'fg-'+(++groupSeq),label,zoneId:zone.id||0,zone,baseA,baseMesh,material,physGeo,
   chunks:[],boxes:[],graph:null,groundY:Infinity,pendingFalls:0,
   physicsDirty:false,supportDirty:false,externalHidden:false,allGone:false,
   origIndexCopy,origPosCopy,btX:null,btZ:null,btY:null,triCellKey:null,centerX:baseA.x,centerZ:baseA.z,
   usingSample:!!usingSample,physicsHoleTris:0,removedTris:0
  }
  const matUse=material||baseMesh.material||matFallback()
  const groupChunks=[],createdMeshes=[]
  try{
   for(const cd of partsData){
    const n=cd.pos.length/3
    const cg=new T.BufferGeometry()
    cg.setAttribute('position',new T.BufferAttribute(cd.pos,3))
    if(cd.col)cg.setAttribute('color',new T.BufferAttribute(cd.col,3,true))
    if(cd.uv)cg.setAttribute('uv',new T.BufferAttribute(cd.uv,2))
    if(cd.finish)cg.setAttribute('finish',new T.BufferAttribute(cd.finish,2))
    cg.setAttribute('siteYOff',new T.BufferAttribute(new Float32Array(n).fill(cd.pivot[1]-origin[1]),1))
    const idxArr=n>65535?new Uint32Array(cd.idx):new Uint16Array(cd.idx)
    cg.setIndex(new T.BufferAttribute(idxArr,1))
    cg.computeVertexNormals();cg.computeBoundingBox();cg.computeBoundingSphere()
    const pivot=cd.pivot
    const chunkMesh=new T.Mesh(cg,matUse)
    chunkMesh.position.set(pivot[0],pivot[1],pivot[2])
    chunkMesh.matrixAutoUpdate=false;chunkMesh.updateMatrix()
    chunkMesh.castShadow=false;chunkMesh.receiveShadow=true
    chunkMesh.userData.combatChunk=true
    createdMeshes.push(chunkMesh)
    const ca={
     kind:'BuildingChunk',isChunk:true,
     mesh:chunkMesh,x:pivot[0],y:pivot[1],z:pivot[2],
     by0:cd.box[1],by1:cd.box[4],
     bx0:cd.box[0],byMin:cd.box[1],bz0:cd.box[2],bx1:cd.box[3],byMax:cd.box[4],bz1:cd.box[5],
     r:Math.hypot(cd.box[3]-cd.box[0],cd.box[5]-cd.box[2])*.5,
     h:cd.box[4]-cd.box[1],
     section:0,
     sliceGroup:group,groupId:group.id,
     role:'wall',gone:false,fall:false,tilt:0,drop:0,shrink:1
    }
    const hp=2
    const rec={
     id:chunkIdSeq++,a:ca,baseHp:hp,hp,destroying:false,destroyed:false,
     building:true,kind:'BuildingChunk',prop:false,
     isChunk:true,group,hitR:ca.r,hitH:ca.h,role:'wall',
     origCol:cg.attributes.color?new Uint8Array(cg.attributes.color.array):null
    }
    chunkMesh.userData.chunkRecId=rec.id
    refreshRecBox(rec)
    groupChunks.push(rec)
    for(const b of [cd.box])group.boxes.push(b)
   }
  }catch(e){
   for(const m of createdMeshes){m.geometry.dispose()}
   console.warn('子块网格构建失败，已回滚',label,e)
   return false
  }
  for(const m of createdMeshes)scene.add(m)
  for(const rec of groupChunks){
   group.chunks.push(rec)
   targetList.push(rec);targetRecords.set(rec.a,rec);targetById.set(rec.id,rec)
   buildingTargets++
  }

  // Remove original monolithic base record from combat targets (its pieces replace it).
  if(baseRec){
   const ti=targetList.indexOf(baseRec)
   if(ti>=0)targetList.splice(ti,1)
   baseRec._removedFromList=true
   targetById.delete(baseRec.id)
   targetRecords.delete(baseA)
   if(baseRec.building)buildingTargets--
  }
  baseA.mesh.userData.combatChunks=true
  baseA.mesh.visible=false
  slicedBaseSet.add(baseA)
  rayGridDirty=true
  buildMergedChunkMesh(group,partsData)
  hideOverlappingCoarseExtras(group)

  // Compute ground reference and support graph.
  for(const b of group.boxes)group.groundY=Math.min(group.groundY,b[1])
  group.graph=CS.buildSupportGraph(group.boxes,group.groundY)
  const partH=Math.max(1,Math.max(...group.boxes.map(b=>b[4]))-group.groundY)
  group.chunks.forEach((rec,i)=>{
   const b=group.boxes[i]
   rec.a.by0=b[1];rec.a.by1=b[4]
   rec.a.groundAnchor=!!group.graph.anchor[i]
   const hRel=(b[1]-group.groundY)/partH
   let role='wall'
   if(rec.a.groundAnchor&&b[1]<group.groundY+2.2)role='pillar'
   else if(hRel>.55)role='lintel'
   else if(rec.a.groundAnchor)role='base'
   rec.role=role;rec.a.role=role
   // Pillars/columns slightly sturdier to chip shots but still broken by 1 shell (dmg 3 > 2) or splash.
   rec.baseHp=2;rec.hp=2
  })

  // Precompute base triangle centroids in world space for fast collision hole cutting.
  const bpos=baseMesh.geometry.attributes.position.array
  const triCountB=origIndexCopy.length/3
  group.btX=new Float32Array(triCountB);group.btY=new Float32Array(triCountB);group.btZ=new Float32Array(triCountB)
  for(let t=0;t<triCountB;t++){
   const a0=origIndexCopy[t*3]*3,a1=origIndexCopy[t*3+1]*3,a2=origIndexCopy[t*3+2]*3
   group.btX[t]=(bpos[a0]+bpos[a1]+bpos[a2])/3+origin[0]
   group.btY[t]=(bpos[a0+1]+bpos[a1+1]+bpos[a2+1])/3+origin[1]
   group.btZ[t]=(bpos[a0+2]+bpos[a1+2]+bpos[a2+2])/3+origin[2]
  }
  group.centerX=(group.boxes.reduce((s,b)=>s+b[0]+b[3],0)/(group.boxes.length*2))
  group.centerZ=(group.boxes.reduce((s,b)=>s+b[2]+b[5],0)/(group.boxes.length*2))
  slicedParts.push(group)
  syncGroupMeshVisibility(group)
  return true
 }

 let cachedRenderer=null
 function markShadowDirty(){
  try{
   if(!cachedRenderer&&api.combatDebug)cachedRenderer=api.combatDebug().renderer
   if(cachedRenderer&&cachedRenderer.shadowMap)cachedRenderer.shadowMap.needsUpdate=true
  }catch(e){}
 }
 function flushGroupMerged(group){
  if(group.mergedDirty&&group.mergedMesh){
   group.mergedMesh.geometry.index.needsUpdate=true
   group.mergedDirty=false
   markShadowDirty()
  }
 }
 function maskChunkInMerged(rec){
  const group=rec&&rec.group
  if(!group||!group.mergedIndex||rec.mIdxStart===undefined||rec._mergedMasked)return
  group.mergedIndex.fill(0,rec.mIdxStart,rec.mIdxStart+rec.mIdxCount)
  rec._mergedMasked=true
  group.mergedDirty=true
 }
 function buildMergedChunkMesh(group,partsData){
  let vTot=0,iTot=0
  for(const cd of partsData){vTot+=cd.pos.length/3;iTot+=cd.idx.length}
  const pos=new Float32Array(vTot*3),col=new Uint8Array(vTot*3),uv=new Float32Array(vTot*2)
  const fin=new Float32Array(vTot*2),syo=new Float32Array(vTot),idx=new Uint32Array(iTot)
  const refY=group.baseMesh.position.y
  let vo=0,io=0
  for(let k=0;k<group.chunks.length;k++){
   const rec=group.chunks[k],cd=partsData[k]
   if(!cd)continue
   const n=cd.pos.length/3,mp=rec.a.mesh.position,sy=cd.pivot[1]-refY
   for(let v=0;v<n;v++){
    pos[(vo+v)*3]=cd.pos[v*3]+mp.x
    pos[(vo+v)*3+1]=cd.pos[v*3+1]+mp.y
    pos[(vo+v)*3+2]=cd.pos[v*3+2]+mp.z
    if(cd.col){col[(vo+v)*3]=cd.col[v*3];col[(vo+v)*3+1]=cd.col[v*3+1];col[(vo+v)*3+2]=cd.col[v*3+2]}
    else{col[(vo+v)*3]=col[(vo+v)*3+1]=col[(vo+v)*3+2]=255}
    if(cd.uv){uv[(vo+v)*2]=cd.uv[v*2];uv[(vo+v)*2+1]=cd.uv[v*2+1]}
    if(cd.finish){fin[(vo+v)*2]=cd.finish[v*2];fin[(vo+v)*2+1]=cd.finish[v*2+1]}
    syo[vo+v]=sy
   }
   for(let j=0;j<cd.idx.length;j++)idx[io+j]=cd.idx[j]+vo
   rec.mIdxStart=io;rec.mIdxCount=cd.idx.length;rec.mVStart=vo;rec.mVCount=n
   vo+=n;io+=cd.idx.length
  }
  const mg=new T.BufferGeometry()
  mg.setAttribute('position',new T.BufferAttribute(pos,3))
  mg.setAttribute('color',new T.BufferAttribute(col,3,true))
  mg.setAttribute('uv',new T.BufferAttribute(uv,2))
  mg.setAttribute('finish',new T.BufferAttribute(fin,2))
  mg.setAttribute('siteYOff',new T.BufferAttribute(syo,1))
  mg.setIndex(new T.BufferAttribute(idx,1))
  if(group.material&&!group.material.flatShading)mg.computeVertexNormals()
  mg.computeBoundingBox();mg.computeBoundingSphere()
  const mm=new T.Mesh(mg,group.material||matFallback())
  mm.position.set(0,0,0);mm.matrixAutoUpdate=false;mm.updateMatrix()
  mm.castShadow=true;mm.receiveShadow=true
  mm.userData.mergedStatic=true;mm.userData.groupId=group.id
  group.mergedMesh=mm;group.mergedIndex=idx;group.mergedOrigIdx=new Uint32Array(idx);group.mergedDirty=false
  scene.add(mm)
 }
 // Hide untagged coarse 'extras' building pieces inside this sliced building's footprint
 // that are not in z.base (e.g. gate's extra red arch), which otherwise draw a second
 // overlapping shell under the sliced sample mesh.
 function hideOverlappingCoarseExtras(group){
  let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity
  for(const b of group.boxes){
   if(b[0]<x0)x0=b[0];if(b[1]<y0)y0=b[1];if(b[2]<z0)z0=b[2]
   if(b[3]>x1)x1=b[3];if(b[4]>y1)y1=b[4];if(b[5]>z1)z1=b[5]
  }
  const cands=[];scene.traverse(o=>{if(o.isMesh)cands.push(o)})
  const spanX=x1-x0,spanZ=z1-z0
  let changed=false
  for(const o of cands){
   if(o===group.baseMesh||o.userData.combatChunk||o.userData.mergedStatic||o.userData.combatChunks)continue
   if(o.userData.lod!==undefined||o.renderOrder<0)continue
   if(!o.geometry||!o.geometry.attributes||!o.geometry.attributes.position)continue
   if(o.geometry.attributes.finish)continue
   if(o.material===group.material)continue
   const a=itemByMesh.get(o)
   if(a&&a.kind!=='Architecture')continue
   o.updateMatrixWorld()
   if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
   const wb=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)
   if(wb.isEmpty())continue
   const wx=wb.max.x-wb.min.x,wz=wb.max.z-wb.min.z
   if(wx>Math.max(80,spanX*2.2)||wz>Math.max(80,spanZ*2.2))continue
   const cx=(wb.min.x+wb.max.x)/2,cz=(wb.min.z+wb.max.z)/2
   if(cx<=x0+.5||cx>=x1-.5||cz<=z0+.5||cz>=z1-.5)continue
   if(wb.max.y<=y0+3.2||wb.min.y>=y1-.5||wb.min.y<y0-4)continue
   o.userData.combatChunks=true;o.visible=false
   if(a){
    const rec=targetRecords.get(a)
    if(rec){
     rec._removedFromList=true
     const ix=targetList.indexOf(rec)
     if(ix>=0){targetList.splice(ix,1);if(rec.building)buildingTargets--}
    }
   }
   changed=true
  }
  if(changed)rayGridDirty=true
 }
 function syncGroupMeshVisibility(group){
  const baseHidden=!!(group.baseA.gone||group.baseA.fall)
  group.externalHidden=baseHidden
  if(group.mergedMesh)group.mergedMesh.visible=!baseHidden
  for(const rec of group.chunks){
   const a=rec.a
   const vis=!baseHidden&&!a.gone&&!rec.destroyed&&!!rec._visualFall
   if(a.mesh){a.mesh.visible=vis;a.mesh.castShadow=false}
  }
  flushGroupMerged(group)
 }

 // Rebuild baseMesh.geometry index removing triangles belonging to destroyed chunks,
 // which directly opens physical holes (physics.js hitsMesh reads geometry.index).
 function rebuildGroupPhysics(group){
  const g=group.physGeo||group.baseMesh.geometry,origIdx=group.origIndexCopy
  if(!origIdx)return
  // Alive & not currently tumbling chunks form the exact collision solid (world AABB boxes
  // converted to baseMesh local space, 12 triangles per box). Removing all dead blocks from
  // the geometry makes holes match broken chunks precisely even when coarse proxies have few tris.
  const alive=[]
  for(let i=0;i<group.chunks.length;i++){
   const r=group.chunks[i]
   if(!r.destroyed&&!r.a.gone&&!r.destroying)alive.push(group.boxes[i])
  }
  const applyGeom=(posArr,idxArr)=>{
   g.setAttribute('position',new T.BufferAttribute(posArr,3))
   g.setIndex(new T.BufferAttribute(idxArr,1))
   g.computeBoundingBox()
   api.invalidatePhysicsGeometry?.(g)
  }
  if(alive.length===group.chunks.length){
   applyGeom(new Float32Array(group.origPosCopy),new origIdx.constructor(origIdx))
   group.removedTris=0;group.physicsHoleTris=0;group.allGone=false
   return
  }
  const mp=group.baseMesh.position,ox=mp.x,oy=mp.y,oz=mp.z
  const n=alive.length
  const pos=new Float32Array(n*8*3)
  const IdxType=n*8>65535?Uint32Array:(group.origIndexCopy.constructor===Uint32Array?Uint32Array:Uint16Array)
  const idx=new IdxType(n*36)
  // Also compute legacy removedTris count (original tris inside dead boxes) for reporting.
  let removed=0
  const dead=[]
  for(let i=0;i<group.chunks.length;i++){
   const r=group.chunks[i]
   if(r.destroyed||r.a.gone||r.destroying)dead.push(group.boxes[i])
  }
  if(dead.length&&group.btX){
   if(!group.btGrid){
    const gmap=new Map(),nT=group.btX.length
    for(let t=0;t<nT;t++){
     const ix0=Math.floor((group.btX[t]-1.5)/8),ix1=Math.floor((group.btX[t]+1.5)/8)
     const iz0=Math.floor((group.btZ[t]-1.5)/8),iz1=Math.floor((group.btZ[t]+1.5)/8)
     for(let ix=ix0;ix<=ix1;ix++)for(let iz=iz0;iz<=iz1;iz++){
      const k=(ix+4096)*16384+(iz+4096)
      let arr=gmap.get(k);if(!arr){arr=[];gmap.set(k,arr)}
      arr.push(t)
     }
    }
    group.btGrid=gmap;group.btMarks=new Int32Array(nT);group.btStamp=0
   }
   group.btStamp++;const stamp=group.btStamp,marks=group.btMarks,bx=group.btX,by=group.btY,bz=group.btZ
   for(let k=0;k<dead.length;k++){
    const b=dead[k]
    const ix0=Math.floor((b[0]-.5)/8),ix1=Math.floor((b[3]+.5)/8)
    const iz0=Math.floor((b[2]-.5)/8),iz1=Math.floor((b[5]+.5)/8)
    for(let ix=ix0;ix<=ix1;ix++)for(let iz=iz0;iz<=iz1;iz++){
     const arr=group.btGrid.get((ix+4096)*16384+(iz+4096))
     if(!arr)continue
     for(let q=0;q<arr.length;q++){
      const t=arr[q]
      if(marks[t]===stamp)continue
      marks[t]=stamp
      const cx=bx[t],cy=by[t],cz=bz[t]
      if(cx>=b[0]-.15&&cx<=b[3]+.15&&cz>=b[2]-.15&&cz<=b[5]+.15&&cy>=b[1]-.4&&cy<=b[4]+.4)removed++
     }
    }
   }
  }
  for(let i=0;i<n;i++){
   const b=alive[i],v=i*8*3
   const x0=b[0]-ox,x1=b[3]-ox,y0=b[1]-oy,y1=b[4]-oy,z0=b[2]-oz,z1=b[5]-oz
   // 8 corners
   const corners=[x0,y0,z0, x1,y0,z0, x1,y1,z0, x0,y1,z0, x0,y0,z1, x1,y0,z1, x1,y1,z1, x0,y1,z1]
   pos.set(corners,v)
   const b0=i*8, t=i*36
   const q=[
    b0,b0+2,b0+1, b0,b0+3,b0+2,
    b0+4,b0+5,b0+6, b0+4,b0+6,b0+7,
    b0,b0+4,b0+7, b0,b0+7,b0+3,
    b0+1,b0+2,b0+6, b0+1,b0+6,b0+5,
    b0,b0+1,b0+5, b0,b0+5,b0+4,
    b0+3,b0+7,b0+6, b0+3,b0+6,b0+2
   ]
   for(let k=0;k<36;k++)idx[t+k]=q[k]
  }
  applyGeom(pos,idx)
  group.removedTris=removed;group.physicsHoleTris=n*12
  group.allGone=alive.length===0
 }

 function updateChunkGroups(dt=1/60){
  for(const group of slicedParts){
   // Support propagation: iterate until all newly unsupported chunks are scheduled.
   if(group.supportDirty){
    let guard=0
    for(;;){
     const n=group.chunks.length,deadFlags=new Uint8Array(n)
     for(let i=0;i<n;i++){const r=group.chunks[i];if(r.destroying||r.destroyed||r.a.gone)deadFlags[i]=1}
     const uns=CS.computeUnsupported(group.graph,deadFlags)
     let added=0
     for(const idx of uns){
      const rec=group.chunks[idx]
      if(rec.destroying||rec.destroyed||rec.a.gone)continue
      // Mark extraDead immediately so higher floors cascade in the same pass.
      deadFlags[idx]=1
      const hAbove=Math.max(0,group.boxes[idx][1]-group.groundY)
      startChunkFall(rec,.08+Math.min(1.25,hAbove*.048)+Math.random()*.12)
      added++
     }
     group.supportDirty=false
     if(!added||++guard>=14)break
    }
   }
   group._physClock=(group._physClock||0)+dt
   if(group.physicsDirty&&group._physClock-(group._lastPhysAt??-10)>=.12){
    group.physicsDirty=false;group._lastPhysAt=group._physClock
    rebuildGroupPhysics(group);markShadowDirty()
   }
   flushGroupMerged(group)
   const baseHidden=!!(group.baseA.gone||group.baseA.fall)
   if(baseHidden!==group.externalHidden)syncGroupMeshVisibility(group)
  }
 }

 function restoreSlicedGroups(){
  for(const group of slicedParts){
   const baseHidden=!!(group.baseA.gone||group.baseA.fall)
   group.supportDirty=false;group.physicsDirty=false
   if(group.baseA.gone){group.baseA.gone=false;group.baseA.fall=false;group.baseA.shrink=1;group.baseA.mesh.userData.gone=false}
   group.baseA.mesh.userData.combatChunks=true
   rebuildGroupPhysics(group)
   group._lastPhysAt=group._physClock||0
   group.externalHidden=!!(group.baseA.gone||group.baseA.fall)
   for(const rec of group.chunks){
    const a=rec.a
    rec.hp=rec.baseHp;rec.destroying=false;rec.destroyed=false;a.gone=false;a.fall=false;a.drop=0;a.tilt=0;a.shrink=1;a.combatAnim=false;a.axisX=1;a.axisZ=0
    rec._visualFall=false;rec._mergedMasked=false
    a.mesh.scale.set(1,1,1);a.mesh.quaternion.set(0,0,0,1);a.mesh.userData.gone=false;a.mesh.userData.combatAnim=false;a.mesh.renderOrder=0
    a.mesh.position.set(a.x,a.y,a.z);a.mesh.matrixAutoUpdate=false;a.mesh.updateMatrix()
    if(rec.origCol&&a.mesh.geometry.attributes.color){const ca=a.mesh.geometry.attributes.color;ca.array.set(rec.origCol);ca.needsUpdate=true}
   }
   group._lodFine=null
   if(group.mergedMesh&&group.mergedIndex&&group.mergedOrigIdx){
    group.mergedIndex.set(group.mergedOrigIdx)
    group.mergedMesh.geometry.index.needsUpdate=true
    // 同步还原合并网格的烟熏顶点色（初始颜色与各子块 origCol 一致）。
    const mg=group.mergedMesh.geometry,mAttr=mg.attributes.color
    if(mAttr)for(const rec of group.chunks){
     if(rec.origCol&&rec.mVStart!==undefined&&rec.mVStart*3+rec.origCol.length<=mAttr.array.length)mAttr.array.set(rec.origCol,rec.mVStart*3)
    }
    if(mAttr)mAttr.needsUpdate=true
    group.mergedDirty=false
   }
   syncGroupMeshVisibility(group)
   markShadowDirty()
  }
 }

 function targetZoneProfile(z){
  if(z.id===74||(!z.id&&/校门/.test(z.name||'')))return {key:74,prof:SLICE_PROFILES[74],label:z.name||'西校门'}
  if(z.id===31||/清源|清远/.test(z.name||''))return {key:31,prof:SLICE_PROFILES[31],label:z.name||'清源楼'}
  return null
 }

 function sliceZoneFromPairs(z,pairs,usingSample,labelPrefix,prof){
  let added=0
  for(const {base,mesh} of pairs){
   const baseA=itemByMesh.get(base)
   if(!baseA||slicedBaseSet.has(baseA)||baseA.kind!=='Architecture')continue
   const idx=added
   const subLabel=labelPrefix+(pairs.length>1?' '+(idx+1):'')
   if(buildGroupFromGeometry(z,baseA,mesh.geometry,mesh.material,subLabel,prof,usingSample))added++
  }
  return added
 }

 // Kick off fine slicing: Gate is preloaded at spawn; Qingyuan sample decoded on demand.
 function ensureFineStructures(force=false){
  const zoneList=zones||(api.combatZones||null)
  if(!CS||!Array.isArray(zoneList)||!zoneList.length)return
  const sampleMatHolder=zoneList.find(z=>z.objects&&z.objects.length&&z.objects[0].mesh)
  const sampleMat=sampleMatHolder?sampleMatHolder.objects[0].mesh.material:null
  for(const z of zoneList){
   const zp=targetZoneProfile(z)
   if(!zp)continue
   // Already sliced via z.objects?
   const unslicedBases=z.base.filter(b=>{
    const a=itemByMesh.get(b)
    return a&&a.kind==='Architecture'&&!slicedBaseSet.has(a)
   })
   if(!unslicedBases.length)continue
   if(z.objects&&z.objects.length){
    sliceZoneFromPairs(z,z.objects,true,zp.label+' · ',zp.prof)
   }else if(!fineLoadingSet.has(z.id)&&z.sample&&!fineFailedZones.has(z.id)){
    fineLoadingSet.add(z.id)
    const file='chunks/'+(z.sample.file||z.file)
    ;(async()=>{
     try{
      if(!api.unpack||!api.decodeSample)throw new Error('缺少离线解包接口')
      const buf=await api.unpack(file)
      const mat=sampleMat||matFallback()
      const objs=await api.decodeSample(buf,z,mat,()=>new Promise(r=>setTimeout(r,0)))
      const pairs=objs.map(o=>({base:o.base,mesh:o.mesh}))
      sliceZoneFromPairs(z,pairs,true,zp.label+' · ',zp.prof)
      // Dispose temporary geometries not used for chunks (their geometries were never added to scene directly).
      for(const o of objs){if(o.mesh&&!slicedParts.some(g=>g.baseA===itemByMesh.get(o.base)))o.mesh.geometry.dispose();else o.mesh.geometry.dispose()}
     }catch(e){
      fineFailedZones.add(z.id)
      // Fallback below handles base geometry slicing.
     }finally{fineLoadingSet.delete(z.id)}
    })()
   }else if(((force&&fineFailedZones.has(z.id))||fineForceFallback||(performance.now()-fineStartAt>15000))&&!fineLoadingSet.has(z.id)){
    // Fallback: slice base tile geometry (mat material) so fine chunks always exist.
    for(const b of unslicedBases){
     const a=itemByMesh.get(b)
     buildGroupFromGeometry(z,a,b.geometry,b.material,zp.label+' · ',zp.prof,false)
    }
   }
  }
 }

 // Run initial slicing right after target table exists.
 ensureFineStructures(false)

 function fire(){
  if(!state.active||state.loading||state.cooldown>0)return false
  if(!state.vehicle.userData.model)return false
  const isTank=state.type==='tank'
  // Make camera pose exact right now so crosshair and launch direction agree even in synchronous calls.
  if(!isTank){try{if(syncCameraPose)syncCameraPose(true)}catch(e){}state.vehicle.updateMatrixWorld()}
  else state.vehicle.updateMatrixWorld()
  let dir,lock,target=null,targetPoint=null,muzzle
  if(isTank){
   const basis=launchBasis(-.012)
   muzzle=basis.muzzle.clone()
   const fd=computeTankFireDir(muzzle)
   dir=fd.dir;lock=fd.lock
   if(lock)target=lock
  }else{
      const basis=launchBasis(0)
   muzzle=basis.muzzle.clone()
   const pa=computePlaneAim()
   // Missile target & destination are strictly the crosshair point; never pull toward another cone target.
   target=pa.rec||null
   targetPoint=pa.point.clone()
   dir=targetPoint.clone().sub(muzzle)
   if(dir.lengthSq()<1)dir.copy(launchBasis(-.1).dir)
   dir.normalize()
   // Clamp initial pitch |y|<=0.44 and horizontal heading deviation <=0.13 rad (dot2 > 0.99 contract).
   if(Math.abs(dir.y)>.44){
    const sy=dir.y<0?-.44:.44,s=Math.sqrt(1-sy*sy)/(Math.hypot(dir.x,dir.z)||1)
    dir.set(dir.x*s,sy,dir.z*s).normalize()
   }
   {
    const hx=dir.x,hz=dir.z,hl=Math.hypot(hx,hz)||1e-6
    const curA=Math.atan2(hx/hl,hz/hl),fwdA=Math.atan2(Math.sin(state.heading),-Math.cos(state.heading))
    const dA=wrapAngle(fwdA-curA)
    if(Math.abs(dA)>.13){
     const na=curA+clamp(dA,-.13,.13),yl=clamp(dir.y,-.44,.44),sl=Math.sqrt(Math.max(0,1-yl*yl))
     dir.set(Math.sin(na)*sl,yl,Math.cos(na)*sl).normalize()
    }
   }
  }
  const mesh=isTank?makeShellMesh():makeMissileMesh()
  // 连击 ≥3 触发装填加速（每层再快 7%，最长缩短 38%），鼓励连续输出。
  const reloadScale=state.combo>=3?clamp(1-(state.combo-2)*.07,.62,1):1
  if(isTank){
   state.cooldown=TANK_CD*reloadScale;state.recoil=.17
  }else state.cooldown=PLANE_CD*reloadScale
  mesh.quaternion.setFromUnitVectors(NEG_Z,dir)
  mesh.position.copy(muzzle)
  mesh.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false}})
  scene.add(mesh)
  const speed=isTank?SHELL_SPEED:88
  const vel=dir.clone().multiplyScalar(speed)
  state.lastFireAt=performance.now()
  state.shotsFired++
  state.lastFireLock=!!target
  const p={
   mesh,vel,dir:dir.clone(),pos:muzzle.clone(),
   damage:isTank?SHELL_DAMAGE:MISSILE_DAMAGE,
   splash:isTank?SHELL_SPLASH:MISSILE_SPLASH,
   splashDamage:isTank?SHELL_SPLASH_DAMAGE:MISSILE_SPLASH_DAMAGE,
   blastScale:isTank?.62:1.0,
   gravity:isTank?SHELL_GRAVITY:0,
   homing:!isTank,target,targetPoint,speed,
   age:0,ttl:isTank?4.5:6,smokeAcc:0,isMissile:!isTank,alive:true
  }
  projectiles.push(p)
  if(fx&&fx.available){
   fx.muzzle(muzzle,dir,isTank)
   fx.trail(p,!isTank)
  }else if(isTank)flash(muzzle,.45)
  hud?.onFire()
  onDirty?.()
  return true
 }

 function emitHitFeedback(point,damaged,killed){
  if(!hud||!camera||!state.active)return
  const screenPt=api.combatHudFactory.projectToScreen(point,camera)
  if(!screenPt.visible)return
  hud.onHit(screenPt.x,screenPt.y,killed)
 }

 function boxSurfaceNormal(box,point,normHint){
  if(normHint&&normHint.lengthSq()>1e-6)return normHint.clone().normalize()
  // Choose the outward face normal of the box face closest to point.
  const cx=(box[0]+box[3])/2,cy=(box[1]+box[4])/2,cz=(box[2]+box[5])/2
  const dx=(point.x-cx)/Math.max(.01,(box[3]-box[0])*.5)
  const dy=(point.y-cy)/Math.max(.01,(box[4]-box[1])*.5)
  const dz=(point.z-cz)/Math.max(.01,(box[5]-box[2])*.5)
  const ax=Math.abs(dx),ay=Math.abs(dy),az=Math.abs(dz)
  if(ax>=ay&&ax>=az)return new V(dx>=0?1:-1,0,0)
  if(ay>=ax&&ay>=az)return new V(0,dy>=0?1:-1,0)
  return new V(0,0,dz>=0?1:-1)
 }

 const lastImpacts=[]
 let impactSeq=0
 // Place persistent blackened scorch rings directly on surviving exterior wall surfaces via raycasts
 // (never on AABB side-faces which get buried inside oblique walls or seen edge-on).
 function placeRimScorch(point,nrm,radius,count){
  const up=Math.abs(nrm.y)>.9?new V(1,0,0):new V(0,1,0)
  const t1=new V().crossVectors(up,nrm).normalize()
  const t2=new V().crossVectors(nrm,t1).normalize()
  let placed=0,attempts=0
  while(placed<count&&attempts<count*3){
   const k=attempts++,ang=(k/count)*Math.PI*2+(Math.random()-.5)*.45
   const r=radius*(.62+Math.random()*.48)
   const q=point.clone().addScaledVector(t1,Math.cos(ang)*r).addScaledVector(t2,Math.sin(ang)*r)
   const from=q.clone().addScaledVector(nrm,6)
   const h=raycastTargets(from,nrm.clone().negate(),12)
   if(!h||!h.rec||!h.rec.isChunk||h.rec.destroying||h.rec.destroyed||h.rec.a.gone||h.rec.hp<1)continue
   const n=h.normal&&h.normal.dot(nrm)>.15?h.normal:nrm
   addScorchDecal(h.point,n,h.rec.a.mesh,2.7+Math.random()*1.5,60)
   placed++
  }
 }
 // Blacken / scorch surviving masonry vertices near a blast (monotonic darken, restored on X reset).
 function charMasonryNear(point,radius){
  const r2=radius*radius
  for(const group of slicedParts){
   if(group.allGone)continue
   for(const rec of group.chunks){
    if(rec.destroyed||rec.a.gone||rec.destroying||!rec.origCol)continue
    const a=rec.a
    const cx=clamp(point.x,a.bx0,a.bx1),cy=clamp(point.y,a.by0,a.by1),cz=clamp(point.z,a.bz0,a.bz1)
    const ddx=cx-point.x,ddy=cy-point.y,ddz=cz-point.z
    if(ddx*ddx+ddy*ddy+ddz*ddz>r2)continue
    const attr=a.mesh.geometry.attributes.color
    if(!attr)continue
    const arr=attr.array,orig=rec.origCol,pos=a.mesh.geometry.attributes.position.array
    const mpos=a.mesh.position
    // 静态显示用的是合并网格，烟熏/焦黑必须同步写入合并网格的顶点色才看得见。
    const mg=rec.group&&rec.group.mergedMesh?rec.group.mergedMesh.geometry:null
    const mAttr=mg&&mg.attributes.color&&rec.mVStart!==undefined&&(!rec.mVCount||rec.mVCount*3>=orig.length)?mg.attributes.color:null
    const marr=mAttr?mAttr.array:null,mbase=(rec.mVStart||0)*3
    for(let v=0;v<pos.length;v+=3){
     const vx=pos[v]+mpos.x-point.x,vy=pos[v+1]+mpos.y-point.y,vz=pos[v+2]+mpos.z-point.z
     const vd=Math.sqrt(vx*vx+vy*vy+vz*vz)
     if(vd>=radius)continue
     const t=1-vd/radius,mul=1-.64*t*t
     const r0=orig[v]*mul,g0=orig[v+1]*mul,b0=orig[v+2]*mul
     if(r0<arr[v])arr[v]=r0
     if(g0<arr[v+1])arr[v+1]=g0
     if(b0<arr[v+2])arr[v+2]=b0
     if(marr){
      const mv=mbase+v
      if(r0<marr[mv])marr[mv]=r0
      if(g0<marr[mv+1])marr[mv+1]=g0
      if(b0<marr[mv+2])marr[mv+2]=b0
     }
    }
    attr.needsUpdate=true
    if(mAttr)mAttr.needsUpdate=true
   }
  }
 }
 function projectileImpact(p,point,hitRec,normal=null){
  lastImpacts.push({seq:++impactSeq,point:point.toArray(),recId:hitRec?hitRec.id:null,kind:hitRec?hitRec.kind:null,isChunk:!!(hitRec&&hitRec.isChunk),isMissile:!!p.isMissile,age:p.age})
  if(lastImpacts.length>12)lastImpacts.shift()
  // Lake water impact: big water column + spray + ripple rings, no ground scorch.
  const wl=waterLevelAt?waterLevelAt(point.x,point.z):null
  if(wl!==null&&point.y<=wl+.8){
   const wp=new V(point.x,wl,point.z)
   if(fx&&fx.available)fx.explode(wp,'water',p.dir,p.isMissile?1.8:1.1)
   else blast(wp,p.blastScale,'shell',p.dir)
   syncDestroyed()
   return
  }
  let nrm=normal&&normal.lengthSq()>1e-6?normal.clone().normalize():null
  if(!nrm){
   nrm=new V(-p.dir.x,.35,-p.dir.z)
   if(nrm.lengthSq()<1e-5)nrm.set(0,1,0)
   nrm.normalize()
  }
  const before=state.destroyed
  let damaged=false
  const isWallHit=hitRec&&(hitRec.building||hitRec.isChunk)
  // Emit surface contact FX BEFORE applying damage so decals bind to intact mesh transform.
  if(isWallHit){
   wallContactFX(point,nrm,hitRec,true,p.isMissile?'missile':'wallHit',p.isMissile?1.3:1.05,true)
   charMasonryNear(point,p.isMissile?8.0:6.2)
  }else if(hitRec){
   blast(point,p.blastScale,p.isMissile?'missile_ground':'shell',p.dir,null,nrm)
   spallDebris(point,nrm,8)
  }else{
   blast(point,p.blastScale,p.isMissile?'missile_ground':'shell',p.dir,null,nrm)
   spallDebris(point,new V(0,1,0),5)
  }
  if(hitRec){
   // Directly struck masonry chunk always breaks through its full thickness.
   const directDmg=hitRec.isChunk?Math.max(p.damage,3):p.damage
   damaged=hitTarget(hitRec,point,directDmg,p.dir,nrm)||damaged
  }

  // Splash damage: chunks use 3D distance-to-AABB. Inner radius smashes blocks open;
  // outer ring cracks them (1 damage on hp=2) so fire carves progressive holes in walls
  // instead of vaporizing a huge sphere in one shot.
  const crackedCandidates=[]
  if(p.splash>0){
   // Chunk splash uses distance to chunk box CENTER (not AABB face distance which compounds half-widths).
   // Inner core breaks blocks into a clean hole; outer ring deals 1 chip damage (hp 2->1) to crack & scorch
   // surrounding masonry in place, so shots carve local breach craters instead of vaporizing a whole wing.
   const rCore=p.isMissile?3.3:2.35,rCrack=p.isMissile?7.4:5.8,reachMax=p.splash+6
   for(const rec of targetList){
    const a=rec.a
    if(rec===hitRec||a.gone||a.fall||a.dormant||rec.destroying||rec.destroyed)continue
    if(rec.isChunk){
     const cx=(a.bx0+a.bx1)*.5,cy=(a.by0+a.by1)*.5,cz=(a.bz0+a.bz1)*.5
     if(Math.abs(cy-point.y)>rCrack+1.2)continue
     const dC=Math.hypot(cx-point.x,(cy-point.y)*1.1,cz-point.z)
     if(dC<=rCore){
      damaged=hitTarget(rec,point,Math.max(p.damage,3),p.dir,nrm)||damaged
     }else if(dC<=rCrack){
      const survived=!rec.destroying&&rec.hp>0
      damaged=hitTarget(rec,point,1,p.dir,nrm)||damaged
      if(survived&&rec.hp>0&&!rec.destroying)crackedCandidates.push({rec,dBox:dC})
     }
     continue
    }
    const dx=a.x-point.x,dz=a.z-point.z
    const reach=p.splash+rec.hitR*.4
    if(reach>reachMax){ if(dx*dx+dz*dz>reach*reach)continue } else if(dx*dx+dz*dz>reachMax*reachMax||dx*dx+dz*dz>reach*reach)continue
    const top=a.y+rec.hitH
    if(point.y+p.splash<a.y||point.y-p.splash*.7>top)continue
    damaged=hitTarget(rec,point,p.splashDamage,p.dir,nrm)||damaged
   }
  }
  // Persistent blackened blast craters/cracks on surviving masonry around the breach (exact wall surfaces).
  if(isWallHit){
   placeRimScorch(point,nrm,p.isMissile?4.8:3.5,7)
  }
  syncDestroyed()
  if(damaged)emitHitFeedback(point,true,state.destroyed>before)
  onDirty?.()
 }

 function stepProjectiles(dt){
  for(let i=projectiles.length-1;i>=0;i--){
   const p=projectiles[i]
   p.age+=dt
   if(p.age>=p.ttl){
    p.alive=false
    projectileImpact(p,p.pos.clone(),null)
    scene.remove(p.mesh);projectiles.splice(i,1)
    continue
   }
   if(p.homing){
    // Homing flies to fixed crosshair aim point p.targetPoint (never chases another target's center).
    // If target died mid-flight, still continues to original crosshair point without retargeting.
    const dest=p.targetPoint?p.targetPoint:(p.target&&!p.target.a.gone&&!p.target.destroying&&!p.target.destroyed?new V(p.target.a.x,p.target.isChunk?(p.target.a.by0+p.target.a.by1)*.5:p.target.a.y+p.target.hitH*.5,p.target.a.z):null)
    if(!dest){p.homing=false;p.gravity=0}
    else{
     const toD=dest.clone().sub(p.pos),distD=toD.length()
     if(distD>1e-4){
      const desired=toD.divideScalar(distD),angle=p.dir.angleTo(desired),maxTurn=13*dt
      if(angle>1e-5)p.dir.lerp(desired,Math.min(1,maxTurn/Math.max(.01,angle))).normalize()
     }
     p.speed=Math.min(112,p.speed+dt*34)
     p.vel.copy(p.dir).multiplyScalar(p.speed)
     p.mesh.quaternion.setFromUnitVectors(NEG_Z,p.dir)
     // Arrival fuse right on the crosshair point if segment trace has not already hit the surface.
     if(p.age>.05&&distD<Math.max(1.05,p.speed*dt*.5)){
      p.alive=false
      const recAtAim=p.target&&!p.target.destroying&&!p.target.destroyed&&!p.target.a.gone?p.target:null
      projectileImpact(p,dest.clone(),recAtAim,p.dir.clone().negate())
      scene.remove(p.mesh);projectiles.splice(i,1)
      continue
     }
     if(!(fx&&fx.available)){
      p.smokeAcc+=dt
      if(p.smokeAcc>.05){p.smokeAcc=0;addParticle(sphereGeo,smokeMat,p.pos,.3,new V(0,.6,0),.42,.4,0)}
     }
    }
   }else{
    if(p.isMissile)p.gravity=0 // unguided missiles fly straight to crosshair direction, no random drop
    p.vel.y+=p.gravity*dt
    p.dir.copy(p.vel).normalize()
    p.mesh.quaternion.setFromUnitVectors(NEG_Z,p.dir)
   }

   const from=p.pos.clone(),to=p.pos.clone().addScaledVector(p.vel,dt)
   const segLen=from.distanceTo(to),steps=Math.max(1,Math.ceil(segLen/1.0))
   let done=false
   for(let s=1;s<=steps;s++){
    const f=s/steps,f0=(s-1)/steps
    const x=from.x+(to.x-from.x)*f,y=from.y+(to.y-from.y)*f,z=from.z+(to.z-from.z)*f
    const wl=waterLevelAt?waterLevelAt(x,z):null
    if(wl!==null&&y<=wl+.04){
     projectileImpact(p,new V(x,wl+.05,z),null)
     done=true;break
    }
    const gy=height(x,z)
    if(gy>-60&&y<=gy+.14){
     const point=new V(x,gy+.22,z)
     projectileImpact(p,point,null,new V(0,1,0))
     done=true;break
    }
    if(Math.abs(x)>1400||Math.abs(z)>1400){
     blast(new V(x,y,z),1,'shell',p.dir)
     done=true;break
    }
    const segA=new V(from.x+(to.x-from.x)*f0,from.y+(to.y-from.y)*f0,from.z+(to.z-from.z)*f0)
    const segB=new V(x,y,z)
    const hit=p.age>.03?segmentTarget(segA,segB,0,targetList):null
    if(hit){
     projectileImpact(p,hit.point,hit.rec,hit.normal)
     done=true;break
    }
   }
   if(done){p.alive=false;scene.remove(p.mesh);projectiles.splice(i,1);continue}
   p.pos.copy(to);p.mesh.position.copy(to)
  }
 }

 // Box proxy for tank collision. Physics `hitsMesh` uses a.w/a.l/a.ext/a.s/a.c
 // and `obstacle` skips b.gone items automatically.
 function tankProxy(x,y,z,heading){
  const angle=Math.PI-heading,s=Math.sin(angle),c=Math.cos(angle)
  const w=1.12,l=2.25
  return {kind:'player',x,y:y-.1,z,w,l,h:2.2,ext:Math.hypot(w,l),s,c,bus:true}
 }

 function canTankPlace(x,z,heading){
  if(!inside(x,z))return false
  const gy=height(x,z)
  if(!(gy>-60)||isLake(x,z,gy))return false
  if(!sim||typeof sim.obstacle!=='function')return true
  const hit=sim.obstacle(tankProxy(x,gy,z,heading),null,false,0)
  if(!hit)return true
  if(hit.walker||hit.bike||hit.path)return true
  if(hit.kind==='Bush'&&!hit.gone)return true
  if(hit.prop&&!hit.gone)return true
  if(!hit.mesh&&!hit.service&&(hit.kind==='Car'||hit.kind==='Taxi'||hit.kind==='Bus')&&!hit.gone)return true
  return false
 }

 function canTankStand(x,z,baseGy,heading){
  if(!inside(x,z))return false
  const gy=height(x,z)
  if(!(gy>-60)||isLake(x,z,gy))return false
  if(Math.abs(gy-baseGy)>1.9)return false
  if(!sim||typeof sim.obstacle!=='function')return true
  const hit=sim.obstacle(tankProxy(x,gy,z,heading),null,false,0)
  if(!hit)return true
  // Pedestrians and pedal bikes never stall a tank.
  if(hit.walker||hit.bike)return true
  // Bush hedges do not stop a tank; they get crushed instead.
  if(hit.kind==='Bush'&&!hit.gone){
   const rec=targetRecords.get(hit)
   if(rec){remember(hit);blast(new V(hit.x,hit.y+.6,hit.z),.7,'crush',forwardVector());finishDestroy(rec,true);onDirty?.()}
   return true
  }
  // Street furniture (street lamps, benches, bins, cones, crates) gets flattened by tracks.
  if(hit.prop&&!hit.gone){
   const rec=targetRecords.get(hit)
   if(rec){remember(hit);blast(new V(hit.x,hit.y+.6,hit.z),.8,'crush',forwardVector());finishDestroy(rec,true);onDirty?.()}
   return true
  }
  // Cars, taxis and buses (parked or moving) get run over and explode under the tracks.
  if(!hit.mesh&&(hit.kind==='Car'||hit.kind==='Taxi'||hit.kind==='Bus')&&!hit.gone){
   const bus=hit.kind==='Bus',pos=new V(hit.x,hit.y+(bus?1.6:1),hit.z)
   const rec=targetRecords.get(hit)
   if(rec){
    remember(hit);blast(pos,bus?1.45:1.2,'vehicle',forwardVector(),'veh-'+rec.id);finishDestroy(rec,true);onDirty?.()
   }else if(hit.path){
    // Moving traffic never enters targetRecords: blast it out on the spot.
    hit.gone=true;hit.fall=false;hit.pace=0
    blast(pos,bus?1.45:1.2,'vehicle',forwardVector())
    state.crushedTraffic++;awardKill(bus?100:60)
    onDirty?.()
   }else return false
   return true
  }
  return false
 }

 function clearTankAt(x,z,heading){
  if(!inside(x,z))return false
  const gy=height(x,z)
  if(!(gy>-60)||isLake(x,z,gy))return false
  if(sim&&typeof sim.obstacle==='function'){
   const hit=sim.obstacle(tankProxy(x,gy,z,heading),null,false,0)
   if(hit){
    if(hit.walker||hit.bike||hit.path||hit.prop||hit.kind==='Bush')return true
    if(!hit.mesh&&!hit.service&&(hit.kind==='Car'||hit.kind==='Taxi'||hit.kind==='Bus')&&!hit.gone)return true
    return false
   }
  }
  return true
 }
 function clearTankSpot(x,z,heading){
  const gy=height(x,z)
  if(clearTankAt(x,z,heading))return new V(x,gy,z)
  for(const r of [2,4,6,9,13,18,24,32]){
   for(let i=0;i<16;i++){
    const a=i/16*Math.PI*2,px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r
    if(clearTankAt(px,pz,heading))return new V(px,height(px,pz),pz)
   }
  }
  return new V(x,gy,z)
 }

 function placeVehicle(x,z,heading=state.heading){
  if(state.type==='tank'){
   const spot=clearTankSpot(x,z,heading)
   if(!inside(spot.x,spot.z)||!(height(spot.x,spot.z)>-60)){
    const fb=clearTankSpot(player.position.x,player.position.z,heading)
    spot.copy(fb)
   }
   state.vehicle.position.set(spot.x,height(spot.x,spot.z)+.02,spot.z)
  }else{
   let gx=x,gz=z
   if(!inside(gx,gz)){
    let found=false
    for(const r of [8,16,26,40,60]){
     for(let i=0;i<24;i++){
      const a=i/24*Math.PI*2,px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r
      if(inside(px,pz)){gx=px;gz=pz;found=true;break}
     }
     if(found)break
    }
    if(!found){gx=player.position.x;gz=player.position.z}
   }
   const gy=height(gx,gz)
   state.vehicle.position.set(gx,gy+30,gz)
  }
  state.heading=wrapAngle(heading)
  state.speed=0;state.turnVel=0;state.pitch=.02;state.roll=0;state.recoil=0
  state.liftDir=0;state.atFloor=false;state.atCeil=false;state.lockAt=0;state.nearAt=0;state.lockRec=null
  syncVehicleRotation()
  player.position.copy(state.vehicle.position)
  player.rotation.y=Math.PI-state.heading
 }

 function syncVehicleRotation(){
  if(state.type==='tank')state.vehicle.rotation.set(0,-state.heading,0,'YXZ')
  else state.vehicle.rotation.set(state.pitch,-state.heading,state.roll,'YXZ')
 }

 function updateVehicle(dt,keys){
  const down=k=>!!(keys[k]||padKeys[k])
  const turn=(down('d')||down('arrowright')?1:0)-(down('a')||down('arrowleft')?1:0)
  const throttle=(down('w')||down('arrowup')?1:0)-(down('s')||down('arrowdown')?1:0)
  const beforeX=state.vehicle.position.x,beforeZ=state.vehicle.position.z
  let moving=false

  if(state.type==='tank'){
   const boost=down('shift')?1.45:1
   const targetSpeed=throttle>0?18.5*boost:throttle<0?-11.5*boost:0
   state.speed+=(targetSpeed-state.speed)*(1-Math.exp(-dt*(throttle?6.8:5.4)))
   if(!throttle&&Math.abs(state.speed)<.05)state.speed=0
   const wantTurn=turn*(1.88-.36*Math.min(1,Math.abs(state.speed)/17))
   state.turnVel=(state.turnVel||0)+(wantTurn-(state.turnVel||0))*(1-Math.exp(-dt*(turn?10:12)))
   if(!turn&&Math.abs(state.turnVel)<.01)state.turnVel=0
   state.heading=wrapAngle(state.heading+state.turnVel*dt)
   const dx=Math.sin(state.heading)*state.speed*dt,dz=-Math.cos(state.heading)*state.speed*dt
   if(dx||dz){
    const ox=state.vehicle.position.x,oz=state.vehicle.position.z,gy0=height(ox,oz)
    if(canTankStand(ox+dx,oz+dz,gy0,state.heading)){state.vehicle.position.x=ox+dx;state.vehicle.position.z=oz+dz}
    else{
     let slid=false
     if(canTankStand(ox+dx,oz,gy0,state.heading)){state.vehicle.position.x=ox+dx;slid=true}
     if(canTankStand(state.vehicle.position.x,oz+dz,gy0,state.heading)){state.vehicle.position.z=oz+dz;slid=true}
     if(slid)state.speed*=Math.exp(-dt*2.2);else state.speed*=.4
    }
   }
   const gy=height(state.vehicle.position.x,state.vehicle.position.z)
   state.vehicle.position.y=gy+.02
   // Recoil moves the visual child backward (+Z local), never the group pose.
   state.recoil=Math.max(0,state.recoil-dt)
   if(state.vehicle.userData.model){
    const rr=Math.min(1,state.recoil/.17)
    state.vehicle.userData.model.position.z=rr*rr*.32
   }
   state.liftDir=0
   state.pitch=0;state.roll=0
   syncVehicleRotation()
  }else{
   const targetSpeed=throttle>0?(down('shift')?48:32):throttle<0?4:19
   state.speed+=(targetSpeed-state.speed)*(1-Math.exp(-dt*3.6))
   state.heading=wrapAngle(state.heading+turn*1.3*dt)
   let nx=state.vehicle.position.x+Math.sin(state.heading)*state.speed*dt
   let nz=state.vehicle.position.z-Math.cos(state.heading)*state.speed*dt
   if(!inside(nx,nz)){nx=state.vehicle.position.x;nz=state.vehicle.position.z;state.speed*=.5}
   const lift=(down('q')?1:0)-(down('e')?1:0)
   const gy=height(nx,nz)
   const minY=gy+12,maxY=gy+115
   const ny=clamp(state.vehicle.position.y+lift*26*dt,minY,maxY)
   state.atFloor=lift<0&&ny<=minY+.001
   state.atCeil=lift>0&&ny>=maxY-.001
   state.liftDir=state.atFloor||state.atCeil?0:lift
   state.vehicle.position.set(nx,ny,nz)
   const effLift=state.liftDir,targetPitch=effLift>0?.24:effLift<0?-.3:throttle>0?.05:throttle<0?-.04:.02
   const targetRoll=-turn*.30
   state.pitch+=(targetPitch-state.pitch)*(1-Math.exp(-dt*8.5))
   state.roll+=(targetRoll-state.roll)*(1-Math.exp(-dt*8.5))
   state.pitch=clamp(state.pitch,-.3,.32)
   state.roll=clamp(state.roll,-.28,.28)
   if(state.vehicle.userData.model)state.vehicle.userData.model.position.z=0
   syncVehicleRotation()
  }

  player.position.copy(state.vehicle.position)
  player.rotation.y=Math.PI-state.heading
  moving=Math.hypot(state.vehicle.position.x-beforeX,state.vehicle.position.z-beforeZ)>.001||Math.abs(turn)>0
  return {moving,speed:state.speed}
 }

 const uiCache={hint:'',active:null}
 function syncDestroyed(){
  for(const rec of destroyedSet)if(!rec.a.gone)destroyedSet.delete(rec)
  state.destroyed=destroyedSet.size
  if(state.destroyed>=state.nextMilestone){
   const hitM=state.nextMilestone
   state.nextMilestone=(Math.floor(state.destroyed/10)+1)*10
   notify?.('战场播报 · 已毁 '+state.destroyed+' 处 · 战果 '+state.score+' 分')
  }
 }

 // Plain-text hint at bottom-right nav, driven entirely by live player state.
 function buildHint(){
  const now=performance.now()
  const t=state.vehicle.position
  const kmh=Math.round(Math.abs(state.speed)*3.6)
  if(state.loading){
   return '正在装载'+(state.loadingType==='plane'?'战机':'坦克')+'模型…\n'+(touchDevice?'点左下「战斗」图标取消':'按 B 取消')
  }
  if(state.type==='tank'){
   if(now-state.nearAt>350){
    state.nearAt=now
    let n=0
    for(const rec of targetList){
     if(rec.isChunk||rec.a.gone||rec.destroying||rec.destroyed)continue
     if(Math.hypot(rec.a.x-t.x,rec.a.z-t.z)<50)n++
    }
    for(const g of slicedParts){
     if(Math.hypot(g.centerX-t.x,g.centerZ-t.z)<65){
      if(g.chunks.some(r=>!r.destroyed&&!r.destroying&&!r.a.gone))n++
     }
    }
    state.nearCount=n
   }
   const comboTag=(state.combo>1?'连击 ×'+state.combo+' · ':'')+(state.lastGain>0?'+'+state.lastGain+' 分 · ':'')
   const scoreTag=state.score>0?' · 战果 '+state.score+' 分':''
   let line1
   if(now-state.lastDestroyAt<2600){
    line1='刚摧毁目标！'+comboTag+'本场已毁 '+state.destroyed+' 处'+(touchDevice?'':' · 按 X 可恢复')
   }else if(now-state.lastHitAt<1100&&state.cooldown>0){
    line1='炮弹命中 · 装填下一发…'
   }else if(Math.abs(state.speed)>1.5){
    line1=(state.speed<0?'倒车中':'坦克行进中')+' · 车速 '+kmh+' km/h · 已毁 '+state.destroyed+' 处'+scoreTag
   }else if(state.cooldown>0){
    line1='主炮装填中… · 已毁 '+state.destroyed+' 处'+scoreTag
   }else if(state.nearCount>0){
    line1='附近 '+state.nearCount+' 个可破坏目标'+(state.destroyed>0?' · 已毁 '+state.destroyed+' 处'+scoreTag:' · 主炮就绪')
   }else{
    line1=state.destroyed>0?'坦克待命 · 已毁 '+state.destroyed+' 处'+scoreTag:'坦克待命 · 尚未摧毁目标'
   }
   const comboHold=state.combo>1&&now-state.comboAt<COMBO_WINDOW&&now-state.lastDestroyAt>=2600?' · 连击 ×'+state.combo+(state.combo>=3?' 装填加速':'')+' 剩 '+Math.ceil((COMBO_WINDOW-(now-state.comboAt))/1000)+'s':''
   const line2=touchDevice
    ?'方向圆盘移动 · 按住「开火」 · 点左下「战斗」图标换机/退出'
    :'W/S 前进倒车 · A/D 转向 · 空格开炮 · N 换战机 · X 恢复 · B 退出'
   return line1+comboHold+'\n'+line2
  }
  // Plane
  const alt=Math.max(0,Math.round(t.y-height(t.x,t.z)))
  const lock=currentLock()
  const lockAlive=lock&&!lock.a.gone&&!lock.destroying&&!lock.destroyed
  const comboTag=(state.combo>1?'连击 ×'+state.combo+' · ':'')+(state.lastGain>0?'+'+state.lastGain+' 分 · ':'')
  const scoreTag=state.score>0?' · 战果 '+state.score+' 分':''
  let line1
  if(now-state.lastDestroyAt<2600){
   line1='命中摧毁！'+comboTag+'本场已毁 '+state.destroyed+' 处'+(touchDevice?'':' · 按 X 恢复')
  }else if(state.atFloor){
   line1='已达最低安全高度 · 离地 '+alt+' m · '+(touchDevice?'可安全巡航':'按 Q 爬升')
  }else if(state.atCeil){
   line1='已达最高升限 · 离地 '+alt+' m'
  }else if(state.liftDir>0){
   line1='正在爬升（Q） · 离地 '+alt+' m · 时速 '+kmh+' km/h'
  }else if(state.liftDir<0){
   line1='正在下降（E） · 离地 '+alt+' m · 时速 '+kmh+' km/h'
  }else if(lockAlive){
   const d=Math.round(Math.hypot(lock.a.x-t.x,lock.a.z-t.z))
   const act=state.cooldown>0?'导弹装填中':(touchDevice?'点「开火」发射':'空格发射导弹')
   line1='已锁定目标 · 距离 '+d+' m · '+act
  }else if(state.cooldown>0&&now-state.lastFireAt<1200){
   line1=(state.lastFireLock?'追踪导弹已发射':'导弹已发射（前方无锁定目标）')+' · 时速 '+kmh+' km/h'
  }else{
   line1='战机巡航 · 时速 '+kmh+' km/h · 离地 '+alt+' m'+(state.destroyed>0?' · 已毁 '+state.destroyed+' 处'+scoreTag:'')
  }
  const comboHold=state.combo>1&&now-state.comboAt<COMBO_WINDOW&&now-state.lastDestroyAt>=2600?' · 连击 ×'+state.combo+(state.combo>=3?' 装填加速':'')+' 剩 '+Math.ceil((COMBO_WINDOW-(now-state.comboAt))/1000)+'s':''
  const line2=touchDevice
   ?'方向圆盘操控 · 点「开火」 · 点左下「战斗」图标换机/退出'
   :'W/S 加减速 · A/D 转向 · Q升 E降 · 空格导弹 · N坦克 · B退出'
  return line1+comboHold+'\n'+line2
 }

 function updateUI(){
  syncDestroyed()
  if(ui.button){
   if(uiCache.active!==state.active){ui.button.setAttribute('aria-pressed',String(state.active));uiCache.active=state.active}
   ui.button.classList.toggle('is-combat-active',state.active)
  }
  if(ui.tip){
   if(ui.tip.hidden===state.active)ui.tip.hidden=!state.active
   if(state.active){
    const txt=buildHint()
    if(txt!==uiCache.hint){ui.tip.textContent=txt;uiCache.hint=txt}
   }else uiCache.hint=''
  }
 }

 function setModeVisible(active){
  tank.visible=active&&state.type==='tank'
  plane.visible=active&&state.type==='plane'
 }

 async function enter(type='tank'){
  type=type==='plane'?'plane':'tank'
  if(state.active&&state.type===type)return true
  const token=++enterToken
  state.requested=true;state.requestedType=type
  // If player is in pacifier mode reject immediately without waiting on models.
  if(beforeEnter){
   const probe=beforeEnter(type,true)
   if(probe===false){state.requested=false;updateUI();return false}
  }
  if(!modelStatus[type]){
   state.loading=true;state.loadingType=type;updateUI()
   notify?.('正在载入精细载具模型…')
  }
  const res=await (type==='tank'?tankReady:planeReady)
  if(token!==enterToken){return false}
  state.loading=false;state.loadingType=''
  if(!res.ok||!modelStatus[type]){
   state.requested=false;updateUI()
   notify?.('精细载具模型加载失败，请刷新页面后重试')
   return false
  }
  // Final commit runs after async model load; re-check all mode gates.
  if(beforeEnter&&!beforeEnter(type,false)){state.requested=false;updateUI();return false}
  return activate(type)
 }

 function activate(type){
  state.type=type
  state.vehicle=type==='tank'?tank:plane
  state.active=true;state.requested=false;state.cooldown=0
  setViewVisible(true)
  try{ensureFineStructures(false)}catch(e){}
  state.lastFireAt=state.lastHitAt=state.lastDestroyAt=-1e9;state.nearAt=0;state.lockAt=0
  projectilesClear()
  padKeys[' ']=false
  const initialHeading=wrapAngle(Math.PI-player.rotation.y)
  state.heading=initialHeading
  // Clear landing/placement from ride or standing point.
  placeVehicle(player.position.x,player.position.z,initialHeading)
  setModeVisible(true)
  player.visible=true
  updateUI()
  onModeChange?.(true)
  onVehicleChange?.(type,'enter')
  onEnter?.(type)
  notify?.(type==='tank'?'坦克就绪 · A/D 转向 · 空格开炮 · N 换飞机 · B 退出':'战机就绪 · W/S 加减速 · Q/E 升降 · 空格导弹 · N 换坦克 · B 退出')
  return true
 }

 function projectilesClear(){
  for(const p of projectiles)scene.remove(p.mesh)
  projectiles.length=0
 }

 function exit(){
  if(!state.active)return false
  ++enterToken
  state.requested=false;state.loading=false
  const heading=state.heading
  projectilesClear()
  clearPadKeys()
  state.active=false
  state.speed=0;state.pitch=0;state.roll=0
  setModeVisible(false)
  hud?.setActive(false)
  // Put the character down on a walkable, non-blocked ground spot.
  const spot=new V(state.vehicle.position.x,0,state.vehicle.position.z)
  if(land&&land(spot))player.position.copy(spot)
  else player.position.set(spot.x,height(spot.x,spot.z)+.03,spot.z)
  player.rotation.y=Math.PI-heading
  state.heading=heading
  updateUI()
  onModeChange?.(false)
  onExit?.(heading)
  return true
 }

 async function switchVehicle(next){
  const target=next||(state.type==='tank'?'plane':'tank')
  if(!state.active)return enter(target)
  const token=++enterToken
  if(!modelStatus[target]){
   state.loading=true;state.loadingType=target;updateUI()
   const res=await (target==='tank'?tankReady:planeReady)
   if(token!==enterToken||!state.active)return false
   state.loading=false;state.loadingType=''
   if(!res.ok){updateUI();notify?.('目标载具模型尚未加载成功');return false}
  }
  const px=state.vehicle.position.x,pz=state.vehicle.position.z
  state.type=target
  state.vehicle=target==='tank'?tank:plane
  state.cooldown=0
  state.lastFireAt=state.lastHitAt=state.lastDestroyAt=-1e9;state.lockAt=0
  placeVehicle(px,pz,state.heading)
  setModeVisible(true)
  updateUI()
  onVehicleChange?.(target,'switch')
  notify?.(target==='tank'?'已切换主战坦克':'已切换隐身战机 · 导弹自动锁定前方目标')
  return true
 }

 function reset(quiet=true){
  projectilesClear()
  for(const d of destruction)disposeBlockEntry(d)
  destruction.length=0
  shaking.length=0
  for(const [a,snap] of touched)restoreOne(a,snap)
  touched.clear()
  destroyedSet.clear()
  restoreSlicedGroups()
  state.destroyed=0;state.lockRec=null;state.lockAt=0
  state.lastDestroyAt=state.lastHitAt=-1e9
  // 新一场战斗：清零战果、连击与装填冷却（X 恢复后可以立刻开炮）。
  state.score=0;state.combo=0;state.comboMax=0;state.comboAt=-1e9;state.lastGain=0
  state.nextMilestone=10;state.crushedTraffic=0;state.cooldown=0;state.recoil=0
  for(const e of effects){removeEffect(e)}
  effects.length=0
  for(const f of flashLights){f.age=f.dur;f.light.intensity=0}
  if(fx&&fx.available)fx.clear()
  hud?.reset()
  updateUI()
  onDirty?.()
  if(!quiet)notify?.('已恢复本场战斗造成的全部破坏')
  return true
 }

 function toggle(){
  if(state.active){
   // Existing bottom-left combat icon cycles tank -> plane -> exit on click.
   if(state.type==='tank')return switchVehicle('plane')
   exit();return Promise.resolve(true)
  }
  if(state.requested){
   ++enterToken;state.requested=false;state.loading=false;state.loadingType=''
   updateUI();return Promise.resolve(false)
  }
  return enter('tank')
 }

 function handleKey(e,k){
  const key=k||e.key||''
  if(!state.active){
   if(key==='b'){e.preventDefault?.();if(!e?.repeat)toggle();return true}
   return false
  }
  if(key==='b'){e.preventDefault?.();if(!e?.repeat)exit();return true}
  if(key==='n'){e.preventDefault?.();if(!e?.repeat)switchVehicle();return true}
  if(key==='x'){e.preventDefault?.();if(!e?.repeat)reset(false);return true}
  e.preventDefault?.()
  return true
 }

 // UI bindings: reuse existing #combatButton icon and touch #combatFireTouch button only.
 if(ui.button)ui.button.onclick=()=>{toggle()}
 if(ui.fireTouch){
  ui.fireTouch.onclick=null
  const stopFire=e=>{padKeys[' ']=false}
  ui.fireTouch.onpointerdown=e=>{e.preventDefault();ui.fireTouch.setPointerCapture?.(e.pointerId);padKeys[' ']=true;fire()}
  ui.fireTouch.onpointerup=stopFire
  ui.fireTouch.onpointercancel=stopFire
  ui.fireTouch.onlostpointercapture=stopFire
 }

 // Model load starts in the background as soon as combat.js initializes.
 // Expose readiness so tests (and curious users) can await it explicitly.

 // ---- Crosshair / lock HUD & camera shake bridge ----
 let cachedFxStats={available:!!(fx&&fx.available),active:0}
 function computeTankAim(){
  const basis=launchBasis(-.012)
  const fd=computeTankFireDir(basis.muzzle)
  const speed=SHELL_SPEED,stepDt=2.2/speed
  const pos=basis.muzzle.clone(),vel=fd.dir.clone().multiplyScalar(speed)
  let dist=0
  for(let i=0;i<150;i++){
   const next=pos.clone().addScaledVector(vel,stepDt)
   vel.y+=SHELL_GRAVITY*stepDt
   const hit=segmentTarget(pos,next,0)
   if(hit){
    const pt=hit.point||pos.clone().lerp(next,hit.t)
    return {point:pt,rec:hit.rec,dist:dist+pos.distanceTo(pt),lock:fd.lock}
   }
   const wl=waterLevelAt?waterLevelAt(next.x,next.z):null
   const gy=height(next.x,next.z)
   if((wl!==null&&next.y<=wl)||(gy>-60&&next.y<=gy)){
    return {point:new V(next.x,wl!==null?Math.max(wl,gy):gy,next.z),rec:null,dist:dist+pos.distanceTo(next),lock:fd.lock}
   }
   dist+=pos.distanceTo(next)
   pos.copy(next)
   if(dist>360||pos.y<-80)break
  }
  return {point:pos,rec:null,dist,lock:fd.lock}
 }

 function updateHud(camArg){
  if(!hud)return
  const cam=camArg||camera
  const atlasEl=$('atlas')
  const show=state.active&&state.viewVisible&&!(atlasEl&&atlasEl.open)
  if(!show||!cam){hud.setActive(false);return}
  hud.setActive(true)
  cam.updateMatrixWorld()
  const fpx=(window.innerHeight*.5)/Math.tan(T.MathUtils.degToRad(cam.fov||50)*.5)
  let info={active:true,type:state.type,cooldown:state.cooldown,cooldownMax:state.type==='tank'?TANK_CD:PLANE_CD}
  if(state.type==='tank'){
   const sol=computeTankAim()
   info.aimPoint=sol.point;info.aimDist=sol.dist;info.onTarget=!!sol.rec
   if(sol.lock&&!sol.lock.destroying&&!sol.lock.a.gone){
    const l=sol.lock,a=l.a
    const ty=l.isChunk?(a.by0+a.by1)*.5:(a.y+l.hitH*.45)
    const lp=new V(a.x,ty,a.z)
    info.lockPoint=lp;info.lockVisible=true;info.locked=true
    info.lockBoxSize=Math.max(28,(Math.min(l.hitH,14)*1.15/Math.max(1,cam.position.distanceTo(lp)))*fpx)
    info.lockLabel=(l.isChunk?'构件 ':l.kind==='Fence'?'围墙 ':'目标 ')+Math.round(lp.distanceTo(state.vehicle.position))+' m'
   }else if(sol.rec){
    const l=sol.rec,lp=sol.point
    info.lockPoint=lp;info.lockVisible=true;info.locked=false
    info.lockBoxSize=Math.max(24,Math.min(140,(Math.min(l.hitH,18)*1.05/Math.max(1,cam.position.distanceTo(lp)))*fpx))
    info.lockLabel=(l.isChunk?'构件 ':l.kind==='Fence'?'围墙 ':'目标 ')+Math.round(sol.dist)+' m'
   }else info.lockVisible=false
  }else{
   const pa=computePlaneAim()
   info.aimPoint=pa.point;info.aimDist=pa.dist;info.onTarget=!!pa.rec
      const lock=pa.rec||currentLock()
   const alive=lock&&!lock.a.gone&&!lock.destroying&&!lock.destroyed
   if(alive){
    const a=lock.a
    const ly=lock.isChunk?(a.by0+a.by1)*.5:(a.y+lock.hitH*.5)
    // Place lock bracket at the aim surface point on the locked target when available.
    const lp=(pa.rec===lock?pa.point.clone():new V(a.x,ly,a.z))
    info.lockPoint=lp;info.lockVisible=true;info.locked=true
    const span=lock.isChunk?Math.max(lock.hitH,(lock.a.by1-lock.a.by0)):Math.max(lock.hitH*.65,lock.hitR)
    info.lockBoxSize=Math.max(28,Math.min(180,(span*1.4/Math.max(1,cam.position.distanceTo(lp)))*fpx))
    info.lockLabel='锁定 '+Math.round(lock.a.isChunk?pa.dist:lp.distanceTo(state.vehicle.position))+' m'
    info.onTarget=true
   }else{info.lockVisible=false}
  }
  hud.update(info,cam)
 }

 // LOD for merged fine-slice meshes: draw fine static slices only when near & roaming
 // (or while pieces are actively falling); otherwise release coarse LOD to main.js/zones.js.
 let lodClock=0,lodSig=''
 function updateSliceLod(cam,dt){
  if(!cam||!slicedParts.length)return
  lodClock+=dt||0.016
  let sig=(state.viewVisible?1:0)+':'+(Math.round(cam.position.x/6)*6)+':'+(Math.round(cam.position.y/6)*6)+':'+(Math.round(cam.position.z/6)*6)
  if(lodClock<.2&&sig===lodSig)return
  lodClock=0;lodSig=sig
  for(const g of slicedParts){
   if(!g.mergedMesh||!g.baseA||!g.baseA.mesh)continue
   const baseHidden=!!(g.baseA.gone||g.baseA.fall)
   const cx=g.centerX||g.baseA.x,cz=g.centerZ||g.baseA.z,cy=g.groundY+12
   const d3=Math.hypot(cam.position.x-cx,cam.position.y-cy,cam.position.z-cz)
   let near=!!state.viewVisible&&(g._lodFine?d3<198:d3<178)
   let anyFall=false
   for(const r of g.chunks){if(r._visualFall&&!r.destroyed){anyFall=true;break}}
   const fine=!baseHidden&&(near||anyFall)
   if(g._lodFine===fine&&g._lodBaseFlag===!fine)continue
   g._lodFine=fine;g._lodBaseFlag=!fine
   g.baseA.mesh.userData.combatChunks=fine||baseHidden
   syncGroupMeshVisibility(g)
   g.mergedMesh.visible=fine
  }
 }

 function presentFrame(cam,dt){
  if(cam)camera=cam
  updateSliceLod(camera,dt)
  if(fx&&fx.available)fx.present()
  updateHud(camera)
 }

 function beforePaint(cam){
  if(fx&&fx.available&&state.viewVisible)return fx.beforePaint(cam||camera)
  return false
 }
 function afterPaint(cam){ if(fx&&fx.available)fx.afterPaint(cam||camera) }

 function setViewVisible(v){
  v=!!v
  state.viewVisible=v
  if(fx&&fx.available&&fx.setVisible)fx.setVisible(v)
 }

 let finePollAt=0
 function update(dt,keys={}){
  // Keep sliced chunk visibility aligned with mouth-mode swallowing / base state
  // even when combat itself is not active.
  for(const group of slicedParts){
   const baseHidden=!!(group.baseA.gone||group.baseA.fall)
   if(baseHidden!==group.externalHidden)syncGroupMeshVisibility(group)
  }
  const nowP=performance.now()
  if(nowP-finePollAt>1500){
   finePollAt=nowP
   const zl=zones||(api.combatZones||[])
   let remaining=0
   for(const z of zl){
    const zp=targetZoneProfile(z)
    if(!zp)continue
    for(const b of z.base){const a=itemByMesh.get(b);if(a&&a.kind==='Architecture'&&!slicedBaseSet.has(a))remaining++}
   }
   if(remaining>0)ensureFineStructures(false)
  }
  const active=state.active
  if(active){
   state.cooldown=Math.max(0,state.cooldown-dt)
   if(state.combo>0&&nowP-state.comboAt>COMBO_WINDOW)state.combo=0
   if(keys[' ']||padKeys[' '])fire()
  }
  let res={moving:false,speed:0}
  if(active)res=updateVehicle(dt,keys)
  if(state.viewVisible){
   updateDestruction(dt)
   stepProjectiles(dt)
   updateEffects(dt)
  }
  if(fx&&fx.available){
   fx.update(dt,state.viewVisible)
   if(state.viewVisible)cachedFxStats=fx.stats()
   else cachedFxStats={...cachedFxStats,active:0}
  }
  updateUI()
  updateHud()
  return {
   moving:res.moving||active,speed:res.speed,
   animating:projectiles.length>0||effects.length>0||destruction.length>0||shaking.length>0||cachedFxStats.active>0
  }
 }

  function aimPoint(){
  const p=state.vehicle.position
  return new V(p.x,p.y+(state.type==='plane'?1.5:1.5),p.z)
 }

 function noseVector(){
  const q=new T.Quaternion()
  state.vehicle.getWorldQuaternion(q)
  return new V(0,0,-1).applyQuaternion(q).normalize()
 }

 function forwardVector(){
  return new V(Math.sin(state.heading),0,-Math.cos(state.heading))
 }

 function targetSummary(rec){
  const a=rec.a
  let instScale=null
  if(a.parts&&a.parts.length){
   const m=new T.Matrix4();a.parts[0].o.getMatrixAt(a.parts[0].i,m)
   const e=m.elements
   instScale=Math.hypot(e[0],e[1],e[2])
  }
  return {
   id:rec.id,kind:a.kind,x:a.x,y:a.y,z:a.z,h:rec.hitH||targetHeight(a),r:rec.hitR||targetRadius(a),
   hp:rec.hp,baseHp:rec.baseHp,gone:!!a.gone,fall:!!a.fall,
   destroying:!!rec.destroying,destroyed:!!rec.destroyed,
   uGone:!!(a.mesh&&a.mesh.userData.gone),meshVisible:!!(a.mesh&&a.mesh.visible),
   meshPos:a.mesh?a.mesh.position.toArray():null,meshScale:a.mesh?a.mesh.scale.toArray():null,
   instScale,section:!!a.section,sectionNum:a.section??0,prop:!!a.prop,building:!!rec.building,
   parts:!!a.parts,mesh:!!a.mesh,combatAnim:!!(a.mesh&&a.mesh.userData.combatAnim),
   isChunk:!!rec.isChunk,role:rec.role||'',groupId:rec.group?rec.group.id:(rec.groupId||null),
   by0:a.by0??a.y,by1:a.by1??(a.y+rec.hitH),
   wx0:rec.wx0,wy0:rec.wy0,wz0:rec.wz0,wx1:rec.wx1,wy1:rec.wy1,wz1:rec.wz1
  }
 }

 function findTargetsNear(x,z,radius=140,limit=40,kindFilter=null){
  const matches=[]
  const consider=rec=>{
   if(rec._removedFromList)return
   const a=rec.a
   const dx=a.x-x,dz=a.z-z
   if(dx*dx+dz*dz>radius*radius)return
   if(kindFilter==='chunk'&&!rec.isChunk)return
   if(kindFilter==='gateChunk'&&!(rec.isChunk&&rec.group&&rec.group.zoneId===74))return
   if(kindFilter==='qingyuanChunk'&&!(rec.isChunk&&rec.group&&rec.group.zoneId===31))return
   if(kindFilter==='section'&&(!a.section||rec.isChunk))return
   if(kindFilter==='building'&&!rec.building)return
   if(kindFilter==='architecture'&&a.kind!=='Architecture')return
   if(kindFilter==='arch0'&&!(a.kind==='Architecture'&&!a.section))return
   if(kindFilter==='fence'&&a.kind!=='Fence')return
   if(kindFilter==='prop'&&!a.prop)return
   if(kindFilter==='tree'&&a.kind!=='Tree'&&a.kind!=='Bush')return
   if(kindFilter==='vehicle'&&rec.building)return
   matches.push({rec,d:Math.sqrt(dx*dx+dz*dz)})
  }
  if(radius<=700){
   ensureRayGrid()
   const cs=GRID_CS,pad=GRID_PAD
   const ix0=Math.floor((x-radius-pad)/cs),ix1=Math.floor((x+radius+pad)/cs)
   const iz0=Math.floor((z-radius-pad)/cs),iz1=Math.floor((z+radius+pad)/cs)
   const stamp=++nearQueryStamp
   for(let ix=ix0;ix<=ix1;ix++)for(let iz=iz0;iz<=iz1;iz++){
    const arr=rayGrid.get(gKey(ix,iz))
    if(!arr)continue
    for(let i=0;i<arr.length;i++){
     const rec=arr[i]
     if(rec._nearQ===stamp)continue
     rec._nearQ=stamp
     consider(rec)
    }
   }
  }else{
   for(const rec of targetList)consider(rec)
  }
  matches.sort((p,q)=>p.d-q.d)
  return matches.slice(0,limit).map(m=>({...targetSummary(m.rec),dist:m.d}))
 }

 function recordById(id){
  const rec=targetById.get(Number(id))
  return rec?targetSummary(rec):null
 }

 // Rich inspection record for tests and external debugging (read-only copies).
 function inspect(){
  const v=state.vehicle
  const nose=noseVector(),fwd=forwardVector()
  const box=new T.Box3().setFromObject(v)
  return {
   active:state.active,type:state.type,heading:state.heading,
   speed:state.speed,pitch:state.pitch,roll:state.roll,
   vehicleRot:[v.rotation.x,v.rotation.y,v.rotation.z],
   vehiclePos:v.position.toArray(),playerPos:player.position.toArray(),
   playerRotY:player.rotation.y,
   nose:nose.toArray(),forward:fwd.toArray(),
   ground:height(v.position.x,v.position.z),minY:box.min.y,
   meshCount:v.userData.meshCount||0,hasRealModel:!!v.userData.model,
   tankVisible:tank.visible,planeVisible:plane.visible,
   models:{tank:modelStatus.tank,plane:modelStatus.plane,tankMeshes:modelStatus.tankMeshes,planeMeshes:modelStatus.planeMeshes,loading:modelStatus.loading,errors:{...modelStatus.errors}},
   projectileCount:projectiles.length,shotsFired:state.shotsFired,
   effectCount:fx&&fx.available?cachedFxStats.active:effects.length,
   legacyEffectCount:effects.length,
   fxAvailable:!!(fx&&fx.available),fx:{...cachedFxStats},
   hud:hud?hud.inspect():{visible:false,missing:true},
   destructionCount:destruction.length,
   buildingFracturesActive:destruction.reduce((s,d)=>s+(d.blockMode?1:0),0),
   buildingBlocksAlive:destruction.reduce((s,d)=>s+(d.blocks?d.blocks.reduce((n,b)=>n+(b.mesh?1:0),0):0),0),
   buildingBlocksSpawned,
   projectileDirs:projectiles.map(p=>p.vel.clone().normalize().toArray()),
   projectileTargets:projectiles.map(p=>p.target?p.target.id:null),
   projectilePos:projectiles.map(p=>p.mesh.position.toArray()),
   destroyedCount:state.destroyed,touchedCount:touched.size,destroyingCount:destruction.length,
   score:state.score,combo:state.combo,comboMax:state.comboMax,lastGain:state.lastGain,
   nextMilestone:state.nextMilestone,crushedTraffic:state.crushedTraffic,cooldown:state.cooldown,
   targetsTotal:targetList.length,
   targetsBreakdown:{building:buildingTargets,architecture:architectureTargets,fence:fenceTargets,prop:propTargets,total:targetList.length},
   viewVisible:state.viewVisible,hint:ui.tip?ui.tip.textContent:'',
  wallHitFx:state.wallHitFx,scorchSpawned:state.scorchSpawned,craterSpawned:state.craterSpawned,wallChipsSpawned:state.wallChipsSpawned,
  scorchActive:effects.reduce((s,e)=>s+(e.kind==='scorch'?1:0),0),
  chipActive:effects.reduce((s,e)=>s+(e.kind==='chip'?1:0),0),
  chunksCollapsed:state.chunksCollapsed,
  chunksAlive:slicedParts.reduce((s,g)=>s+g.chunks.reduce((a,r)=>a+(!r.a.gone&&!r.destroyed?1:0),0),0),
  fineGroups:slicedParts.map(g=>({
   id:g.id,label:g.label,zoneId:g.zoneId,baseX:g.baseA.x,baseY:g.baseA.y,baseZ:g.baseA.z,baseGone:!!g.baseA.gone,
   total:g.chunks.length,
   alive:g.chunks.reduce((s,r)=>s+(!r.destroyed&&!r.a.gone?1:0),0),
   destroying:g.chunks.reduce((s,r)=>s+(r.destroying&&!r.destroyed?1:0),0),
   gone:g.chunks.reduce((s,r)=>s+(r.a.gone?1:0),0),
   removedTris:g.removedTris,origTris:g.origIndexCopy.length/3,usingSample:g.usingSample
  }))
 }
}

 // Detailed group inspection (per chunk summaries) for fine-structure tests & debugging.
 function fineGroupsDetail(zoneId=null){
  return slicedParts.filter(g=>zoneId===null||g.zoneId===zoneId).map(g=>({
   id:g.id,label:g.label,zoneId:g.zoneId,groundY:g.groundY,usingSample:g.usingSample,
   baseX:g.baseA.x,baseY:g.baseA.y,baseZ:g.baseA.z,baseGone:!!g.baseA.gone,
   total:g.chunks.length,origTris:g.origIndexCopy.length/3,removedTris:g.removedTris,
   colliderTris:g.physGeo&&g.physGeo.index?g.physGeo.index.count/3:0,
   baseRenderPosVerts:g.baseMesh.geometry.attributes.position?g.baseMesh.geometry.attributes.position.count:0,
   baseRenderColorVerts:g.baseMesh.geometry.attributes.color?g.baseMesh.geometry.attributes.color.count:0,
   baseRenderUvVerts:g.baseMesh.geometry.attributes.uv?g.baseMesh.geometry.attributes.uv.count:0,
   mergedVisible:!!(g.mergedMesh&&g.mergedMesh.visible),
   mergedNonZeroTris:(()=>{const a=g.mergedIndex;if(!a)return 0;let c=0;for(let i=0;i<a.length;i+=3){if(a[i]!==a[i+1]||a[i]!==a[i+2])c++}return c})(),
   groupIndex:slicedParts.indexOf(g),
   chunks:g.chunks.map(r=>targetSummary(r))
  }))
 }

 // Test/debug helper: launch a real projectile from the active vehicle toward an exact world point.
 function debugFireAt(x,y,z){
  if(!state.active||state.cooldown>0)return false
  const isTank=state.type==='tank'
  const basis=launchBasis(isTank?-.012:0)
  const muzzle=basis.muzzle.clone()
  const dir=new V(x-muzzle.x,y-muzzle.y,z-muzzle.z).normalize()
  const mesh=isTank?makeShellMesh():makeMissileMesh()
  state.cooldown=isTank?TANK_CD:PLANE_CD
  mesh.position.copy(muzzle);mesh.quaternion.setFromUnitVectors(NEG_Z,dir)
  scene.add(mesh)
  const speed=isTank?SHELL_SPEED:88
  projectiles.push({
   mesh,vel:dir.clone().multiplyScalar(speed),dir:dir.clone(),pos:muzzle.clone(),
   damage:isTank?SHELL_DAMAGE:MISSILE_DAMAGE,splash:isTank?SHELL_SPLASH:MISSILE_SPLASH,
   splashDamage:isTank?SHELL_SPLASH_DAMAGE:MISSILE_SPLASH_DAMAGE,blastScale:isTank?.62:1.0,
   gravity:isTank?SHELL_GRAVITY:0,homing:false,target:null,speed,
   age:0,ttl:5,smokeAcc:0,isMissile:!isTank,alive:true
  })
  onDirty?.()
  return true
 }

 function projectWorld(x,y,z){
  if(!camera||!api.combatHudFactory)return null
  camera.updateMatrixWorld()
  return api.combatHudFactory.projectToScreen(new V(x,y,z),camera)
 }

 updateUI()

 return {
  get active(){return state.active},
  get type(){return state.type},
  get heading(){return state.heading},
  get pitch(){return state.pitch},
  get destroyed(){return state.destroyed},
  get modelsReady(){return modelStatus.tank&&modelStatus.plane},
  get modelsLoading(){return modelStatus.loading},
  modelStatus,
  modelsReadyPromise,
  enter,exit,toggle,switchVehicle,reset,fire,update,handleKey,updateUI,
  aimPoint,noseVector,forwardVector,inspect,presentFrame,beforePaint,afterPaint,setViewVisible,
  crosshairPoint(){const p=state.type==='plane'?computePlaneAim().point:computeTankAim().point;return p.toArray()},
  planeAimInfo(){const p=computePlaneAim();return {point:p.point.toArray(),recId:p.rec?p.rec.id:null,dist:p.dist}},
  traceSegment(x0,y0,z0,x1,y1,z1){
   const o=new V(x0,y0,z0),d=new V(x1-x0,y1-y0,z1-z0),len=d.length()||1;d.divideScalar(len)
   const hit=raycastTargets(o,d,len+2)
   return hit?{recId:hit.rec?hit.rec.id:null,point:hit.point.toArray(),normal:hit.normal?hit.normal.toArray():null,dist:hit.t}:null
  },
  lastImpacts(){return lastImpacts.map(x=>({...x,point:x.point.slice()}))},
  fineGroupsDetail,debugFireAt,refreshFineZones(){ensureFineStructures(false)},
  projectWorld,lakeLevelAt(x,z){return waterLevelAt?waterLevelAt(x,z):null},
  fxStats(){return fx&&fx.available?fx.stats():{available:false,active:0}},
  findTargetsNear,recordById,placeVehicle,canTankPlace,
  setTestHeading(h){state.heading=wrapAngle(h);state.turnVel=0;state.lockAt=0;syncVehicleRotation()}
 }
}

api.combatSystem=combatSystem
})(globalThis.Yushi,globalThis.THREE)
