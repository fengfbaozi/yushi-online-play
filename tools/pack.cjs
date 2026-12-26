const fs=require('fs'),z=require('zlib'),assert=require('assert')
// Generate a candidate for review under _dev/export. Never overwrite the live game.
process.chdir(require('path').resolve(__dirname,'../_dev/export'))
const root='game/local-data/'
const packs={}
fs.mkdirSync(root+'fast',{recursive:true})
for(const name of ['play.gz','actors.glb']){
 let b=fs.readFileSync(name)
 if(name==='actors.glb')b=z.gzipSync(b,{level:8})
 if(name==='play.gz'){
  const raw=z.gunzipSync(b),a=new Int32Array(raw.buffer,raw.byteOffset,raw.length>>2)
  let c=1
  for(let i=0;i<a[0];i++)c+=6+4*a[c+4]+a[c+5]
  const out=Buffer.alloc(c*5)
  let j=0
  for(let i=0;i<c;i++){
   let v=((a[i]<<1)^(a[i]>>31))>>>0
   while(v>=128){out[j++]=v|128;v>>>=7}
   out[j++]=v
  }
  let k=0
  for(let i=0;i<c;i++){
   let v=0,s=0,x
   do{x=out[k++];v|=(x&127)<<s;s+=7}while(x&128)
   assert.equal((v>>>1)^-(v&1),a[i])
  }
  assert.equal(k,j)
  b=z.gzipSync(Buffer.concat([out.subarray(0,j),raw.subarray(c*4)]),{level:9})
 }
 const size=1536*1024
 packs[name]=[b.length,size]
 for(let i=0;i<b.length;i+=size){
  const part=b.subarray(i,i+size)
  fs.writeFileSync(root+'fast/'+name+'-'+i/size+'.js','Yushi.accept(document.currentScript,"'+part.toString('base64')+'")\n')
 }
}
console.log(packs)
fs.writeFileSync('game/packs.js','Yushi.packs='+JSON.stringify(packs)+';\n')
