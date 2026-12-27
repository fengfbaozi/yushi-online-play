/* Rebuild after editing game sources, using only the audited release inputs. */
const fs=require('node:fs'),{sources,styles}=require('./game/entry.json')
const read=file=>fs.readFileSync('game/'+file,'utf8').replace(/\r\n/g,'\n')
const write=(file,text)=>fs.writeFileSync(file,text.trimEnd()+'\n')
const startup={}
for(const name of ['points.json','roads.json','district-rails.json','chunks/index.json','chunks/sample.json',...fs.readdirSync('game/local-data/mobile').filter(f=>/^[a-z-]+\.webp\.js$/.test(f)).map(f=>'mobile/'+f.slice(0,-3))]){
 const record=read('local-data/'+name+'.js').trim()
 if(!record.startsWith('Yushi.accept(document.currentScript,'))throw Error(name)
 startup[name]=JSON.parse(record.slice('Yushi.accept(document.currentScript,'.length,-1))
}
write('game/start.css',styles.map(read).join('\n'))
write('game/start.js',sources.map(name=>(name==='main.js'?'Yushi.startup='+JSON.stringify(startup)+';\n':'')+read(name)).join('\n;\n'))
const files=['index.html','credits.txt','LICENSE.md','game/start.js','game/start.css',...['gate.webp','alipay.png','wechat.png','light.webp','atlas.webp','laugh.mp3','meow.mp3','local-data/three-license.txt','local-data/combat-tank.glb.js','local-data/combat-plane.glb.js'].map(f=>'game/'+f)]
for(const folder of ['fast','chunks','textures']){
 const dir='game/local-data/'+folder+'/'
 for(const file of fs.readdirSync(dir).sort()){
  if(!/^[a-z0-9.-]+\.(bin|gz-\d+|glb-\d+|webp)\.js$/.test(file))continue
  files.push(dir+file)
 }
}
const out='game/local-data/bytes/'
fs.mkdirSync(out,{recursive:true})
for(const file of files.filter(f=>f.startsWith('game/local-data/fast/'))){
 const text=fs.readFileSync(file,'utf8').trim()
 const bytes=Buffer.from(JSON.parse(text.slice('Yushi.accept(document.currentScript,'.length,-1)),'base64')
 fs.writeFileSync(out+file.split('/').pop().slice(0,-3)+'.bin',bytes)
}
write('files.json',JSON.stringify(files,null,2))
console.log(files.length,files.reduce((n,f)=>n+fs.statSync(f).size,0))
const early=[read('assets.js'),read('packs.js'),`
Yushi.begin()
if(!Yushi.lite){
 const gate=Yushi.data('chunks/sample-74.bin')
 gate.catch(()=>{})
 Yushi.gate=gate
}`].join('\n;\n')
const html=fs.readFileSync('index.html','utf8')
write('index.html',html.replace(/<!-- early-start -->[\s\S]*?<!-- early-end -->/,()=>`<!-- early-start -->
<script>
${early}
</script>
<!-- early-end -->`))
