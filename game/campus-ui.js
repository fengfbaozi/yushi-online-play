;(function(api){
'use strict'
const lines=[
 '听说挂榜山的生煎包很好吃呢','今天的风，适合骑一辆小黄车','去王力湖边，看看云有没有掉进水里','猫咪同学，请收好你的尾巴',
 '食堂窗口前，选择困难症又犯了','下一站，名字最好听的那座桥','早八的闹钟，能不能也被吞掉？','绕操场一圈，烦恼就少一圈',
 '谁把夏天藏在荔枝林里了？','图书馆里，翻书也要轻轻的','给今天的蓝天留一张照片吧','沿着树影走，能走到哪儿呢？',
 '听说集齐八根猫条会长成大猫','走累了？打开地图叫辆校车吧','猫咪的早八，是早上八点睡觉','去新校门，拍张迟到的入学照',
 '下一节课，在彩虹桥上看风景','今天的步数，奶娃替你走啦','在玉兰湖边，给自己放五分钟假','你发现藏在树影里的单车了吗？',
 '今天也想坐校车的最后一排','一只猫路过，带走了全班的目光','晚饭吃什么？先去挂榜食府逛逛','操场边的风，比冲刺快一点',
 '把课表翻到周末那一页','如果迷路了，就当在发现新风景','校车靠站，请带好你的快乐','同学，借过一下，猫条快跑啦',
 '听说在桥上许愿，要先吹一会儿风','奶娃今天没有迟到，只是绕了远路','从知行楼出发，下一站去哪儿？','一人一车，去找最长的树荫',
 '今天的必修课，叫好好散步','照片里装得下几栋教学楼？','哪一条路，藏着你最熟悉的玉师？','猫咪认真巡逻中，报酬是猫条',
 '在读书广场，等一个一起散步的人','校园这么大，慢一点也没关系','小黄车的车筐，装得下一整个晴天','去找找看，哪里能同时看见桥和云？'
]
function notices(){
 const line=document.getElementById('newsText'),arrival=document.getElementById('arrival')
 let timer,bag=[]
 function rotate(){
  if(document.hidden||document.getElementById('atlas').open)return
  if(!bag.length){
   bag=[...lines]
   for(let i=bag.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[bag[i],bag[j]]=[bag[j],bag[i]]
   }
   if(bag.at(-1)===line.textContent)bag.unshift(bag.pop())
  }
  line.textContent=bag.pop()
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
   line.animate([{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:500})
 }
 rotate();setInterval(rotate,9500)
 return (message,ms=3400)=>{
  clearTimeout(timer);arrival.textContent=message;arrival.hidden=false
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
   arrival.animate([{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0',offset:.12},{opacity:1,offset:.83},{opacity:0,translate:'0 -8px'}],{duration:ms})
  timer=setTimeout(()=>arrival.hidden=true,ms)
 }
}
function busPin(g,x,y,r,called=false,virtual=false){
 g.save();g.translate(x,y);g.scale(r/12,r/12)
 if(called){g.fillStyle='#ffce44a0';g.beginPath();g.arc(0,0,16,0,7);g.fill()}
 g.fillStyle=called?'#ed9624':virtual?'#58a99a':'#008b76'
 g.strokeStyle='#fff';g.lineWidth=1.8;g.beginPath();g.arc(0,0,11,0,7);g.fill();g.stroke()
 g.lineWidth=1.45;g.beginPath();g.roundRect(-5,-6,10,11,2);g.stroke()
 g.fillStyle='#fff';g.fillRect(-5,0,10,1.5);g.fillRect(-4,5,2,2);g.fillRect(2,5,2,2)
 g.fillRect(-3.6,2.4,1.7,1.5);g.fillRect(1.9,2.4,1.7,1.5)
 g.restore()
}
Object.assign(api,{busPin,notices})
})(globalThis.Yushi,globalThis.THREE)

