# braço e mãos a partir do modelo humano: braco.py saida tom(0-6) fem(0/1) [amostras]
import sys,os,math;import numpy as np;import bpy
from base import V,G,alvo
from esc import conv,malha,normais,cen
from cabeca import hexa,PELE,ss,mat,corV,ligaCor,obj
S,tom,fem=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);AM=int(sys.argv[4]) if len(sys.argv)>4 else 40;so=sys.argv[5:] ;os.makedirs(S,exist_ok=True)
g_='female' if fem else 'male';P=V.copy()
for r,w in (('african',.5),('caucasian',.5)): P+=alvo(f'macrodetails/{r}-{g_}-young')*w
m=.55 if fem else .95
P+=alvo(f'macrodetails/universal-{g_}-young-averagemuscle-averageweight')*(1-m)+alvo(f'macrodetails/universal-{g_}-young-maxmuscle-averageweight')*m
for n,w in (('upperarm-muscle-incr',.9),('upperarm-shoulder-muscle-incr',.8),('lowerarm-muscle-incr',.9)): P+=alvo('armslegs/l-'+n)*w*(.35 if fem else 1)
J=lambda n:P[sorted({i for f in G['joint-l-'+n] for i,_ in f})].mean(0)
SH,EL,WR=J('shoulder'),J('elbow'),J('hand');F={k:[J(f'finger-{k}-{j}') for j in (1,2,3,4)] for k in range(1,6)}
uni=lambda v:v/np.linalg.norm(v)
def gira(eixo,ang): # Rodrigues, ang pode ser vetor
    eixo=uni(eixo);ang=np.atleast_1d(ang);K=np.array([[0,-eixo[2],eixo[1]],[eixo[2],0,-eixo[0]],[-eixo[1],eixo[0],0]]);return np.eye(3)+np.sin(ang)[:,None,None]*K+(1-np.cos(ang))[:,None,None]*(K@K)
def aponta(de,para): e=np.cross(de,para);return e,math.atan2(np.linalg.norm(e),de@para)
def roda(Q,c,eixo,ang): return np.einsum('nij,nj->ni',gira(eixo,ang),Q-c)+c
# pedaço do corpo: o braço esquerdo
u=uni(EL-SH);pr=(P-SH)@u;L1=np.linalg.norm(EL-SH)
fac=[[i for i,_ in f] for f in G['body']];fac=[f for f in fac if all(P[i][0]>SH[0]-.1 and pr[i]>-.12*L1 and P[i][1]>min(EL[1],WR[1])-3.2 for i in f) and np.mean([np.linalg.norm(P[i]-SH-u*pr[i])<1.35 or pr[i]>L1 for i in f])>.6]
ids=np.array(sorted({i for f in fac for i in f}));mp={i:k for k,i in enumerate(ids)};fac=[[mp[i] for i in f] for f in fac];Q0=P[ids].copy()
nj=len(ids);todos=np.concatenate([Q0,[SH,EL,WR],np.concatenate([F[k] for k in range(1,6)])]);jx=lambda Q,k,j:Q[nj+3+(k-1)*4+j]
B=np.array([0,-1.,0])
def dobra(Q,c,para,antes,meia,alem):
    """leva a direção c->para para baixo, com passagem macia na junta"""
    e,a=aponta(uni(para-c),B);w=ss(-meia,meia*.8,(Q-c)@uni(uni(antes)+uni(para-c)));w[alem]=1;return roda(Q,c,e,a*w)
