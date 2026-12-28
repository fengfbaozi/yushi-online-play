;(function(api,T){
'use strict'
const {Box3,Vector3,Triangle}=T
// Collision space uses the same x/z axes and heading as rendered meshes.
const {abs,min,max,cos,sin,hypot,floor}=Math
const shape={Bus:[1.12,3.32],Car:[.94,2.01],Taxi:[.94,2.01],Bike:[.30,.98],Bench:[1.27,.43],Lamp:[.18,.18],Tree:[.23,.23],Bush:[.47,.47],Ball:[.3,.3],Cone:[.32,.32],Bin:[.4,.36],BlueBin:[.4,.36],Crate:[.47,.50]}
const cell=(x,z)=>floor(x/11)*65536+floor(z/11)
const solids=new Set(['Bike','Bus','Car','Taxi','Tree','Bush','Fence','Architecture'])
const loose=new Set(['Ball','Cone','Crate'])
const empty=[]
// Route 87's original survey traces two narrow side streets in both directions.
// Replace those opposing segments with single swept turns at the junctions.
// Match the surveyed anchors before editing so a new Blender route is untouched.
function cleanRoutes(lanes){
 const p=lanes[87]
 if(p?.length!==1283||abs(p[515][0]-375.823)>.05||abs(p[1172][0]-320.984)>.05)return lanes
 const arc=(i,j,x,y,z)=>{
  const a=p[i],b=p[j],c=[x,y,z],mid=[]
  for(let k=1;k<12;k++){
   const t=k/12,u=1-t
   mid.push(a.map((v,l)=>u*u*v+2*u*t*c[l]+t*t*b[l]))
  }
  return mid
 }
 return {...lanes,87:[...p.slice(0,378),...Array.from({length:19},(_,i)=>
  p[377].map((v,k)=>v+(p[455][k]-v)*(i+1)/20)),...p.slice(455,516),...arc(515,646,371,3.275,-226),
  ...p.slice(646,1174),...arc(1173,1240,330,8.12,-523),...p.slice(1240)]}
}
// Occluded portions along surveyed pedestrian loops, in metres. Keyed by
// original length in cm to avoid applying these cuts to remeshed walks.
// Baked by node physics-test.cjs --survey against the exported solids.
const interruptions={
 98854:[343,345,539,540,551,561,579,580,671,673],
 29347:[181,183,265,267],
 92220:[51,52,63,71,110,160,280,282,366,368,864,896],
 72113:[10,11,31,32,69,70,200,201,232,242,251,257,319,321,474,475,604,666],
 35101:[196,209],72325:[331,333,402,404],73255:[474,479],
 15605:[53,54,75,106],31640:[205,206],16011:[24,76],
 82144:[43,65,229,231,266,270,306,319],
 159846:[617,633,642,652,772,831,1093,1094,1152,1153],
 37491:[324,328,356,359],34122:[287,296],29958:[128,131,159,161],
 25139:[188,189],177585:[947,957,1346,1352,1640,1662],
 22642:[8,59],39813:[89,99,171,221,268,290],17628:[84,86]
}
// Swap selected existing cars on bus-width circuits. No new stationary fleets.
function campusTraffic(rows,paths){
 const grouped=new Map()
 for(const row of rows){
  const id=row[5]
  if(id===undefined||row[0].startsWith('Walker')||id===30)continue
  if(!grouped.has(id))grouped.set(id,[])
  grouped.get(id).push(row)
 }
 for(const [id,list] of grouped){
  if(list.some(r=>r[0]==='Bus'))continue
  const n=Math.max(1,Math.round(paths[id].len/135))
  list.sort((a,b)=>a[6]-b[6])
  for(let i=0;i<n;i++){
   const r=list[Math.floor((i+.5)*list.length/n)]
   r[0]='Bus';r[7]=Math.min(5.8,r[7])
  }
 }
}
function pedestrianWalk(a){
 const len=a.path.len,cuts=interruptions[Math.round(len*100)]
 if(!cuts)return
 const sections=[]
 let total=0
 for(let i=1;i<cuts.length;i+=2){
  const start=cuts[i]+1.2,end=(cuts[i+1]??cuts[0]+len)-1.2
  if(end-start<12)continue
  sections.push({start,length:end-start})
  total+=end-start
 }
 let at=a.phase*total
 for(const section of sections){
  if(at<=section.length){a.walk={...section,at};return}
  at-=section.length
 }
}
function configure(a){
 const [w,l]=shape[a.kind]||[.265,.265]
 a.w=w;a.l=l;a.ext=hypot(w,l)
 a.road=!!(a.path&&!a.walker)
 a.bike=a.kind==='Bike'
 a.bus=a.kind==='Bus'
 a.prop=!a.mesh&&!a.path&&!solids.has(a.kind)
 a.pushable=loose.has(a.kind)
 a.x0=a.x;a.z0=a.z;a.y0=a.y;a.a0=a.angle
}
function span(a,s,c){
 return abs(c*a.c+s*a.s)*a.l+abs(c*a.s-s*a.c)*a.w
}
function collide(a,b,pad=0){
 const dx=a.x-b.x,dz=a.z-b.z
 if(abs(dx)>a.ext+b.ext+pad||abs(dz)>a.ext+b.ext+pad||abs(a.y-b.y)>2.35)return false
 // Separating axes of both bodies. This also covers parked bikes and benches.
 return abs(dx*a.s+dz*a.c)<a.l+span(b,a.s,a.c)+pad &&
 abs(dx*a.c-dz*a.s)<a.w+span(b,a.c,-a.s)+pad &&
 abs(dx*b.s+dz*b.c)<b.l+span(a,b.s,b.c)+pad &&
 abs(dx*b.c-dz*b.s)<b.w+span(a,b.c,-b.s)+pad
}
function pose(a,x,z,angle){
 a.x=x;a.z=z;a.s=sin(angle);a.c=cos(angle)
}
const queryBox=new Box3(),tri=new Triangle(),mid=new Vector3(),extent=new Vector3()
// Blender keeps the triangles of each window, railing and wall adjacent.
// Lazy bounds let narrow collision checks skip the distant parts of a large
// building without allocating a full spatial tree during startup.
const groups=new WeakMap(),block=96*3
function groupBounds(g,v,index){
 let bounds=groups.get(g)
 if(bounds)return bounds
 bounds=new Float32Array(Math.ceil(index.length/block)*6)
 for(let i=0,q=0;i<index.length;i+=block,q+=6){
  let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity
  const end=min(index.length,i+block)
  for(let j=i;j<end;j++){
   const a=index[j]*3,x=v[a],y=v[a+1],z=v[a+2]
   x0=min(x0,x);y0=min(y0,y);z0=min(z0,z)
   x1=max(x1,x);y1=max(y1,y);z1=max(z1,z)
  }
  bounds[q]=x0;bounds[q+1]=y0;bounds[q+2]=z0
  bounds[q+3]=x1;bounds[q+4]=y1;bounds[q+5]=z1
 }
 groups.set(g,bounds)
 return bounds
}
function hitsMesh(a,b){
 const mesh=b.mesh,g=mesh.userData&&mesh.userData.physicsGeometry?mesh.userData.physicsGeometry:mesh.geometry,box=g.boundingBox,dx=a.x-mesh.position.x,dz=a.z-mesh.position.z
 const low=a.y-mesh.position.y+.225,hi=low+(a.bus?2.15:a.cat?.47*a.catSize:a.pushable?.38:1.45)
 if(hi<box.min.y||low>box.max.y||dx<box.min.x-a.ext||dx>box.max.x+a.ext||dz<box.min.z-a.ext||dz>box.max.z+a.ext)return false
 const v=g.attributes.position.array,index=g.index.array
 mid.set(0,(hi+low)*.5,0);extent.set(a.w*2,hi-low,a.l*2);queryBox.setFromCenterAndSize(mid,extent)
 const point=(q,k)=>{let x=v[k]-dx,z=v[k+2]-dz;q.set(x*a.c-z*a.s,v[k+1],x*a.s+z*a.c)}
 const blocks=index.length>block*2?groupBounds(g,v,index):null
 for(let first=0,q=0;first<index.length;first+=block,q+=6){
  if(blocks&&(blocks[q]>dx+a.ext||blocks[q+1]>hi||blocks[q+2]>dz+a.ext||
    blocks[q+3]<dx-a.ext||blocks[q+4]<low||blocks[q+5]<dz-a.ext))continue
  const last=min(index.length,first+block)
  for(let i=first;i<last;i+=3){
  const j=index[i]*3,k=index[i+1]*3,l=index[i+2]*3
  if(max(v[j+1],v[k+1],v[l+1])<low||min(v[j+1],v[k+1],v[l+1])>hi||
    max(v[j],v[k],v[l])<dx-a.ext||min(v[j],v[k],v[l])>dx+a.ext||
    max(v[j+2],v[k+2],v[l+2])<dz-a.ext||min(v[j+2],v[k+2],v[l+2])>dz+a.ext)continue
  point(tri.a,j);point(tri.b,k);point(tri.c,l)
  if(queryBox.intersectsTriangle(tri))return true
  }
 }
 return false
}
function physics({items,dynamic,tiles,inside,height,follow:along,isLake=()=>false,stream=false}){
 const grid=new Map(),walls=new Map(),pushed=new Set(),rocking=new Set(),vehicles=[],controlled={kind:'player',angle:0}
 function follow(a,t){
  if(!a.walk){along(a,t);return}
  const {start,length,at}=a.walk
  const u=(at+t*a.rate)%(2*length),d=min(u,2*length-u)
  const phase=a.phase
  // Slow at each end while rotating the pedestrian, avoiding a 180° snap.
  const near=min(d,length-d),bend=max(0,1-near/.53)
  const dist=d+(d<length*.5?1:-1)*bend*bend*.265
  a.phase=((start+dist)%a.path.len)/a.path.len
  along(a,0)
  a.phase=phase
  const turn=(d<length*.5?-1:1)*bend*.5
  a.angle+=Math.PI*(u<length?turn:1-turn)
  a.stride=phase*26+t*a.rate*4.66
 }
 for(const a of dynamic){
  if(!a.walker)continue
  pedestrianWalk(a)
  follow(a,0)
 }
 const insert=(m,key,a)=>{let list=m.get(key);if(!list)m.set(key,list=[]);list.push(a)}
 const register=a=>{
  const k=cell(a.x,a.z)
  if(a.bucket===k)return
  if(a.bucket!==undefined){let g=grid.get(a.bucket);g.splice(g.indexOf(a),1)}
  a.bucket=k;insert(grid,k,a)
 }
 function build(a){
  if(!a.mesh){configure(a);pose(a,a.x,a.z,a.angle||0);register(a);if(a.bus||a.bike)vehicles.push(a);return}
  const b=a.mesh.geometry.boundingBox,o=a.mesh.position
  for(let i=floor((b.min.x+o.x)/11);i<=floor((b.max.x+o.x)/11);i++)
   for(let j=floor((b.min.z+o.z)/11);j<=floor((b.max.z+o.z)/11);j++)insert(walls,i*65536+j,a)
 }
 for(const a of items)build(a)
 for(const mesh of tiles)if(mesh.userData.protected)build({mesh})
 let riding=null,mode=0
 function visible(a){
  if(a.gone||a.virtual||a.dormant)return false
  if(mode===2)return true
  if(a.prop||a.fall)return false
  if(a.bike)return mode===0&&a.usable
  return true
 }
 // Keep one rideable bike per curb cell away from the gate.
 const bays=new Set()
 for(const a of vehicles)if(a.bike){
  const k=cell(a.x,a.z)
  a.usable=!bays.has(k)||hypot(a.x+620.3,a.z-613.8)<48
  bays.add(k)
 }
 function border(a){
  for(let k of [-a.l,a.l])for(let q of [-a.w,a.w])
   if(!inside(a.x+a.s*k+a.c*q,a.z+a.c*k-a.s*q))return true
  return false
 }
 let visit=0
 function obstacle(a,ignore=null,traffic=false,pad=0,filter=null){
  visit++
  const reach=a.ext+4+pad
  if(!traffic&&border(a))return a
  for(let i=floor((a.x-reach)/11);i<=floor((a.x+reach)/11);i++)
   for(let j=floor((a.z-reach)/11);j<=floor((a.z+reach)/11);j++){
    const k=i*65536+j
    for(const b of grid.get(k)||empty){
     if(a===b||b===ignore||!visible(b)||b.fall)continue
     if(traffic&&!(b.path||b.bike||b.bus||b.pushable))continue
     if(filter&&!filter(b))continue
     if(collide(a,b,pad))return b
    }
    if(!traffic)for(const b of walls.get(k)||empty){
     if(b.checkedAt===visit)continue
     b.checkedAt=visit
     if(!b.gone&&!b.fall&&hitsMesh(a,b))return b
    }
   }
  return null
 }
 let catSize=1
 function person(x,y,z){
  controlled.w=controlled.l=mode===1?.195*catSize:.34;controlled.cat=mode===1;controlled.catSize=catSize
  controlled.ext=controlled.w*1.415;controlled.y=y;pose(controlled,x,z,0)
  return controlled
 }
 // Query the lake footprint first, raycast only where a deck may span water.
 function wet(x,z){
  return isLake(x,z)&&isLake(x,z,height(x,z))
 }
 function overhang(a){
  for(let end of [-a.l,a.l]){
   const x=a.x+a.s*end,z=a.z+a.c*end
   if(wet(x,z)||wet(x+a.w*a.c,z-a.w*a.s)||wet(x-a.w*a.c,z+a.w*a.s))return true
  }
  return false
 }
 function settle(p){
  if(mode===2)return true
  // After changing out of mouth mode, the old position may be inside a wall,
  // a parked car or a lake. Try nearby ground before falling back to the gate.
  const locate=(x,z)=>{
   if(!inside(x,z))return false
   const y=height(x,z)
   if(y< -60||isLake(x,z,y)||obstacle(person(x,y,z)))return false
   p.set(x,y+.025,z);return true
  }
  if(locate(p.x,p.z))return true
  for(const r of [.5,1,1.5,2,3,4,6,8,11,15,21,29,39,52,68,86]){
   const count=min(32,8+Math.ceil(2*r))
   for(let i=0;i<count;i++){
    const angle=i*Math.PI*2/count
    if(locate(p.x+r*sin(angle),p.z+r*cos(angle)))return true
   }
  }
  return false
 }
 function attempt(a,x,z,angle,speed=0){
  const oldX=a.x,oldZ=a.z,s=a.s,c=a.c
  const y=height(x,z)
  if(y< -60||abs(y-a.y)>(a.bus||a.bike?.83:1.1)||isLake(x,z,y))return false
  pose(a,x,z,angle)
  const hit=(a.bus||a.bike)&&overhang(a)?a:obstacle(a)
  if(hit?.bike&&hit!==a&&hit!==riding&&!rocking.has(hit)){
   const side=(x-oldX)*hit.c-(z-oldZ)*hit.s
   hit.kick=(side>0?-1:1)*(.13+min(.1,abs(speed)*.014))
   hit.rockTime=0;rocking.add(hit)
  }
  if(hit&&hit.pushable&&hit!==a&&!a.pushable){
   const len=hypot(x-oldX,z-oldZ)||1
   hit.vx=(x-oldX)/len*max(2.6,abs(speed)*.88);hit.vz=(z-oldZ)/len*max(2.6,abs(speed)*.88)
   pushed.add(hit)
  }
  if(hit){Object.assign(a,{x:oldX,z:oldZ,s,c});return false}
  a.y=y+(a===controlled?.025:.018)
  return true
 }
 function step(p,dx,dz){
  const a=person(p.x,p.y,p.z),n=max(1,Math.ceil(hypot(dx,dz)/.22))
  dx/=n;dz/=n
  for(let i=0;i<n;i++){
   if(attempt(a,a.x+dx,a.z+dz,0))continue
   if(dx&&attempt(a,a.x+dx,a.z,0))continue
   if(dz&&attempt(a,a.x,a.z+dz,0))continue
   break
  }
  if(a.x===p.x&&a.z===p.z)return false
  p.set(a.x,a.y,a.z);return true
 }
 function nearest(p){
  if(mode!==0)return null
  let best=null,d=3.05
  for(const a of vehicles){
   if(!visible(a)||a.fall||abs(a.y-p.y)>1.55)continue
   const x=p.x-a.x,z=p.z-a.z
   if(abs(x)>7||abs(z)>7)continue
   const len=hypot(max(0,abs(x*a.s+z*a.c)-a.l),max(0,abs(x*a.c-z*a.s)-a.w))
   if(len<d){best=a;d=len}
  }
  return best
 }
 function enter(a){
  riding=a;a.parked=true;a.speed=0;a.stride=a.stride||0;a.slope=0
  rocking.delete(a);a.sway=0
 }
 function exit(p,forced=false){
  if(!riding)return true
  const a=riding
  if(!forced){
   let free=false
   search:for(const extra of [.7,1.05,1.65,2.4])for(const s of [-1,1])for(const t of [0,.58,-.58,1,-1]){
    const x=a.x+s*a.c*(a.w+extra)+a.s*a.l*t,z=a.z-s*a.s*(a.w+extra)+a.c*a.l*t
    const y=height(x,z)
    if(y< -60||abs(y-p.y)>1.25||isLake(x,z,y)||obstacle(person(x,y,z)))continue
    p.set(x,y+.025,z);free=true;break search
   }
   if(!free)return false
  }
  a.speed=0;riding=null;return true
 }
 function drive(p,dt,f,r,brake){
  const a=riding,bike=a.bike
  let v=a.speed
  const target=brake?0:f>0?(bike?8.6:13):f<0?(bike?-2:-4.2):0
  const change=(brake?24:v*f<0?13:f?5.7:bike?2.8:3.65)*dt
  v+=max(-change,min(change,target-v))
  const n=max(1,Math.ceil(abs(v*dt)/.16))
  let length=0
  for(let i=0;i<n;i++){
   const ds=v*dt/n,angle=a.angle-r*ds*(bike?.49:.207)/(1+abs(v)*.092)
   if(!attempt(a,a.x+sin(angle)*ds,a.z+cos(angle)*ds,angle,v)){
    v=0;break
   }
   a.angle=angle;length+=ds
  }
  a.speed=v;a.stride+=length/(bike?.34:.37);register(a)
  if(length){
   const k=bike?.63:2.15
   const slope=Math.atan2(height(a.x+k*a.s,a.z+k*a.c)-height(a.x-k*a.s,a.z-k*a.c),2*k)
   a.slope+=(max(-.15,min(.15,slope))-a.slope)*(1-Math.exp(-dt*12))
  }
  p.set(a.x,a.y,a.z)
 }
 // Distant traffic retains a phase on its route. Only nearby vehicles join
 // the collision grid or get per-frame transforms. Teleport refreshes it immediately.
 let sweep=0,anchorX=Infinity,anchorZ=Infinity
 function refresh(p,dt){
  const jumped=hypot(p.x-anchorX,p.z-anchorZ)>48
  sweep-=dt
  if(!jumped&&sweep>0)return
  sweep=.4;anchorX=p.x;anchorZ=p.z
  for(const a of dynamic){
   if(!a.road||a.parked||a.fall||a.gone)continue
   if(a.virtual){
    follow(a,a.elapsed||0);pose(a,a.x,a.z,a.angle)
    if(hypot(a.x-p.x,a.z-p.z)>225)continue
    if(hypot(a.x-p.x,a.z-p.z)<5||obstacle(a,null,true,.12))continue
    a.virtual=false;register(a)
   }else if(hypot(a.x-p.x,a.z-p.z)>260){
    a.virtual=true
    if(a.bucket!==undefined){
     const group=grid.get(a.bucket)
     group.splice(group.indexOf(a),1);a.bucket=undefined
    }
   }
  }
 }
 function freeGround(x,z,y,margin=.48){
  if(!inside(x,z)||y< -60||isLake(x,z,y))return false
  return !obstacle({x,y,z,w:margin,l:margin,ext:margin*1.42,s:0,c:1,cat:true,catSize})
 }
 function dispatch(p,bus,spots){
  const cost=([x,y,z,angle,shoulder])=>hypot(x-p.x,z-p.z)+abs(y-p.y)*1.7+shoulder*10
  const options=spots.filter(([x,y,z])=>hypot(x-p.x,z-p.z)<235).sort((a,b)=>cost(a)-cost(b))
  for(const [x,y,z,angle] of options){
   if(hypot(x-p.x,z-p.z)<5.3)continue
   const s=sin(angle),c=cos(angle)
   const probe={x,y,z,s,c,w:1.22,l:3.45,ext:3.7,bus:true}
   if(obstacle(probe,bus,false,.24)||overhang(probe))continue
   if(![-1,1].some(k=>{
    const u=x+c*k*2,v=z-s*k*2,h=height(u,v)
    return abs(h-y)<.6&&freeGround(u,v,h)
   }))continue
   Object.assign(bus,{angle,y,dormant:false,parked:true,speed:0,stride:0,slope:0})
   pose(bus,x,z,angle);register(bus)
   return bus
  }
 }
 // Pedestrians share walkways: they sidestep and keep walking past other
 // pedestrians and moving vehicles instead of deadlocking head-on.
 const skipTraffic=()=>false
 const walkerSoft=b=>!b.walker&&!b.path
 const crowdNear=b=>b.walker||!!b.path
 function traffic(dt,p,noPlayer=false){
  if(stream)refresh(p,dt)
  if(!dt)return
  for(const a of rocking){
   a.rockTime+=dt
   if(a.rockTime>.95||a.gone||a.fall){
    rocking.delete(a);a.sway=0;continue
   }
   a.sway=a.kick*sin(a.rockTime*18)*Math.exp(-a.rockTime*4.6)
  }
  const player=mode!==2&&!riding&&!noPlayer?person(p.x,p.y,p.z):null
  for(const a of dynamic){
   if(a.gone||a.fall||a.parked)continue
   if(a.virtual){a.elapsed=(a.elapsed||0)+dt;continue}
   const time=a.elapsed||0,x=a.x,z=a.z,y=a.y,angle=a.angle,slope=a.slope,stride=a.stride
   const near=a.walker?.85:.6
   let pace=min(1,(a.pace??1)+dt*.85)
   const ghost=(a.ghost||0)>0
   const soft=a.walker?walkerSoft:null
   // Advance a short distance to check the occupied space ahead. Never catch up after a stop.
   follow(a,time+dt*pace+near/a.rate);pose(a,a.x,a.z,a.angle)
   const playerHit=!!(player&&collide(a,player,.14))
   const stop=playerHit||obstacle(a,null,true,.045,ghost?skipTraffic:soft)
   let wait=a.waitT||0
   if(stop&&!ghost)pace=max(0,pace-dt*4.4)
   if(stop&&!playerHit&&!ghost){
    // After waiting too long at a crossing, creep past briefly so traffic never freezes forever.
    wait+=dt
    if(wait>2.8){wait=0;a.ghost=1.8;pace=max(pace,.32)}
   }
   if(a.walker)a.pass=!ghost&&obstacle(a,null,true,.38,crowdNear)?1.45:max(0,(a.pass||0)-dt)
   follow(a,time+dt*pace);pose(a,a.x,a.z,a.angle)
   if(a.walker){
    // Meet other students on the right, keeping the full body on dry ground.
    const side=a.side||0,target=a.pass?.78:0
    const delta=side+min(dt*.96,max(-dt*.8,target-side))
    if(delta||side){
     const cx=a.x,cz=a.z
     for(const k of [delta,side,0]){
      a.x=cx-a.c*k;a.z=cz+a.s*k
      // The baked lane gives the centre height. A small lateral offset does
      // not warrant a terrain raycast for every distant pedestrian.
      if(isLake(a.x,a.z,a.y)||obstacle(a,null,false,0,walkerSoft))continue
      a.side=k;break
     }
    }
   }
   const grazing=(a.ghost||0)>0
   const finalPlayer=player&&collide(a,player,.055)
   if(finalPlayer||obstacle(a,null,true,.012,grazing?skipTraffic:soft)){
    pose(a,x,z,angle);Object.assign(a,{y,angle,slope,stride,pace:0})
    if(!finalPlayer&&!grazing){
     // Thin static obstacles can sit between current pos and the look-ahead sample.
     wait+=dt
     if(wait>1.6){wait=0;a.ghost=1.8;a.pace=Math.max(.22,pace)}
    }
    a.waitT=wait
    continue
   }
   a.waitT=0
   if(grazing)a.ghost=max(0,a.ghost-dt)
   a.elapsed=time+dt*pace;a.pace=pace
   register(a)
  }
  for(const a of pushed){
   if(a.fall||a.gone||hypot(a.vx,a.vz)<.1){pushed.delete(a);continue}
   const n=Math.ceil(dt*hypot(a.vx,a.vz)/.14)
   for(let i=0;i<n;i++){
    if(!attempt(a,a.x+a.vx*dt/n,a.z+a.vz*dt/n,a.angle)){a.vx=a.vz=0;break}
   }
   a.roll=(a.roll||0)+dt*hypot(a.vx,a.vz)*2.7
   a.vx*=Math.exp(-dt*3);a.vz*=Math.exp(-dt*3);register(a)
  }
 }
 function reset(){
  riding=null;pushed.clear();rocking.clear();sweep=0
  for(let a of items){
   if(!a.path&&!a.bike&&!a.bus&&!a.pushable)continue
   if(a.service)a.dormant=true
   Object.assign(a,{virtual:false,elapsed:0,pace:1,parked:false,speed:0,stride:0,slope:0,roll:0,sway:0,vx:0,vz:0,side:0,pass:0,waitT:0,ghost:0})
   if(a.path)follow(a,0)
   else Object.assign(a,{x:a.x0,z:a.z0,y:a.y0,angle:a.a0})
   pose(a,a.x,a.z,a.angle);register(a)
  }
 }
 return {dispatch,freeGround,setCatSize:v=>catSize=v,step,nearest,enter,exit,drive,traffic,reset,visible,obstacle,settle,mode:i=>mode=i}
}

api.invalidatePhysicsGeometry=g=>{try{groups.delete(g)}catch(e){}}
Object.assign(api,{cleanRoutes,physics,campusTraffic})
})(globalThis.Yushi,globalThis.THREE)
