"""Bake diffuse skylight visibility per vertex for streamed Blender meshes.
Samples a hemisphere of orthographic depth maps. High bytes of the colour
deltas carry the baked occlusion. No extra texture sampling or UV unwrap."""
import numpy as np, numba, json,gzip,math,os,struct
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
root=Path('chunks')
@numba.njit(cache=True,nogil=True)
def sample(verts,idx,res,lights):
 n=len(verts)
 u,v,d=np.empty((3,n),np.float32)
 z=np.empty((res,res),np.float32)
 acc=np.zeros(n,np.float32)
 for basis in lights:
  z.fill(-1e8)
  for i in range(n):
   a,b,c=verts[i,0],verts[i,1],verts[i,2]
   u[i]=a*basis[0,0]+b*basis[0,1]+c*basis[0,2]+res*.5
   v[i]=a*basis[1,0]+b*basis[1,1]+c*basis[1,2]+res*.5
   d[i]=a*basis[2,0]+b*basis[2,1]+c*basis[2,2]
  for i in range(0,len(idx),3):
   p,q,r=idx[i],idx[i+1],idx[i+2]
   x0,y0,h0=u[p],v[p],d[p]
   x1,y1,h1=u[q],v[q],d[q]
   x2,y2,h2=u[r],v[r],d[r]
   area=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0)
   if abs(area)<.02:continue
   inv=1./area
   ux,uy=(y2-y0)*inv,(x0-x2)*inv
   vx,vy=(y0-y1)*inv,(x1-x0)*inv
   for y in range(max(0,math.ceil(min(y0,y1,y2))),min(res,math.floor(max(y0,y1,y2))+1)):
    for x in range(max(0,math.ceil(min(x0,x1,x2))),min(res,math.floor(max(x0,x1,x2))+1)):
     s=(x-x0)*ux+(y-y0)*uy;t=(x-x0)*vx+(y-y0)*vy
     if s>=0 and t>=0 and s+t<=1:
      z[y,x]=max(z[y,x],h0+s*(h1-h0)+t*(h2-h0))
  for i in range(n):
   x=int(u[i]);y=int(v[i]);vis=0.
   for j in range(2):
    for k in range(2):
     vis+=min(1.,max(0.,(z[y+j,x+k]-d[i]-.85)*.75))*.25
   acc[i]+=vis
 return acc/len(lights)
def bake(zone):
 f=root/zone['file']
 raw=gzip.decompress(f.read_bytes())
 n,l=struct.unpack_from('<II',raw)
 a=np.frombuffer(raw,'<i4',4*n,8).reshape(4,n).cumsum(1,dtype=np.int32)
 idx=np.frombuffer(raw,'<i4',l,8+n*16).cumsum(dtype=np.int32)
 p=np.ascontiguousarray(a[:3].T*.001,'f')
 p-=(p.min(0)+p.max(0))*.5
 span=np.linalg.norm(np.ptp(p,axis=0))
 res=min(1792,max(512,int(span*12)))
 p*=(res-10)/span
 lights=[]
 for i in range(24):
  t=2.399963*i;h=(i+.33)/24;c=math.sqrt(1-h*h)
  lights.append([[math.cos(t),0,math.sin(t)],[h*math.sin(t),c,-h*math.cos(t)],[-c*math.sin(t),h,c*math.cos(t)]])
 coverage=sample(p,idx,res,np.array(lights,'f'))
 # Keep the colour code independent of the baked sky term for material selection.
 shade=np.floor(np.clip((coverage-.29)*1.65,0,1)*30+.5).astype('i')
 # Smooth the visibility over the actual face connectivity, never between different materials.
 j=idx.reshape(-1,3)
 value=shade[j].mean(1).repeat(3)
 avg=np.bincount(idx,value,minlength=n)/np.maximum(1,np.bincount(idx,minlength=n))
 shade=np.rint(shade*.52+avg*.48).astype('i')
 a[3]=(a[3]&0xffffff)|(shade<<24)
 delta=np.diff(a[3],prepend=0).astype('i').tobytes()
 with gzip.GzipFile(filename=str(f)+'.tmp',mode='wb',compresslevel=7,mtime=0) as out:
  out.write(raw[:8+n*12]);out.write(delta);out.write(raw[8+n*16:])
 os.replace(str(f)+'.tmp',f)
 zone['size']=f.stat().st_size
 print(zone['id'],n,round(shade.mean(),3),zone['size'],flush=True)
if __name__=='__main__':
 zones=json.loads((root/'index.json').read_text('utf8'))
 bake(zones[-1])
 with ThreadPoolExecutor(4) as pool:list(pool.map(bake,zones[:-1]))
 (root/'index.json').write_text(json.dumps(zones,ensure_ascii=False,separators=(',',':')),encoding='utf8')
