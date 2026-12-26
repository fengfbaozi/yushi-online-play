import bpy,os,gzip,json,numpy as np,struct,math
from collections import Counter
from mathutils import Vector
from geom import arrays
assert not bpy.data.libraries
C=bpy.data.collections
wall=bpy.data.objects['空气墙']
boundary=[[round(p.x,3),round(-p.y,3)] for p in (wall.matrix_world@v.co for v in wall.data.vertices) if p.z<0]
assert len(boundary)>=3
def exterior(x,z):
 inside=False;edge=1e6
 for i,(a,b) in enumerate(boundary):
  u,v=boundary[i-1];dx=u-a;dz=v-b
  if (b>z)!=(v>z) and x<a+dx*(z-b)/dz:inside=not inside
  q=max(0,min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
  edge=min(edge,math.hypot(x-a-dx*q,z-b-dz*q))
 return 0 if inside else edge
def keep(o):
 if o.get('floor') or o.get('protected') or o.get('section') or any(key in o.name for key in ('国旗','旗杆','升旗台')):return True
 lo=o.matrix_world@Vector(o.bound_box[0])
 hi=o.matrix_world@Vector(o.bound_box[6])
 return exterior((lo.x+hi.x)/2,-(lo.y+hi.y)/2)<12+math.hypot(hi.x-lo.x,hi.y-lo.y)*.5
rows=[]
for group in ['可吞道具点位','交通与行人']:
 for o in C[group].objects:
  if not o.instance_collection:continue
  x,y,z=o.matrix_world.translation
  row=[o.instance_collection.name,x,z,-y,o.rotation_euler.z]
  if 'lane' in o:row.extend([int(o['lane']),o['phase'],o['speed']])
  rows.append([round(v,4) if isinstance(v,float) else v for v in row])
print('props',Counter(x[0] for x in rows))
trees=[[round(v,3) for v in o.matrix_world.translation]+[int(o.get('bush',0)),round(o.get('garden_h',0),3)] for o in C['树木与灌木'].objects if exterior(o.matrix_world.translation.x,-o.matrix_world.translation.y)<85]
lanes={}
for o in C['校内通行路线'].objects:
 lanes[int(o['lane'])]=[[round(float(p.x),3),round(float(p.z),3),round(float(-p.y),3)] for p in (o.matrix_world@v.co for v in o.data.vertices)]
ls=[o for o in C['校园分块'].objects if o.type=='MESH' and len(o.data.polygons) and keep(o)]
print('world',len(trees),Counter(o.name.split('.')[0] if not o.get('floor') else 'ground' for o in ls))
with gzip.open('play.gz','wb',compresslevel=5) as out:
 out.write(struct.pack('<I',len(ls)))
 for o in ls:
  v,t,c=arrays(o);M=np.array(o.matrix_world);v=v@M[:3,:3].T+M[:3,3];s=o.get('precision',100)
  k=3 if o.get("protected") or any(key in o.name for key in ("国旗","旗杆","升旗台")) else 1 if o.get('floor') else 2 if o.name.startswith(('护栏','入口道闸')) else 0
  if o.get('mountains'):
   d=np.empty(len(v),'f');o.data.attributes['outside'].data.foreach_get('value',d)
   a=np.column_stack((np.rint(v*s),np.rint(d*10))).astype('i')
   b=t.ravel();out.write(struct.pack('<iiIIII',0,int(o['mountains']),4,s,len(a),b.size))
   out.write(np.diff(a,axis=0,prepend=np.zeros((1,4),'i')).T.copy().tobytes());out.write(np.diff(b,prepend=0).astype('i').tobytes())
   continue
  a=np.column_stack((np.rint(v[t].reshape(-1,3)*s).astype('i'),c.repeat(3))).astype('i')
  a,first,b=np.unique(a.view('V16').reshape(-1),return_index=True,return_inverse=True);idx=first.argsort();a=a[idx].view('i').reshape(-1,4);b=idx.argsort()[b.reshape(-1)]
  out.write(struct.pack('<iiIIII',int('section' in o),int(o.get('detail_id',0)),k,s,len(a),b.size));out.write(np.diff(a,axis=0,prepend=np.zeros((1,4),'i')).T.copy().tobytes());out.write(np.diff(b,prepend=0).astype('i').tobytes())
 out.write(json.dumps([trees,rows,boundary,lanes],separators=(',',':')).encode())
bpy.context.window.scene=bpy.data.scenes['02 角色与可吞道具']
bpy.ops.export_scene.gltf(filepath=os.path.abspath('actors.glb'),use_active_scene=True,export_format='GLB',export_animations=False,export_yup=True)
