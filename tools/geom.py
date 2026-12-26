import bpy,numpy as np
def arrays(o):
 m=o.data
 v=np.empty(len(m.vertices)*3,'f');m.vertices.foreach_get('co',v)
 v=v.reshape(-1,3)
 t=np.empty(len(m.loop_triangles)*3,'i');m.loop_triangles.foreach_get('vertices',t);t=t.reshape(-1,3)
 i=np.empty(len(t),'i');m.loop_triangles.foreach_get('material_index',i)
 c=np.array([int(a.name.split('_')[1][:6],16) if a.name.startswith('色彩_') else 0xffffff for a in m.materials],dtype='i')
 return v,t,c[i]
