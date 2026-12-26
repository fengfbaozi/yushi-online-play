from pathlib import Path
import bpy,gzip,struct,numpy as np,json
from geom import arrays
root=Path('chunks');root.mkdir(exist_ok=True)
result=[]
for o in bpy.data.collections['近景建筑'].objects:
 v,t,c=arrays(o)
 idx=int(o['detail_id'])
 M=np.array(o.matrix_world)
 v=v@M[:3,:3].T+M[:3,3]
 xyz=np.rint(v[:,[0,2,1]]*[1000.,1000.,-1000.]).astype('i')
 # Meshes are split into single-material pieces by the source. Re-index at material boundaries.
 keys=t.ravel().astype('int64')*16777216+np.repeat(c,3)
 uniq,inv=np.unique(keys,return_inverse=True)
 a=np.column_stack((xyz[uniq>>24],uniq&0xffffff)).astype('i')
 b=inv.ravel().astype('i')
 lo=a[:,:3].min(0);hi=a[:,:3].max(0)
 fn='zone-%02d.bin'%idx
 with gzip.GzipFile(filename=str(root/fn),mode='wb',compresslevel=6,mtime=0) as f:
  f.write(struct.pack('<II',len(a),len(b)))
  f.write(np.diff(a,axis=0,prepend=np.zeros((1,4),'i')).T.copy().tobytes())
  f.write(np.diff(b,prepend=0).astype('i').tobytes())
 name=o['buildings']
 result.append(dict(id=idx,name=name,file=fn,box=(np.r_[lo,hi]/1000).tolist(),size=(root/fn).stat().st_size,faces=len(t)))
 print('LOD',idx,name,len(a),len(t),result[-1]['size'],flush=True)
(root/'index.json').write_text(json.dumps(result,ensure_ascii=False,separators=(',',':')),encoding='utf8')
print('chunks',len(result),sum(k['size'] for k in result))