Q=todos.copy();fim=np.zeros(len(Q),bool);fim[nj:]=1
e,a=aponta(u,B);Q=roda(Q,Q[nj],e,np.full(len(Q),a))
al=fim.copy();al[[nj,nj+1]]=0;Q=dobra(Q,Q[nj+1],Q[nj+2],B,.42,al)
al[nj+2]=0;meio=(jx(Q,3,0)+jx(Q,4,0))/2;Q=dobra(Q,Q[nj+2],meio,B,.30,al)
Lu,Lf=Q[nj][1]-Q[nj+1][1],Q[nj+1][1]-Q[nj+2][1]
# de quem é cada ponto da mão
def dist(Q,a,b): t=np.clip((Q-a)@(b-a)/((b-a)@(b-a)),0,1);return np.linalg.norm(Q-a-t[:,None]*(b-a),axis=1)
dono=1+np.argmin([min_ for min_ in [np.min([dist(Q,jx(Q,k,j),jx(Q,k,j+1)) for j in range(3)],0) for k in range(1,6)]],0);na=Q[:,1]<Q[nj+2][1]+.1
for k in range(1,6): dono[nj+3+(k-1)*4:nj+3+k*4]=k
pal=np.cross(jx(Q,3,0)-Q[nj+2],jx(Q,2,0)-jx(Q,5,0));pal=uni(pal);pal=pal if pal[0]<0 else -pal
def mao(Q,curva,abre,polegar):
    Q=Q.copy()
    for k in range(1,6):
        for j in (2,1,0):
            c=jx(Q,k,j).copy();d=uni(jx(Q,k,j+1)-c);Ls=np.linalg.norm(jx(Q,k,j+1)-c);w=ss(-.22*Ls,.30*Ls,(Q-c)@d)*(dono==k)*na
            w[nj:]=0
            for q in range(j+1,4): w[nj+3+(k-1)*4+q]=1
            an=math.radians((polegar if k==1 else curva[k-2])[j]);Q=roda(Q,c,np.cross(d,pal),an*w)
            if j==0: Q=roda(Q,c,pal,math.radians(abre[k-1])*w)
    return Q
def render(nome,Q,az,quadro,px,espelha,nitido=3):
    cen();s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=AM;s.cycles.use_denoising=True;s.render.film_transparent=True;s.view_settings.view_transform='Standard'
    s.render.threads_mode='FIXED';s.render.threads=2
    M=malha('b',conv(Q[:nj]),fac);o=bpy.data.objects.new('b',M);bpy.context.collection.objects.link(o);mo=o.modifiers.new('s','SUBSURF');mo.levels=mo.render_levels=2
    e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();p=np.empty(len(e.vertices)*3,'f');e.vertices.foreach_get('co',p);p=p.reshape(-1,3).astype(float);q=np.empty(len(e.loops),'i');e.loops.foreach_get('vertex_index',q);f4=q.reshape(-1,4)
    bpy.data.objects.remove(o);h=np.stack([p[:,0],p[:,2],-p[:,1]],1);n=normais(h,f4)
    c=np.tile(hexa(PELE[tom]),(len(h),1));ym=Q[nj+2][1]
    if tom: 
        palma=(n@pal>.15)*ss(ym+.05,ym-.35,h[:,1]);claro=hexa(PELE[max(1,tom-1)])*np.array([1.05,.86,.84])
        k=(ss(.05,.55,n@pal)*ss(ym+.1,ym-.3,h[:,1])*(.62 if tom>=4 else .35))[:,None];c=c*(1-k)+claro*k
        un=np.zeros(len(h))
        for d in range(1,6):
            a,b=jx(Q,d,2),jx(Q,d,3);D=uni(b-a);Ls=np.linalg.norm(b-a);lat=uni(np.cross(D,pal)) if d>1 else None;t=(h-a)@D/Ls
            perto=dist(h,a,b)<.16
            cima=-pal-D*(-pal@D) if d>1 else np.cross(D,np.cross(D,pal));cima=uni(cima);
            un=np.maximum(un,perto*ss(.50,.58,t)*ss(1.08,1.0,t)*ss(.72,.86,n@cima))
            for jn in (1,2): # pregas das juntas
                x=(h-jx(Q,d,jn))@uni(jx(Q,d,jn+1)-jx(Q,d,jn-1));c*=1-(.20*np.exp(-(x/.022)**2)*(dist(h,a,jx(Q,d,0))<.25))[:,None]
        k=un[:,None]*.75;c=c*(1-k)+(hexa(PELE[max(1,tom-2)])*np.array([1.12,.92,.92]))*k
    m_=malha('p',p,f4.tolist());m_.shade_smooth();corV(m_,c);esc=tom>=4
    mt,b=mat('pele',Roughness=.50,Subsurface_Weight=.55 if tom else 0,Subsurface_Radius=(1,.36,.2),Subsurface_Scale=.05,Specular_IOR_Level=.45);ligaCor(mt,b)
    nt=mt.node_tree;tc=nt.nodes.new('ShaderNodeTexCoord');x=nt.nodes.new('ShaderNodeTexNoise');x.inputs['Scale'].default_value=14;nt.links.new(tc.outputs['Object'],x.inputs['Vector']);bp=nt.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.10;bp.inputs['Distance'].default_value=.02;nt.links.new(x.outputs[0],bp.inputs['Height']);nt.links.new(bp.outputs[0],b.inputs['Normal']);obj('p',m_,mt)
    from mathutils import Vector
    cx,cy,alt=quadro;al_=Vector((cx,0,cy));A=math.radians(az);vis=lambda x,y,z:al_+Vector((x*math.cos(A)+y*math.sin(A),x*math.sin(A)-y*math.cos(A),z))
    for pos,f,t_ in ((( -5 if not espelha else 5,8,7),900,4),((6 if not espelha else -6,6,1),330,5),((0,-7,6),500,4)):
        l=bpy.data.lights.new('l','AREA');l.energy=f*(alt/6)**0;l.size=t_;o=bpy.data.objects.new('l',l);o.location=vis(*pos);o.rotation_euler=(al_-o.location).to_track_quat('-Z','Y').to_euler();bpy.context.collection.objects.link(o)
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=.35
    c_=bpy.data.cameras.new('c');c_.type='ORTHO';c_.ortho_scale=alt*max(1,px[0]/px[1]);o=bpy.data.objects.new('c',c_);o.location=vis(0,20,0);o.rotation_euler=(al_-o.location).to_track_quat('-Z','Y').to_euler();bpy.context.collection.objects.link(o);s.camera=o
    s.render.resolution_x,s.render.resolution_y=px[0]*nitido,px[1]*nitido;s.render.filepath=f'{S}/{nome}.png';bpy.ops.render.render(write_still=True)
    if espelha:
        from PIL import Image,ImageOps;ImageOps.mirror(Image.open(f'{S}/{nome}.png').convert('RGBA')).save(f'{S}/{nome}.png')
