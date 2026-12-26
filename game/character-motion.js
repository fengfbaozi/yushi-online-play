;(function(api,T){
'use strict'
// Model-space joint poses are evaluated from their original bind transforms.
// Temporal smoothing is based on elapsed time so quick stop/start does not snap.
const {Quaternion, Vector3}=T
function attachCharacters(avatar,cat){
 const {sin,cos,exp,PI,max,min}=Math
 const smooth=(x)=>{x=min(max(x,0),1);return x*x*(3-2*x)}
 const blink=(t,delay)=>{
  let u=(t+delay)%5.9
  return max(0,1-min(Math.abs(u-1.73),Math.abs(u-4.86),Math.abs(u-5.15))/.102)
 }
 const base=avatar.position.y
 const pose={},rotation=new Quaternion()
 const tone=(o,key,v)=>{
  if(o&&o.morphTargetDictionary&&key in o.morphTargetDictionary)o.morphTargetInfluences[o.morphTargetDictionary[key]]=v
 }
 avatar.updateWorldMatrix(true,true)
 avatar.traverse(o=>{
  if(o.isMesh){o.frustumCulled=false;o.receiveShadow=true;o.castShadow=false}
  if(!o.isBone)return
  // Map model axes once. The wrist and foot bones have different rest rolls.
  const local=o.getWorldQuaternion(new Quaternion()).invert().multiply(avatar.getWorldQuaternion(new Quaternion()))
  const axis=(x,y,z)=>new Vector3(x,y,z).applyQuaternion(local)
  const bind=o.quaternion.clone(),X=axis(1,0,0),Y=axis(0,1,0),Z=axis(0,0,1)
  pose[o.name.replaceAll('.','')]=(x,y=0,z=0)=>{
   o.quaternion.copy(bind)
    .multiply(rotation.setFromAxisAngle(X,x))
    .multiply(rotation.setFromAxisAngle(Y,y))
    .multiply(rotation.setFromAxisAngle(Z,z))
  }
 })
 const face=avatar.getObjectByName('Naiwa_Face')
 const find=n=>cat.getObjectByName(n)
 const torso=find('PurrBody'),tail=find('Tail'),head=find('KittyHead'),bell=find('Bell'),mouth=find('Meow')
 const paws=['Paw11','Paw31','Paw13','Paw33'].map(n=>{const o=find(n);return {o,p:o.position.clone()}})
 const eyes=[find('CatEyeL'),find('CatEyeR')],ears=[find('EarL'),find('EarR')]
 cat.traverse(o=>{if(o.isMesh){o.receiveShadow=true;o.castShadow=false}})
 let previous=0,phase=0,weight=0,run=0,lastStep=0,mode=-1
 return function updateCharacters(clock,step,moving,choice,meowTime=99,riding=false,cadence=0,leap=null){
  const dt=max(0,min(.12,clock-previous))
  if(mode!==choice||clock<previous){weight=0;run=0;phase=0;lastStep=0}
  previous=clock;mode=choice
  if(choice===2)return
  const air=leap?.arc||0,land=leap?.land||0
  const pitch=air*(leap?2*leap.time/leap.duration-1:0)
  const stride=moving&&step>=lastStep?step-lastStep:0
  lastStep=step
  const fast=stride>dt*12.4
  weight+=((moving?1:0)-weight)*(1-exp(-dt*15))
  run+=((fast?1:0)-run)*(1-exp(-dt*8))
  phase=(phase+(moving&&stride>0&&stride<2?stride:dt*(10+run*5))*weight)%(PI*2)
  const beat=sin(phase),roll=cos(phase),breath=sin(2.85*clock),idle=1-weight
  if(choice===0){
   if(riding){
    // The saddle and crank belong to the bicycle. Derive ankle targets from
    // the crank phase, then solve the two-segment leg in the sagittal plane.
    const pedal=sin(cadence)
    avatar.position.y=base
    pose.Pelvis(0,0,-.019*pedal)
    pose.Spine(.086+.012*breath,0,.023*pedal)
    pose.Chest(.053+.009*breath)
    pose.Head(-.125+.015*breath,.05*sin(clock*1.34),-.034*pedal)
    tone(face,'Blink',blink(clock,.28))
    tone(face,'Smile',.72+.18*sin(clock*1.23))
    for(const side of ['L','R']){
     const sign=side==='L'?1:-1
     const dy=.213-.066*sign*cos(cadence),dz=.083+.066*sign*pedal
     const upper=.168,lower=.155,reach=Math.hypot(dy,dz)
     const flex=Math.acos(min(1,max(-1,(reach*reach-upper*upper-lower*lower)/(2*upper*lower))))
     const thigh=-Math.atan2(dz,dy)-Math.atan2(lower*sin(flex),upper+lower*cos(flex))-.086
     const knee=flex+.048
     pose['Thigh'+side](thigh,0,.018*sign)
     pose['Shin'+side](knee)
     pose['Foot'+side](-thigh-knee+.065*sign*pedal)
     pose['UpperArm'+side](-.83,0,-.347*sign)
     pose['Forearm'+side](-.38)
     pose['Hand'+side](.34,0,.017*sign)
    }
    return
   }
   const sway=beat*weight*(1-air)
   avatar.position.y=base+(.032+.012*run)*weight*roll*roll*(1-air)-.046*land
   pose.Pelvis(.035*run,.064*sway,-.041*sway)
   pose.Spine(.12*land+.14*pitch+.014*breath+.066*run,-.081*sway,.037*sway+.016*idle*sin(1.87*clock))
   pose.Chest(.014*breath+.032*weight,-.068*sway,.017*idle*cos(1.23*clock))
   pose.Head(-.1*air-.056*run+.018*breath-.037*weight*cos(2*phase),
     idle*(.113*sin(1.36*clock)+.058*sin(2.21*clock))+.074*sway,
     .051*idle*sin(1.56*clock)-.024*sway)
   tone(face,'Blink',blink(clock,.28))
   tone(face,'Smile',.16+.46*weight+.28*(1+sin(clock*1.23)))
   for(const side of ['L','R']){
    const sign=side==='L'?1:-1
    const forward=sway*sign,bent=max(0,roll*sign)*weight
    const thigh=-forward*(.46+.1*run)-.16*bent-(.63+.14*sign)*air-.41*land
    const knee=bent*(.48+.19*run)+.97*air+.8*land
    pose['Thigh'+side](thigh,0,.02*sign*weight)
    pose['Shin'+side](knee)
    pose['Foot'+side](-thigh-knee+.19*bent)
    pose['UpperArm'+side](forward*(.37+.15*run)-.031*breath-.42*air,0,sign*(.66*air+.021+.035*weight+.018*breath))
    pose['Forearm'+side](-.071-.12*weight-.17*run+.11*weight*sign*roll)
    pose['Hand'+side](.083*sin(1.84*clock+sign)+.12*forward,0,sign*.039*breath)
   }
   return
  }
  const cry=meowTime<0?0:smooth(meowTime/.13)*(1-smooth((meowTime-1.27)/.57))*(.83+.17*cos(meowTime*5.4))
  const chirp=meowTime<0?0:smooth(meowTime/.27)*(1-smooth((meowTime-1.23)/.68))
  const purr=sin(clock*3.68),wobble=sin(clock*2.19)
  const bob=.028*weight*roll*roll
  torso.position.y=.409+bob-.071*land+.006*purr+.016*chirp
  torso.rotation.set(.47*pitch+.032*weight*cos(phase*2)-.046*chirp,.039*weight*beat,.045*weight*beat)
  torso.scale.set(1+.012*purr,1+.018*purr-.1*land,1+.1*air)
  bell.rotation.set(.17*sin(phase*2)*weight-.22*chirp,0,.09*wobble+.39*beat*weight)
  head.rotation.set(-.21*pitch-.16*chirp+.037*wobble-.029*weight*cos(phase*2),
    idle*(.19*sin(clock*1.31)+.08*cos(clock*2.7))-.03*beat*weight,
    -.076*idle*sin(clock*1.54)+.09*chirp-.04*weight*beat)
  mouth.visible=cry>.006
  mouth.scale.set(.9+.1*cry,max(.006,cry),1)
  const squint=max(.95*blink(clock,0),.45*cry)
  for(let i=0;i<2;i++){
   eyes[i].scale.y=1-squint
   const twitch=Math.pow(max(0,sin(clock*2.8+3.4*i)),24)
   ears[i].rotation.set(.14*twitch-.13*chirp,0,(i?-1:1)*(.27*twitch+.037*purr-.14*chirp))
  }
  tail.rotation.set(.58*air+.116*wobble+.25*run,-.095*beat*weight,.32*sin(clock*2.57)+.13*beat*weight)
  tone(tail,'Wave',.48+.43*sin(clock*2.57-1.3))
  tone(tail,'Curl',max(.5*run,.25+.22*sin(clock*3.56-.4),chirp))
  for(let i=0;i<paws.length;i++){
   const {o,p}=paws[i],front=i<2
   const u=phase+(i%2?PI:0)+(front?0:PI+.31-run*.44)
   const lift=weight*max(0,cos(u))
   o.rotation.x=(front?-1.08:.81)*air-sin(u)*weight*(.32+.105*run)+lift*.12
   o.position.set(p.x,p.y+.09*air+(.062+.026*run)*lift-.012*sin(u)**2*weight,
    p.z+(front?.14:-.1)*air+.055*sin(u)*weight)
  }
 }
}

Object.assign(api,{attachCharacters})
})(globalThis.Yushi,globalThis.THREE)
