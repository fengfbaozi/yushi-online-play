;(function(api,T){
'use strict'
const {url}=api
const $=name=>document.getElementById(name),clamp=(n,l,h)=>Math.min(h,Math.max(l,n))
const major=['图书馆','新校门','知行楼','新田径场','东南门','玉兰湖','桃园3栋','旧田径场','天南湖','王力湖','挂榜食府','新民楼','孔子广场','兰园5栋','彩虹桥','育师广场','清源楼','师院体育馆','大学生活动中心','菜鸟驿站','荔园1栋','静荷园']
function atlas({map,points,player,boundary,resetKeys,jump,ride,buses,callBus,notify,mode}){
 const dialog=$('atlas'),cv=$('campusMap'),g=cv.getContext('2d'),art=new Image()
 const dorm=name=>/园\d+栋$/.test(name)
 const building=name=>/楼|馆|阁|轩|院|公寓|食府|驿站|中心|演示厅|孵化园|温室/.test(name)
 const rank=name=>major.includes(name)?major.indexOf(name):building(name)?100:dorm(name)?110:120
 const ordered=[...points].sort(([a],[b])=>rank(a)-rank(b))
 let w,h,x0,z0,scale,zoom,base,labels=[],pointer=new Map(),moved=false,endTimer,ratio
 const coords=([x,z])=>[(x-x0)*scale+w/2,(z-z0)*scale+h/2]
 const inverse=([x,y])=>[(x-w/2)/scale+x0,(y-h/2)/scale+z0]
 const pos=e=>{const b=cv.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]}
 const text=()=>(mode()!==0?'点击地图传送 · 奶娃模式可叫车':ride()?'传送会自动下车，车辆留在原地':'点击校内任意位置，传送到附近安全道路')
 const hint=s=>{clearTimeout(endTimer);$('mapHint').textContent=s||text();if(s)endTimer=setTimeout(()=>hint(),2300)}
 function close(){
  if(!dialog.open)return
  dialog.close();pointer.clear();resetKeys();$('openMap').blur()
 }
 function show(){
  if(dialog.open){close();return}
  if(!$('loading').hidden)return
  resetKeys();$('arrival').hidden=true
  zoom=1;x0=-42;z0=-24;hint();$('here').textContent='我在'+$('loc').textContent
  $('callBus').disabled=!!ride()||mode()!==0
  $('callBus').title=ride()?'请先下车':mode()!==0?'奶娃模式可呼叫校车':'在附近道路呼叫一辆校车'
  dialog.showModal();resize()
  if(!art.src)art.src=url('atlas.webp')
 }
 function resize(){
  if(!dialog.open)return
  w=cv.clientWidth;h=cv.clientHeight
  ratio=Math.min(2,window.devicePixelRatio||1)
  cv.width=w*ratio;cv.height=h*ratio;g.setTransform(ratio,0,0,ratio,0,0)
  base=Math.min((w-44)/1745,(h-46)/1445)
  scale=base*zoom;draw()
 }
 function draw(){
  if(!dialog.open)return
  x0=clamp(x0,-950,880);z0=clamp(z0,-765,723)
  const [left,top]=coords([-1000,-1000]),side=scale*2000
  const tex=art.naturalWidth?art:map
  g.fillStyle='#cfeadc';g.fillRect(0,0,w,h)
  g.drawImage(tex,left,top,side,side)
  // Blend the forest into the margins outside the surveyed campus.
  function fade(x,y,dx,dy){
   const grad=g.createLinearGradient(x,y,x+dx,y+dy)
   grad.addColorStop(0,'#cfeadc');grad.addColorStop(1,'#cfeadc00')
   g.fillStyle=grad
   g.fillRect(x,y,dx||side,dy||side)
  }
  fade(left,top,side*.038,0);fade(left+side,top,-side*.077,0)
  fade(left,top,0,side*.115);fade(left,top+side,0,-side*.14)
  const haze=g.createRadialGradient(w*.5,h*.5,0,w*.5,h*.5,Math.hypot(w,h)*.5)
  haze.addColorStop(.65,'#fbfff400');haze.addColorStop(1,'#f9ffef99')
  g.fillStyle=haze;g.fillRect(0,0,w,h)
  g.save()
  g.beginPath();for(const v of boundary)g.lineTo(...coords(v))
  g.closePath();g.strokeStyle='#448a8077';g.lineWidth=1.5;g.setLineDash([4,5]);g.stroke()
  g.restore()
  function bubble(x,y,r,colour){
   g.fillStyle=colour;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()
  }
  const [px,py]=coords([player.position.x,player.position.z])
  const busy=[[px-23,py-23,px+23,py+23],[w-65,h-160,w,h],[0,0,66,79]]
  if(w>560)busy.push([0,h-48,132,h])
  labels=[];g.textAlign='center';g.textBaseline='middle'
  const small=w<580||h<410
  const f=small?11:14
  for(const [name,x,z] of ordered){
   const [u,v]=coords([x,z])
   if(u<8||v<8||u>w-8||v>h-8)continue
   const feature=major.includes(name)
   // Show individual dormitories once adjacent rows can be told apart.
   const detail=scale*(small?1.23:1)
   if(!feature&&detail<(building(name)?.52:dorm(name)?.95:.78))continue
   const size=feature?f:f-1
   g.font='700 '+size+'px "Microsoft YaHei",sans-serif'
   const length=g.measureText(name).width+16,hh=size+10
   const free=([l,t,r,b])=>l>=4&&t>=4&&r<=w-4&&b<=h-4&&
    !busy.some(([x1,y1,x2,y2])=>l<x2+4&&t<y2+4&&r>x1-4&&b>y1-4)
   // Shift the label, never the destination. At overview scale reserve
   // space for the major landmarks and the player's own position.
   const offsets=[[0,0]]
   if(detail>=.7||Math.hypot(u-px,v-py)<23){
    const gap=hh/2+30,side=length/2+29
    offsets.push([0,-gap],[0,gap],[side,0],[-side,0])
   }
   let rect,tx,ty
   for(const [dx,dy] of offsets){
    tx=u+dx;ty=v+dy
    const box=[tx-length/2,ty-hh/2,tx+length/2,ty+hh/2]
    if(free(box)){rect=box;break}
   }
   if(!rect)continue
   if(tx!==u||ty!==v){
    const gap=Math.hypot(u-px,v-py)<23?22:0
    g.strokeStyle='#33796dbb';g.lineWidth=1.35;g.beginPath()
    g.moveTo(u+Math.sign(tx-u)*gap,v+Math.sign(ty-v)*gap)
    g.lineTo(clamp(u,rect[0],rect[2]),clamp(v,rect[1],rect[3]));g.stroke()
    if(!gap)bubble(u,v,2.6,'#237368')
   }
   busy.push(rect);labels.push({rect,x,z,name})
   const lake=/湖|池|桥/.test(name)
   g.fillStyle=lake?'#e9fcffff':feature?'#fffdf2f7':'#ffffffe0'
   g.beginPath();g.roundRect(rect[0],rect[1],length,hh,hh/2)
   g.shadowColor='#307b7252';g.shadowBlur=6;g.shadowOffsetY=2;g.fill();g.shadowColor='transparent'
   g.fillStyle=lake?'#157897':feature?'#1b5759':'#527069'
   g.fillText(name,tx,ty+.5)
  }
  // Keep the overview legible. Nearby real vehicles win over route estimates.
  const pins=[]
  const radius=small?8:zoom>1.6?12:10
  let count=0
  for(const b of buses().sort((a,b)=>Number(!!b.called)-Number(!!a.called)||Number(a.virtual)-Number(b.virtual))){
   const [x,y]=coords([b.x,b.z])
   if(x<radius||x>w-radius||y<radius||y>h-radius)continue
   if(!b.called&&(busy.some(([l,t,r,d])=>x>l-radius&&x<r+radius&&y>t-radius&&y<d+radius)||pins.some(([a,c])=>Math.hypot(a-x,c-y)<radius*2.8)))continue
   if(b.called&&Math.hypot(x-px,y-py)<25)continue
   api.busPin(g,x,y,radius,b.called,b.virtual);pins.push([x,y]);count++
  }
  cv.dataset.buses=count
  g.save();g.translate(px,py)
  bubble(0,0,22,'#f79a2d55');bubble(0,0,16,'#fffefa');bubble(0,0,13,'#1f5964')
  g.rotate(Math.atan2(Math.sin(player.rotation.y),-Math.cos(player.rotation.y)))
  g.fillStyle='#ffdc56';g.beginPath();g.moveTo(0,-11);g.lineTo(8,8);g.lineTo(0,4.5);g.lineTo(-8,8);g.closePath();g.fill()
  g.restore()
  g.font='bold 13px Arial';g.fillStyle='#25636a';g.fillText('N',34,18)
  g.beginPath();g.moveTo(34,27);g.lineTo(43,52);g.lineTo(34,47);g.lineTo(25,52);g.closePath();g.fill()
  g.fillStyle='white';g.beginPath();g.moveTo(34,28);g.lineTo(41,50);g.lineTo(34,46);g.fill()
  if(w>560){
   const meters=[500,200,100,50,25,10].find(n=>n*scale<=100)||10
   const end=24+meters*scale
   g.fillStyle=g.strokeStyle='#245f64';g.lineWidth=1.6
   g.beginPath();g.moveTo(24,h-22);g.lineTo(24,h-17);g.lineTo(end,h-17);g.lineTo(end,h-22);g.stroke()
   g.font='bold 12px Arial';g.fillText(meters+' m',(end+24)/2,h-31)
  }
 }
 function magnify(m,at=[w/2,h/2]){
  const [x,z]=inverse(at)
  zoom=clamp(zoom*m,1,Math.max(6,2.45/base));scale=base*zoom
  x0=x-(at[0]-w/2)/scale;z0=z-(at[1]-h/2)/scale
  if(zoom<=1){x0=-42;z0=-24}
  draw()
 }
 function travel(pt){
  const label=labels.find(({rect:[a,b,c,d]})=>pt[0]>=a&&pt[0]<=c&&pt[1]>=b&&pt[1]<=d)
  const [x,z]=label?[label.x,label.z]:inverse(pt)
  if(!jump(x,z))return hint('这里无法落脚，请选择校界内的道路或地标')
  close()
  let name=label?.name
  if(!name){
   const dist=q=>(q[1]-x)**2+(q[2]-z)**2
   name=points.reduce((a,b)=>dist(a)<dist(b)?a:b)[0]
  }
  notify('已到达 · '+name+'附近',1600)
 }
 cv.onwheel=e=>{e.preventDefault();magnify(Math.exp(clamp(-e.deltaY,-240,240)*.0016),pos(e))}
 cv.onpointerdown=e=>{
  if(e.button!==0)return
  cv.setPointerCapture(e.pointerId)
  pointer.set(e.pointerId,pos(e));moved=pointer.size>1
 }
 cv.onpointermove=e=>{
  const prev=pointer.get(e.pointerId)
  if(!prev)return
  const next=pos(e),dx=next[0]-prev[0],dy=next[1]-prev[1]
  if(!moved&&Math.hypot(dx,dy)<5)return
  moved=true
  if(pointer.size===2){
   const other=Array.from(pointer.values()).find(v=>v!==prev)
   const gap=p=>Math.max(6,Math.hypot(p[0]-other[0],p[1]-other[1]))
   magnify(gap(next)/gap(prev),[(other[0]+prev[0])/2,(other[1]+prev[1])/2])
  }else if(zoom>1){x0-=dx/scale;z0-=dy/scale;draw()}
  pointer.set(e.pointerId,next)
 }
 cv.onpointerup=e=>{
  if(!pointer.has(e.pointerId))return
  pointer.delete(e.pointerId)
  if(!moved&&!pointer.size)travel(pos(e))
 }
 cv.onlostpointercapture=e=>pointer.delete(e.pointerId)
 $('callBus').onclick=()=>{
  const message=callBus()
  if(message)hint(message)
  else close()
 }
 $('mapPlus').onclick=()=>magnify(1.5)
 $('mapMinus').onclick=()=>magnify(1/1.5)
 $('mapFocus').onclick=()=>{zoom=Math.max(2.35,1.22/base);scale=base*zoom;x0=player.position.x;z0=player.position.z;draw()}
 art.onload=draw
 art.onerror=()=>hint('插画加载失败，已切换至基础地图')
 $('openMap').onclick=show;$('closeMap').onclick=close
 dialog.oncancel=e=>{e.preventDefault();close()}
 dialog.onclick=e=>{if(e.target===dialog)close()}
 window.addEventListener('resize',resize)
 return {show,close}
}

Object.assign(api,{atlas})
})(globalThis.Yushi,globalThis.THREE)