k=f'{tom}'+('f' if fem else '')
W=Q[nj+2];print('comprimentos',Lu,Lf,'mão',W[1]-jx(Q,3,3)[1],flush=True)
solta=mao(Q,[(14,24,14),(18,28,16),(22,30,18),(26,32,20)],(-4,5,1,-3,-8),(8,10,12));aberta=mao(Q,[(-4,7,5),(-3,7,5),(-3,8,5),(-2,8,5)],(4,11,2,-7,-17),(-4,-6,-4));dedo=mao(Q,[(-2,2,2),(62,92,58),(66,94,60),(68,92,60)],(-30,-2,0,0,0),(18,38,44));concha=mao(Q,[(12,16,10),(8,14,9),(9,15,10),(14,18,12)],(8,7,1,-5,-12),(-8,6,8));plana=mao(Q,[(3,5,4),(3,5,4),(3,5,4),(3,6,4)],(-10,-2,-1,1,4),(4,4,4))
# 1 px da folha = LM/85 na mão; no braço cada parte é ajustada depois
LM=(W[1]-jx(Q,3,3)[1])*1.0;up=LM/88
CONCHA=float(os.environ.get('CONCHA','8'))
hz=lambda:(W[0],W[1]-(55-13.2)*up,110*up)
T={'braco':(solta,42,(Q[nj][0],(Q[nj][1]+W[1])/2,(Lu+Lf)*1.25),(150,330),True),'bracoc':(solta,138,(Q[nj][0],(Q[nj][1]+W[1])/2,(Lu+Lf)*1.25),(150,330),True),
 'solta':(solta,62,hz(),(110,110),True),'palma':(aberta,-82,hz(),(110,110),False),'dorso':(aberta,86,hz(),(110,110),True),'plana':(plana,66,hz(),(110,110),True),'concha':(concha,CONCHA,hz(),(110,110),True),'dedo':(dedo,-70,hz(),(110,110),False)}
for n,a in T.items():
    if so and n not in so: continue
    render(f'{n}-{k}',*a)
np.save(f'{S}/med-{k}.npy',np.array([Lu,Lf]))
