/* Rebuild after editing game sources, using only the audited release inputs. */
const fs=require('node:fs'),{sources,styles}=require('./game/entry.json')
const read=file=>fs.readFileSync('game/'+file,'utf8').replace(/\r\n/g,'\n')
const write=(file,text)=>fs.writeFileSync(file,text.trimEnd()+'\n')
const startup={}
for(const name of ['points.json','roads.json','district-rails.json','chunks/index.json','chunks/sample.json','chunks/sample-74.bin',...fs.readdirSync('game/local-data/mobile').filter(f=>/^[a-z-]+\.webp\.js$/.test(f)).map(f=>'mobile/'+f.slice(0,-3))]){
 const record=read('local-data/'+name+'.js').trim()
 if(!record.startsWith('Yushi.accept(document.currentScript,'))throw Error(name)
 startup[name]=JSON.parse(record.slice('Yushi.accept(document.currentScript,'.length,-1))
}
write('game/start.css',styles.map(read).join('\n'))
write('game/start.js',sources.map(name=>(name==='main.js'?'Yushi.startup='+JSON.stringify(startup)+';\n':'')+read(name)).join('\n;\n'))
const files=['index.html','credits.txt','game/start.js','game/start.css',...['gate.webp','light.webp','atlas.webp','laugh.mp3','meow.mp3','local-data/three-license.txt'].map(f=>'game/'+f)]
for(const folder of ['fast','chunks','textures']){
 const dir='game/local-data/'+folder+'/'
 for(const file of fs.readdirSync(dir).sort()){
  if(!/^[a-z0-9.-]+\.(bin|gz-\d+|glb-\d+|webp)\.js$/.test(file)||file==='sample-74.bin.js')continue
  files.push(dir+file)
 }
}
write('files.json',JSON.stringify(files,null,2))
console.log(files.length,files.reduce((n,f)=>n+fs.statSync(f).size,0))
const early=[read('assets.js'),read('packs.js'),`
Yushi.early=new Map()
for(const [key,[length,size]] of Object.entries(Yushi.packs)){
 for(let i=0;i*size<length;i++){
  const name='fast/'+key+'-'+i
  const task=Yushi.data(name)
  task.catch(()=>{}) // The game awaits the same promise, including any retry error.
  Yushi.early.set(name,task)
 }
}`].join('\n;\n')
const html=fs.readFileSync('index.html','utf8')
write('index.html',html.replace(/<!-- early-start -->[\s\S]*?<!-- early-end -->/,()=>`<!-- early-start -->
<script>
${early}
</script>
<!-- early-end -->`))
