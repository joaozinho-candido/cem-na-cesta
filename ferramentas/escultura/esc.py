import bpy, sys, math, numpy as np, time
from base import *
def cen(): 
    bpy.ops.wm.read_factory_settings(use_empty=True)
def conv(p): p=np.asarray(p); return np.stack([p[...,0],-p[...,2],p[...,1]],-1)
CORTE=5.75
_h=[f for f in G['body'] if all(V[i][1]>CORTE and abs(V[i][0])<1.35 for i,_ in f)]
IDX=np.array(sorted({i for f in _h for i,_ in f}));_m={i:k for k,i in enumerate(IDX)};FAC=[[_m[i] for i,_ in f] for f in _h]
def malha(nome,pts,fac):
    m=bpy.data.meshes.new(nome);m.from_pydata(pts.tolist(),[],fac);m.update();return m
cache={}
def subdiv(pts,n):
    """Subdivide a cabeça; vale para posições ou para qualquer dado por vértice (3 por vez)."""
    m=malha('t',pts,FAC);o=bpy.data.objects.new('t',m);bpy.context.collection.objects.link(o)
    s=o.modifiers.new('s','SUBSURF');s.levels=s.render_levels=n;s.boundary_smooth='PRESERVE_CORNERS'
    dg=bpy.context.evaluated_depsgraph_get();e=o.evaluated_get(dg).to_mesh()
    r=np.empty(len(e.vertices)*3,'f');e.vertices.foreach_get('co',r)
    if 'f' not in cache:
        q=np.empty(len(e.loops),'i');e.loops.foreach_get('vertex_index',q);cache['f']=q.reshape(-1,4)
    bpy.data.objects.remove(o);bpy.data.meshes.remove(m);return r.reshape(-1,3).astype(float)
def soma(alvos):
    P=V.copy()
    for n,w in alvos.items():
        if w: P+=alvo(n)*w
    return P
def normais(p,f):
    n=np.zeros_like(p);a=np.cross(p[f[:,2]]-p[f[:,0]],p[f[:,3]]-p[f[:,1]])
    for k in range(4): np.add.at(n,f[:,k],a)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
def camera(larg,alt,alvo_=(0,-.35,7.2),dist=16,escala=3.0,az=0,el=0):
    c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o)
    from mathutils import Vector
    a=math.radians(az);e=math.radians(el);t=Vector(alvo_)
    o.location=t+Vector((math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e)))*dist
    o.rotation_euler=(t-o.location).to_track_quat('-Z','Y').to_euler();c.angle=2*math.atan(escala/2/dist)
    s=bpy.context.scene;s.camera=o;s.render.resolution_x=larg;s.render.resolution_y=alt;return o
def luz(pos,forca,tam,cor):
    from mathutils import Vector
    l=bpy.data.lights.new('l','AREA');l.energy=forca;l.size=tam;l.color=cor;o=bpy.data.objects.new('l',l);o.location=pos
    o.rotation_euler=(Vector((0,-.4,7.2))-Vector(pos)).to_track_quat('-Z','Y').to_euler();bpy.context.collection.objects.link(o);return o
def motor(am=48,th=1):
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=am;s.cycles.use_denoising=True;s.render.film_transparent=True
    s.render.threads_mode='FIXED';s.render.threads=th;s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
    s.cycles.max_bounces=4;s.cycles.use_adaptive_sampling=True;s.cycles.adaptive_threshold=.06;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.render.use_persistent_data=True
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.75,.82,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=.35
