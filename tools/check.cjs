const fs=require('node:fs'),path=require('node:path'),z=require('node:zlib'),assert=require('node:assert/strict')
process.chdir(path.resolve(__dirname,'..'))
const files=require('../files.json')
const read=file=>fs.readFileSync(file,'utf8')
const root='game/local-data/'
const unpack=name=>{
 const s=read(root+name+'.js').trim(),pre='Yushi.accept(document.currentScript,'
 assert.ok(s.startsWith(pre)&&s.endsWith(')'),name)
 return JSON.parse(s.slice(pre.length,-1))
}
assert.equal(new Set(files).size,files.length)
for(const f of files){
 assert.match(f,/^(?:game\/([\w.-]+\/)*[\w.-]+|index\.html|credits\.txt|LICENSE\.md)$/)
 assert.ok(!f.includes('..')&&fs.statSync(f).size>0,f)
}
for(const m of read('index.html').matchAll(/(?:src|href)="\.\/([^"?]+)/g))assert.ok(files.includes(m[1]),m[1])
const packs=JSON.parse(read('game/packs.js').trim().slice('Yushi.packs='.length,-1))
for(const [key,[length,size]] of Object.entries(packs)){
 const pieces=[]
 for(let i=0;i*size<length;i++){
  const name=key+'-'+i
  const b=Buffer.from(unpack('fast/'+name),'base64')
  assert.equal(b.length,Math.min(size,length-i*size))
  assert.ok(files.includes(root+'fast/'+name+'.js'))
  assert.deepEqual(fs.readFileSync(root+'bytes/'+name+'.bin'),b)
  pieces.push(b)
 }
 const raw=z.gunzipSync(Buffer.concat(pieces))
 if(key==='actors.glb')assert.equal(raw.toString('ascii',0,4),'glTF')
 else assert.ok(raw.length>0)
}
const zones=unpack('chunks/index.json'),samples=Object.values(unpack('chunks/sample.json'))
for(const zc of [...zones,...samples]){
 const name='chunks/'+zc.file
 assert.ok(files.includes(root+name+'.js'),name)
 const bytes=Buffer.from(unpack(name),'base64')
 assert.equal(bytes.length,zc.size??zc.bytes)
 z.gunzipSync(bytes)
}
console.log(files.length,'offline files,',zones.length,'zones,',samples.length,'detailed zones. Core binaries match offline files.')
