;(function(api,T){
'use strict'
const $=id=>document.getElementById(id),V=T.Vector3,clamp=T.MathUtils.clamp

// Share geometry and textures, never a live skeleton or its animation state.
function freezePose(source){
 const copy=source.clone(true),nodes=new Map(),rigs=new Map()
 function index(a,b){
  nodes.set(a,b)
  a.children.forEach((child,i)=>index(child,b.children[i]))
 }
 index(source,copy)
 for(const [original,mesh] of nodes){
  if(!mesh.isSkinnedMesh)continue
  const rig=original.skeleton
  if(!rigs.has(rig)){
   const bones=rig.bones.map(b=>nodes.get(b))
   rigs.set(rig,new T.Skeleton(bones,rig.boneInverses.map(m=>m.clone())))
  }
  mesh.bind(rigs.get(rig),original.bindMatrix)
 }
 return {copy,dispose:()=>rigs.forEach(r=>r.dispose())}
}

// A depth-tested billboard stays in the 3D scene, so the saved PNG includes it.
function nameplate(){
 const cv=document.createElement('canvas'),g=cv.getContext('2d')
 const material=new T.SpriteMaterial({depthWrite:false,transparent:true,fog:false})
 const sprite=new T.Sprite(material)
 sprite.center.set(.5,0);sprite.userData.noReflection=true
 const font='bold 44px "Microsoft YaHei",sans-serif'
 function set(name){
  sprite.visible=!!name
  if(!name)return
  g.font=font
  // WebGL textures have immutable dimensions. Replace the map when names resize.
  const width=Math.ceil(g.measureText(name).width)+62
  if(!material.map||cv.width!==width){
   material.map?.dispose()
   cv.width=width;cv.height=80
   material.map=new T.CanvasTexture(cv)
   material.map.colorSpace=T.SRGBColorSpace
   material.needsUpdate=true
  }
  g.clearRect(0,0,cv.width,cv.height)
  g.font=font;g.textAlign='center';g.textBaseline='middle'
  g.lineJoin='round';g.strokeStyle='#173f49ce';g.lineWidth=6
  g.strokeText(name,cv.width/2,42)
  g.fillStyle='#fffef8';g.fillText(name,cv.width/2,42)
  material.map.needsUpdate=true
 }
 return {sprite,set,aspect:()=>cv.width/cv.height,dispose(){material.map?.dispose();material.dispose()}}
}
function photoStudio({scene,canvas,camera,player,actor,cat,mouth,keys,resetKeys,mode,ride,choose,takeOff,savePhoto,height,touch,prefabs,enter,refresh}){
 const treats=scene.getObjectByName('猫条寻宝')
 const gallery=new T.Group(),copies=[],pointers=new Map(),eye=new V(),forward=new V(),right=new V(),up=new V(),speed=new V(),target=new V()
 gallery.name='合影分身';gallery.visible=false;scene.add(gallery)
 const focusCanvas=()=>{const sink=document.getElementById('keySink');(sink||canvas).focus({preventScroll:true})}
 let active=false,posing=false,seq=0,yaw=0,pitch=0,turn=0,tilt=0,dolly=0,timer
 const selected=()=>copies[$('castSelect').selectedIndex]
 const role=()=>ride()?.bus?'校车':ride()?.bike?'骑行':['奶娃','猫咪','奶嘴'][mode()]
 function status(text){
  clearTimeout(timer);$('photoStatus').hidden=!text;$('photoStatus').textContent=text
  if(text)timer=setTimeout(()=>{$('photoStatus').hidden=true},2200)
 }
 function controls(){
  $('lensTab').setAttribute('aria-pressed',!posing)
  $('poseTab').setAttribute('aria-pressed',posing)
  $('poseOptions').hidden=!posing||!!ride()||mode()===2
  $('poseNai').setAttribute('aria-pressed',mode()===0)
  $('poseCat').setAttribute('aria-pressed',mode()===1)
  $('poseLeap').textContent=mode()===1?'前扑':'跳跃'
  $('photoHelp').textContent=touch?(posing?'方向键走位 · 点击复制定格姿势':'拖动转向 · 双指平移或推拉 · 点圆钮保存'):
   (posing?'WASD 走位　C 复制模型　Tab 切换镜头　P 保存照片':
   '左拖转向　WASD 平飞　Q 升 E 降　Shift 加速　滚轮推拉　R 回正　P 拍照')
 }
 function setPose(value){
  stopFlight()
  posing=value;document.body.classList.toggle('posing',value)
  resetKeys();pointers.clear();controls();focusCanvas()
 }
 function open(){
  if(active||!$('loading').hidden||$('atlas').open)return
  const overview=enter()
  active=true;gallery.visible=true
  document.body.classList.add('composing');$('studio').hidden=false
  camera.getWorldDirection(forward)
  yaw=Math.atan2(forward.x,-forward.z);pitch=Math.asin(clamp(-forward.y,-1,1))
  eye.copy(camera.position)
  if(overview)center()
  else setPose(false)
  edit(false);status('');update(0);refresh()
 }
 function close(){
  if(!active)return
  active=false;gallery.visible=false;player.visible=true
  document.body.classList.remove('composing');$('studio').hidden=true
  setPose(false);pointers.clear();status('');refresh()
 }
 function edit(visible){
  const entry=selected()
  $('castCount').textContent=copies.length
  $('castEdit').hidden=!visible||!entry
  $('showCast').setAttribute('aria-expanded',!$('castEdit').hidden)
  if(entry)$('castName').value=entry.name
 }
 function rename(){
  const a=selected()
  if(!a)return
  a.name=$('castName').value.trim()
  a.tag.set(a.name)
  a.option.textContent=a.id+' · '+(a.name||a.kind)
 }
 function duplicate(){
  if(!active)return
  if(document.activeElement===$('castName'))focusCanvas()
  const group=new T.Group(),kind=role(),vehicle=ride(),cleanup=[]
  group.position.copy(player.position);group.quaternion.copy(player.quaternion)
  if(!vehicle?.bus){
   const {copy,dispose}=freezePose([actor,cat,mouth][mode()])
   group.add(copy);cleanup.push(dispose)
  }
  if(vehicle){
   // A single frozen instance gets its own wheel/crank phase.
   const src=prefabs.get(vehicle.kind).mesh,geom=src.geometry.clone()
   geom.setAttribute('stride',new T.InstancedBufferAttribute(new Float32Array([vehicle.stride||0]),1))
   const mesh=new T.InstancedMesh(geom,src.material,1)
   mesh.setMatrixAt(0,new T.Matrix4().makeRotationX(-(vehicle.slope||0)))
   mesh.receiveShadow=true;mesh.layers.enable(1)
   group.add(mesh);cleanup.push(()=>{mesh.dispose();geom.dispose()})
  }
  gallery.add(group)
  // SkinnedMesh updates the inverse bind matrix in updateMatrixWorld.
  group.updateMatrixWorld(true)
  const box=new T.Box3().setFromObject(group,true)
  const id=++seq,name=kind+' '+id,tag=nameplate(),option=new Option(id+' · '+name,String(id))
  tag.set(name)
  tag.sprite.position.y=box.max.y-group.position.y+.14
  group.add(tag.sprite)
  const entry={id,kind,name,tag,group,option,cleanup,center:box.getCenter(new V()),height:box.max.y-box.min.y}
  copies.push(entry)
  $('castSelect').add(option);option.selected=true;edit(true)
  if(!posing)setPose(true)
  update(0)
  status('已定格 '+kind+' · 移动角色，继续合影')
  refresh()
 }
 function remove(){
  const a=selected()
  if(!a)return
  copies.splice(copies.indexOf(a),1)
  a.option.remove();gallery.remove(a.group);a.tag.dispose()
  a.cleanup.forEach(dispose=>dispose())
  edit(true);update(0);status('已移除分身');refresh()
 }
 function center(a){
  eye.copy(a?a.center:player.position)
  if(!a)eye.y+=mode()===1?.52*cat.scale.x:mode()===2?.2:1.14
  const range=clamp((a?Math.max(1.25,a.height):ride()?.bus?4:mode()===1?1.2*cat.scale.x:mode()===2?mouth.scale.x*3:1.9)*3.1,2.8,1600)
  pitch=mode()===2&&!a?1.1:.14
  if(!a)yaw=Math.PI-player.rotation.y
  direction();eye.addScaledVector(forward,-range)
  setPose(false);update(0)
 }
 function stopFlight(){
  speed.set(0,0,0);turn=tilt=dolly=0
 }
 function direction(){
  const cp=Math.cos(pitch)
  forward.set(Math.sin(yaw)*cp,-Math.sin(pitch),-Math.cos(yaw)*cp)
  right.set(Math.cos(yaw),0,Math.sin(yaw))
  up.crossVectors(right,forward)
 }
 function look(dx,dy){
  turn+=dx*.0036
  tilt=clamp(pitch+tilt+dy*.0036,-1.54,1.54)-pitch
 }
 function pan(dx,dy){
  const k=2*clamp(eye.distanceTo(player.position),1,35)*Math.tan(camera.fov*Math.PI/360)/Math.max(1,canvas.clientHeight)
  eye.addScaledVector(right,-k*dx).addScaledVector(up,k*dy)
 }
 function zoom(multiplier){
  dolly=clamp(dolly+clamp(eye.distanceTo(player.position),1.5,30)*(1-multiplier),-16,16)
 }
 function update(dt){
  // Yaw and pitch steer the lens about the optical centre. Only the wheel
  // travels along the optical axis. Stick translation stays level.
  const ease=1-Math.exp(-dt*31)
  yaw+=turn*ease;pitch+=tilt*ease
  turn*=1-ease;tilt*=1-ease
  direction()
  if(!posing){
   const f=(keys.w||keys.arrowup||0)-(keys.s||keys.arrowdown||0)
   const r=(keys.d||keys.arrowright||0)-(keys.a||keys.arrowleft||0)
   const y=(keys.q||0)-(keys.e||0)
   target.set(right.x*r+right.z*f,y,right.z*r-right.x*f)
   target.normalize().multiplyScalar(keys.shift?13:keys.z?1:4)
   speed.lerp(target,1-Math.exp(-dt*(f||r||y?12:20)))
   if(speed.lengthSq()<.00001)speed.set(0,0,0)
   eye.addScaledVector(speed,dt)
  }
  const glide=dolly*(1-Math.exp(-dt*17))
  eye.addScaledVector(forward,glide);dolly-=glide
  if(Math.abs(dolly)<.0001)dolly=0
  const floor=height(eye.x,eye.z)
  eye.y=Math.max(eye.y,floor> -60?floor+.18:player.position.y-8)
  camera.position.copy(eye)
  camera.lookAt(target.copy(eye).add(forward))
  player.visible=true
  if(treats)treats.visible=false
  const factor=2*Math.tan(camera.fov*Math.PI/360)/Math.max(1,canvas.clientHeight)
  for(const a of copies){
   const distance=camera.position.distanceTo(a.center)
   a.group.visible=distance<600
   // Coincident live and frozen meshes would flicker until the player moves.
   if(a.kind===role()&&a.group.position.distanceToSquared(player.position)<.09)player.visible=false
   const h=clamp(distance*factor*27,.09,.58)
   a.tag.sprite.scale.set(h*a.tag.aspect(),h,1)
  }
 }
 function change(i){
  if(!posing||ride()||mode()===2||i===mode())return
  choose(i);controls()
 }
 function key(e,k){
  if(!active)return false
  if((e.target instanceof HTMLInputElement&&e.target.id!=='keySink')||e.target instanceof HTMLSelectElement){
   if(!e.isComposing&&(k==='enter'||k==='escape')){e.preventDefault();e.target.blur();focusCanvas()}
   return true
  }
  if(k==='enter'&&e.target instanceof HTMLButtonElement)return true
  e.preventDefault()
  if(e.repeat)return true
  if(k==='escape'||k==='f')close()
  else if(k==='p')savePhoto()
  else if(k==='c')duplicate()
  else if(k==='tab')setPose(!posing)
  else if(k==='1'||k==='2')change(+k-1)
  else if(k===' '&&posing&&!ride())takeOff()
  else if(k==='r')center()
  else keys[k]=true
  return true
 }
 function pointer(e){
  if(!active)return
  e.stopImmediatePropagation();e.preventDefault()
  if(e.type==='wheel'){zoom(Math.exp(clamp(e.deltaY,-200,200)*.0014));return}
  const id=e.pointerId
  if(e.type==='pointerdown'){
   focusCanvas();canvas.setPointerCapture(id)
   pointers.set(id,e);return
  }
  if(e.type!=='pointermove'){pointers.delete(id);return}
  const prev=pointers.get(id)
  if(!prev)return
  const dx=e.clientX-prev.clientX,dy=e.clientY-prev.clientY
  pointers.set(id,e)
  if(pointers.size===2){
   const other=Array.from(pointers.values()).find(p=>p!==e)
   const gap=p=>Math.max(4,Math.hypot(p.clientX-other.clientX,p.clientY-other.clientY))
   pan(dx/2,dy/2);zoom(gap(prev)/gap(e))
  }else if(e.buttons&6)pan(dx,dy)
  else look(dx,dy)
 }
 for(const type of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture','wheel'])
  canvas.addEventListener(type,pointer,{capture:true,passive:false})
 canvas.addEventListener('dblclick',e=>{if(active)e.stopImmediatePropagation()},true)
 window.addEventListener('blur',()=>{pointers.clear();stopFlight()})
 $('photo').onclick=open;$('closeStudio').onclick=close
 $('lensTab').onclick=()=>setPose(false);$('poseTab').onclick=()=>setPose(true)
 $('reframe').onclick=()=>center();$('findCopy').onclick=()=>center(selected())
 $('poseNai').onclick=()=>change(0);$('poseCat').onclick=()=>change(1);$('poseLeap').onclick=takeOff
 $('faceLens').onclick=()=>{
  player.rotation.y=Math.atan2(camera.position.x-player.position.x,camera.position.z-player.position.z)
 }
 // Capture the displayed pose on press, even when the release is after landing.
 $('copyModel').onpointerdown=e=>{
  if(e.isPrimary&&e.button===0){e.preventDefault();duplicate()}
 }
 $('copyModel').onclick=e=>{if(e.detail===0)duplicate()}
 $('shutter').onclick=savePhoto
 $('showCast').onclick=()=>copies.length?edit($('castEdit').hidden):status('点击「复制模型」留下第一个分身')
 $('castName').oninput=rename
 $('castName').onfocus=()=>{stopFlight();resetKeys();$('castName').select()}
 $('castSelect').onchange=()=>{edit(true);$('castSelect').blur();focusCanvas()}
 $('removeCopy').onclick=remove
 return {open,key,update,status,get active(){return active},get posing(){return posing},get yaw(){return yaw}}
}
Object.assign(api,{photoStudio})
})(globalThis.Yushi,globalThis.THREE)

