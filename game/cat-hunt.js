;(function(api,T){
'use strict'
function catHunt({scene,cat,sim,height,player,notify}){
 const limit=8,slots=[],root=new T.Group(),p=player.position
 root.name='猫条寻宝';root.userData.noReflection=true;root.visible=false
 scene.add(root)
 const status=document.getElementById('treatCount')
 let count=0,size=1,cooldown=0,closest,wasActive=false,checkSize=1
 // A crimped foil sachet with a fish motif. Share one texture across all pickups.
 function texture(draw){
  const c=document.createElement('canvas');c.width=c.height=256
  draw(c.getContext('2d'))
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace
  return new T.SpriteMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false})
 }
 const halo=texture(g=>{
  const light=g.createRadialGradient(128,128,4,128,128,127)
  light.addColorStop(0,'#fffbc9ed');light.addColorStop(.42,'#ffdf807a');light.addColorStop(1,'#ffef9600')
  g.fillStyle=light;g.fillRect(0,0,256,256)
 })
 const packageMat=texture(g=>{
  g.translate(128,128);g.rotate(.25)
  function rect(x,y,w,h,r,color){
   g.fillStyle=color;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()
  }
  rect(-38,-112,76,224,10,'#fff9dd')
  rect(-34,-108,68,216,7,'#cf4854')
  rect(-31,-87,62,174,5,'#ff7972')
  rect(-30,-55,60,105,6,'#fff6df')
  for(let y of [-102,-95,93,100])rect(-27,y,54,3,1,'#ffb086')
  rect(-25,-79,50,13,6,'#ffd88e')
  rect(-22,62,44,6,3,'#fff3ce');rect(-15,73,30,4,2,'#fff3ce')
  g.fillStyle='#e55654';g.beginPath();g.ellipse(4,-13,16,12,0,0,7);g.fill()
  g.beginPath();g.moveTo(-9,-13);g.lineTo(-22,-23);g.lineTo(-22,-3);g.fill()
  rect(8,-18,5,5,2,'#fff')
  g.fillStyle='#b93849';g.font='bold 22px Microsoft YaHei';g.textAlign='center';g.fillText('猫条',0,29)
  for(const [x,y] of [[67,-64],[-61,66]]){
   g.fillStyle='#fffbe0';g.beginPath();g.moveTo(x,y-22);g.lineTo(x+5,y-5);g.lineTo(x+16,y);g.lineTo(x+4,y+5);g.lineTo(x,y+20);g.lineTo(x-4,y+5);g.lineTo(x-16,y);g.lineTo(x-4,y-5);g.fill()
  }
 })
 for(let i=0;i<3;i++){
  const group=new T.Group(),light=new T.Sprite(halo),pack=new T.Sprite(packageMat)
  light.renderOrder=4;pack.renderOrder=5;pack.scale.setScalar(.95)
  group.add(light,pack);group.visible=false;root.add(group);slots.push(group)
 }
 function place(slot){
  const angle=Math.random()*Math.PI*2,d=5+Math.random()*10
  const dx=Math.sin(angle),dz=Math.cos(angle),x=p.x+d*dx,z=p.z+d*dz
  if(slots.some(a=>a.visible&&Math.hypot(a.position.x-x,a.position.z-z)<5))return false
  // Reject a straight path through a building, steep bank, lake or boundary.
  let last=p.y
  const steps=Math.ceil(d/.85)
  for(let j=1;j<=steps;j++){
   const u=p.x+dx*d*j/steps,v=p.z+dz*d*j/steps,y=height(u,v)
   if(Math.abs(y-last)>.72||!sim.freeGround(u,v,y,j===steps?.54:.225*size))return false
   last=y
  }
  slot.position.set(x,last+.85,z);slot.userData.y=last;slot.visible=true
  return true
 }
 function update(dt,active,time){
  status.hidden=!active
  root.visible=active&&count<limit
  if(!active){wasActive=false;return}
  if(!wasActive){for(const a of slots)a.visible=false;wasActive=true}
  closest=null;let best=Infinity,alive=0
  for(let i=0;i<slots.length;i++){
   const a=slots[i];if(!a.visible)continue
   const d=Math.hypot(a.position.x-p.x,a.position.z-p.z)
   if(d>23||count>=limit){a.visible=false;continue}
   const t=time*2.9+i*1.9
   a.position.y=a.userData.y+.86+.13*Math.sin(t)
   a.children[0].scale.setScalar(1.62+.26*Math.sin(t*1.6))
   if(d<1.04*size&&Math.abs(a.userData.y-p.y)<1.2){
    a.visible=false;count++
    notify(count===limit?'猫条吃饱啦，长成大猫咪了！':'吃到一根猫条！  '+count+' / '+limit,1550)
    if(count===limit){root.visible=false;closest=null;break}
    continue
   }
   alive++
   if(d<best){best=d;closest=a.position}
  }
  size+=(1+count*.1-size)*(1-Math.exp(-dt*5))
  cat.scale.setScalar(.91*size);sim.setCatSize(size)
  if(size-checkSize>.095){
   checkSize=1+count*.1
   if(!sim.freeGround(p.x,p.z,p.y,.195*size))sim.settle(p)
  }
  const label=count===limit?'猫条已集齐  8 / 8':'猫条  '+count+' / 8'
  if(status.textContent!==label)status.textContent=label
  cooldown-=dt
  if(cooldown<=0&&alive<Math.min(3,limit-count)){
   const slot=slots.find(a=>!a.visible)
   if(slot)cooldown=place(slot) ? .24 : .065
  }
 }
 function guide(g){
  if(!closest)return
  const dx=closest.x-p.x,dz=closest.z-p.z
  g.save();g.rotate(Math.atan2(dx,-dz))
  g.fillStyle='#ff7267';g.strokeStyle='#fff9ef';g.lineWidth=6;g.lineJoin='round'
  g.beginPath();g.moveTo(0,-205);g.lineTo(21,-168);g.lineTo(0,-176);g.lineTo(-21,-168);g.closePath();g.stroke();g.fill()
  g.restore()
 }
 return {update,guide,get size(){return size}}
}
Object.assign(api,{catHunt})
})(globalThis.Yushi,globalThis.THREE)

