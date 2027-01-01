from esc import *
from scipy.spatial import cKDTree
from mathutils.bvhtree import BVHTree
from mathutils import Vector
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
g=lambda x,c,w:np.exp(-((x-c)/w)**2/2)
hexa=lambda h:np.array([((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in (1,3,5)])
PELE={0:'#d9cbbb',1:'#e3ad90',2:'#cf9670',3:'#b87e58',4:'#8f5a3b',5:'#6b4029',6:'#452a1d'}
CAB={'preto':'#0b0908','castanho':'#4d3423','mel':'#6b4526','loiro':'#b08a4e','ruivo':'#7c3c1c','grisalho':'#6f6a65','platinado':'#d8cba8'}
N=2
BASE=subdiv(V[IDX],N);F4=cache['f'];BX,BY,BZ=BASE.T;AX=abs(BX)
def peso(*ns):
    a=sum(np.linalg.norm(alvo(n),axis=1) for n in ns)[IDX];r=subdiv(np.stack([a]*3,1),N)[:,0];return r/r.max()
DCIL=cKDTree(np.concatenate([V[sorted({i for f in G[f'helper-{l}-eyelashes-2'] for i,_ in f})] for l in 'lr'])).query(BASE)[0]
LABIO=ss(.12,.42,peso('mouth/mouth-lowerlip-volume-incr','mouth/mouth-upperlip-volume-incr'))*ss(.36,.30,AX)
def lr(n,w):  # alvo dos dois lados
    pasta,r=n.split('/');return {f'{pasta}/l-{r}':w,f'{pasta}/r-{r}':w}
def alvos(t):
    a={};g_='female' if t.get('fem') else 'male'
    for r,w in t['raca'].items(): a[f'macrodetails/{r}-{g_}-young']=w*(1-t.get('idade',0));a[f'macrodetails/{r}-{g_}-old']=w*t.get('idade',0)
    a[f'macrodetails/universal-{g_}-young-averagemuscle-averageweight']=1-t.get('musc',.4);a[f'macrodetails/universal-{g_}-young-maxmuscle-averageweight']=t.get('musc',.4)
    for n,w in t['forma'].items():
        a.update(lr(n,w)) if n.split('/')[0] in ('eyes','cheek','ears') else a.update({n:w})
    for k in ('eyes/eye-scale-incr','cheek/cheek-bones-incr'):
        for n,w in lr(k,t.get('olhos',.45) if 'eye' in k else .3).items(): a[n]=a.get(n,0)+w
    e=t.get('expr','serio');u='expression/units/caucasian/'
    X={'serio':{'eyebrows-left-down':.25,'eyebrows-right-down':.25,'mouth-compression':.1,'eye-left-opened-up':.35,'eye-right-opened-up':.35},
       'bravo':{'eyebrows-left-down':.8,'eyebrows-right-down':.8,'mouth-depression':.25,'nose-left-elevation':.2,'nose-right-elevation':.2},
       'confiante':{'mouth-corner-puller':.42,'eyebrows-left-extern-up':.12,'eyebrows-right-extern-up':.12,'eye-left-opened-up':.2,'eye-right-opened-up':.2},
       'sorri':{'mouth-corner-puller':.88,'mouth-parling':.9,'mouth-upward-retraction':.45,'mouth-open':.03,'eye-left-slit':.18,'eye-right-slit':.18}}[e]
    for k,w in X.items(): a[u+k]=a.get(u+k,0)+w*t.get('forca',1)
    return a
def mat(nome,cor=None,**k):
    m=bpy.data.materials.new(nome);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
    if cor is not None: b.inputs['Base Color'].default_value=(*cor,1)
    for n,v in k.items(): b.inputs[n.replace('_',' ')].default_value=v
    return m,b
def corV(m,c):
    q=np.ones((len(c),4),'f');q[:,:3]=c;a=m.color_attributes.new('c','FLOAT_COLOR','POINT');a.data.foreach_set('color',q.ravel())
def ligaCor(mt,b):
    n=mt.node_tree.nodes.new('ShaderNodeVertexColor');n.layer_name='c';mt.node_tree.links.new(n.outputs[0],b.inputs['Base Color']);return n
def obj(nome,m,*mats):
    for x in mats: m.materials.append(x)
    o=bpy.data.objects.new(nome,m);bpy.context.collection.objects.link(o);return o
def ruido(p,s,seed=0):
    r=np.random.default_rng(seed);o=np.zeros(len(p))
    for k in range(5):
        w=r.normal(size=(3,));w/=np.linalg.norm(w);o+=np.sin(p@w*s*(1+.4*k)+r.uniform(0,6.3)+1.7*np.sin(p@np.roll(w,1)*s*.7+k))
    return o/5
# ---- pele ----
def fazPele(P,tom,t,sombraCab,sombraBarba,corCab):
    p=P;n=normais(p,F4)
    tp=min(6,max(0,t.get('tomPele',tom)));t0=min(5,int(tp));c=np.tile(hexa(t['pele']) if 'pele' in t else hexa(PELE[t0])*(1-tp+t0)+hexa(PELE[t0+1])*(tp-t0) if tp%1 else hexa(PELE[int(tp)]),(len(p),1));esc=tom>=4
    verm=.55*g(AX,0,.10)*g(BY,6.93,.10)*(BZ>1.3)+.45*g(AX,.42,.14)*g(BY,6.95,.14)*(BZ>.9)+.6*((AX>.77)&(BY>6.8)&(BY<7.4)&(BZ<.75)).astype(float)+.25*g(AX,0,.2)*g(BY,6.3,.12)
    verm=verm*t.get('corado',1);c*=1+verm[:,None]*(np.array([.10,-.10,-.10]) if esc else np.array([.10,-.20,-.17]))
    olheira=g(AX,.31,.13)*g(BY,7.20,.09)*(BZ>1);c*=1-olheira[:,None]*np.array([.12,.20,.16])
    c*=1+.05*ruido(BASE,9,3)[:,None]+.035*ruido(BASE,31,4)[:,None]
    lab=hexa(t.get('corLabio') or {0:'#c9b9a8',1:'#b8685e',2:'#a85e50',3:'#99584a',4:'#7d4940',5:'#643a33',6:'#4a2a28'}[tom])
    c=c*(1-LABIO[:,None]*.85)+lab*LABIO[:,None]*.85
    ci=ss(.050 if t.get('fem') else .036,.008,DCIL)[:,None]*(.85 if t.get('fem') else .55);c=c*(1-ci)+hexa('#140c09')*ci
    cc=hexa(CAB[corCab])*.6+c*.10
    s=np.clip(sombraCab,0,1)[:,None];c=c*(1-s)+cc*s;s=np.clip(sombraBarba,0,1)[:,None];c=c*(1-s)+cc*s
    ff=F4
    if t.get('soCabeca'):
        k=BY-(6.10+.62*np.maximum(0,.98-BZ)*(BZ>.35)+.40*(BZ<=.35));ff=F4[(k[F4]>0).all(1)]
    m=malha('pele',conv(p),ff.tolist());m.shade_smooth();corV(m,c)
    mt,b=mat('pele',Roughness=.54 if esc else .54,Subsurface_Weight=1.0 if not esc else .7,Subsurface_Radius=(1,.36,.2) if not esc else (1,.62,.45),Subsurface_Scale=.075 if not esc else .03,Specular_IOR_Level=.42,Coat_Weight=.03,Coat_Roughness=.35)
    b.subsurface_method='RANDOM_WALK_SKIN';ligaCor(mt,b);nt=mt.node_tree;tc=nt.nodes.new('ShaderNodeTexCoord');ant=None
    for esca,forca,dist in ((70,.30,.012),(26,.16,.02)):   # poros e relevo miúdo
        x=nt.nodes.new('ShaderNodeTexVoronoi' if esca>50 else 'ShaderNodeTexNoise');x.inputs['Scale'].default_value=esca;nt.links.new(tc.outputs['Object'],x.inputs['Vector'])
        bp=nt.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=forca;bp.inputs['Distance'].default_value=dist;nt.links.new(x.outputs[0],bp.inputs['Height'])
        if ant: nt.links.new(ant.outputs[0],bp.inputs['Normal'])
        ant=bp
    nt.links.new(ant.outputs[0],b.inputs['Normal']);obj('pele',m,mt);return n
def fazOlhos(Pt,t,olhar):
    for s in 'lr':
        i=sorted({i for f in G[f'helper-{s}-eye'] for i,_ in f});q=Pt[i];ce=(q.min(0)+q.max(0))/2;r=(q.max(0)-q.min(0)).mean()/2*1.0
        nu,nv=160,110;u,v=np.meshgrid(np.linspace(0,2*np.pi,nu,False),np.linspace(0,np.pi,nv));u=u.ravel();v=v.ravel()
        d=np.stack([np.sin(v)*np.cos(u),np.sin(v)*np.sin(u),np.cos(v)],1);ir=.47;c=np.tile(np.array([.72,.68,.64]),(len(v),1))
        c*=1-.25*ss(.55,1.3,v)[:,None]*np.array([.2,1,1]);iris=hexa(t.get('iris','#3a2414'))
        k=ss(ir+.03,ir-.02,v)[:,None];fib=(.75+.5*np.random.default_rng(1).random(nu))[np.arange(len(u))%nu];ic=iris*(fib*(.7+.9*ss(.15,.42,v)))[:,None]*(1-.75*ss(.39,.47,v))[:,None];c=c*(1-k)+ic*k
        pu=ss(.20,.17,v)[:,None];c=c*(1-pu)+.002*pu
        rr=r*(1+.045*ss(.55,0,v));d=d*rr[:,None];ax,ay=olhar;cx,sx=math.cos(ay),math.sin(ay);d=np.stack([d[:,0],d[:,1]*cx+d[:,2]*sx,-d[:,1]*sx+d[:,2]*cx],1);cx,sx=math.cos(ax),math.sin(ax);d=np.stack([d[:,0]*cx+d[:,2]*sx,d[:,1],-d[:,0]*sx+d[:,2]*cx],1)
        f=[[j*nu+i,j*nu+(i+1)%nu,(j+1)*nu+(i+1)%nu,(j+1)*nu+i] for j in range(nv-1) for i in range(nu)]
        m=malha('olho',conv(d+ce),f);m.shade_smooth();corV(m,c);mt,b=mat('olho',Roughness=.25,Coat_Weight=1.,Coat_Roughness=.02,Subsurface_Weight=.15,Subsurface_Scale=.02);ligaCor(mt,b);obj('olho',m,mt)
def fazDentes(Pt):
    for k in ('helper-upper-teeth','helper-lower-teeth','helper-tongue'):
        i=sorted({i for f in G[k] for i,_ in f});Pt=Pt.copy();Pt[i]+=np.array({'helper-upper-teeth':[0,-.065,.035],'helper-lower-teeth':[0,-.07,-.01]}.get(k,[0,-.08,-.06]));mm={a:b for b,a in enumerate(i)};m=malha(k,conv(Pt[i]),[[mm[a] for a,_ in f] for f in G[k]]);m.shade_smooth()
        mt,b=mat(k,hexa('#a8504a') if 'tongue' in k else hexa('#efe8da'),Roughness=.22,Subsurface_Weight=.4,Subsurface_Scale=.03,Coat_Weight=.5);o=obj(k,m,mt);s=o.modifiers.new('s','SUBSURF');s.levels=s.render_levels=2
# ---- fios ----
class Pelos:
    def __init__(s,P,n,sem):
        s.P=P;s.n=n;s.rng=np.random.default_rng(sem);s.kd=cKDTree(P);s.kdB=cKDTree(BASE);a=P[F4[:,2]]-P[F4[:,0]];b=P[F4[:,3]]-P[F4[:,1]];s.area=np.linalg.norm(np.cross(a,b),axis=1)
    def raizes(s,qt,masc):
        w=s.area*masc[F4].mean(1);w=w/w.sum();f=s.rng.choice(len(F4),qt,p=w);u,v=s.rng.random((2,qt));k=np.stack([(1-u)*(1-v),u*(1-v),u*v,(1-u)*v],1)[...,None]
        pega=lambda A:(A[F4[f]]*k).sum(1)
        n=pega(s.n);return pega(s.P),n/np.linalg.norm(n,axis=1,keepdims=True),pega(BASE)
    def crescer(s,r,n,comp,dirf,passos=8,grav=0,chao=.004,cachoR=0,cachoF=0,desvio=.1,colide=True,rostoLivre=None):
        """Cresce os fios passo a passo, sem entrar na pele."""
        q=len(r);comp=np.broadcast_to(comp,(q,)).astype(float);d=dirf+s.rng.normal(0,desvio,(q,3));d/=np.linalg.norm(d,axis=1,keepdims=True);p=r-n*.004;out=[p.copy()]
        for k in range(1,passos):
            gk=grav(k/passos) if callable(grav) else np.array([0,-1,0])*grav
            d=d+gk/passos*3;d/=np.linalg.norm(d,axis=1,keepdims=True);p=p+d*(comp/(passos-1))[:,None]
            if colide:
                _,j=s.kd.query(p,workers=1);h=((p-s.P[j])*s.n[j]).sum(1);m=chao*min(1,k/2)+.0;falta=np.maximum(0,m-h);p=p+s.n[j]*falta[:,None]
            if rostoLivre:
                m_=(p[:,1]<7.86)&(p[:,2]>.55);s_=np.where(r[:,0]>rostoLivre[0],1,-1);lim=.74*ss(8.02,7.15,p[:,1])
                falta=np.maximum(0,lim-p[:,0]*s_)*m_;p=p+np.stack([falta*s_*.55,0*falta,-falta*.45],1)
            out.append(p.copy())
        o=np.stack(out,1)
        if cachoR:
            t=np.linspace(0,1,passos)[None,:];e1=np.cross(n,np.array([.3,1,.2]));e1/=np.linalg.norm(e1,axis=1,keepdims=True)+1e-9;e2=np.cross(n,e1);f=s.rng.uniform(0,6.28,(q,1));v=cachoF*(comp[:,None]*t)*s.rng.uniform(.8,1.2,(q,1))
            amp=cachoR*np.minimum(1,t*3)*s.rng.uniform(.6,1.3,(q,1));o=o+e1[:,None]*(np.cos(v+f)*amp)[...,None]+e2[:,None]*(np.sin(v+f)*amp)[...,None]
        return o
def fios(nome,O,cor,raio,rug=.38,var=.25,ponta=.25,sem=0,mecha=None,tomM=.3):
    q,k,_=O.shape;h=bpy.data.hair_curves.new(nome);h.add_curves([k]*q);h.attributes['position'].data.foreach_set('vector',conv(O).astype('f').ravel())
    a=h.attributes.get('radius') or h.attributes.new('radius','FLOAT','POINT');t=np.linspace(0,1,k);a.data.foreach_set('value',(np.broadcast_to(np.asarray(raio,float).reshape(-1,1),(q,1))*(1-(1-ponta)*t**2)[None]).ravel().astype('f'))
    r=np.random.default_rng(sem);c=np.ones((q,4),'f');vm=0 if mecha is None else r.uniform(-tomM,tomM,mecha.max()+1)[mecha][:,None];c[:,:3]=cor*(1+vm+r.uniform(-var,var,(q,1))+r.normal(0,.04,(q,3)));b_=h.attributes.new('c','FLOAT_COLOR','CURVE');b_.data.foreach_set('color',np.clip(c,0,1).ravel())
    mt,b=mat(nome,Roughness=rug,Specular_IOR_Level=.62,Anisotropic=.5);n=mt.node_tree.nodes.new('ShaderNodeAttribute');n.attribute_name='c';mt.node_tree.links.new(n.outputs[0],b.inputs['Base Color']);h.materials.append(mt)
    o=bpy.data.objects.new(nome,h);bpy.context.collection.objects.link(o);return o
# ---- onde nasce cabelo e barba (medidas da cabeça original) ----
def dTrilha(a,y,pts):
    """Distância até uma linha desenhada no rosto, e onde nela (0 a 1)."""
    m=np.full(len(a),9.);w=np.zeros(len(a));n=len(pts)-1
    for k in range(n):
        (x0,y0),(x1,y1)=pts[k],pts[k+1];dx,dy=x1-x0,y1-y0;t=np.clip(((a-x0)*dx+(y-y0)*dy)/(dx*dx+dy*dy),0,1);d=np.hypot(a-x0-t*dx,y-y0-t*dy);q=d<m;m[q]=d[q];w[q]=((k+t)/n)[q]
    return m,w
def mCouro(linha=7.95,ent=.03,bico=0,mole=.022,b=None):
    x,y,z=b if b is not None else (BX,BY,BZ);a=abs(x)
    testa=linha-.30*np.maximum(0,a-.10)**1.7+ent*g(a,.40,.11)-bico*g(x,0,.07)
    zl=np.interp(y,[6.9,7.05,7.30,7.42,7.52,7.62,7.80,7.95,8.05],[.755,.775,.80,.87,.915,.905,.93,1.02,1.2]) # contorno da têmpora e da costeleta
    frente=np.maximum(ss(testa-mole,testa+mole,y)*(z>.75),ss(zl+mole,zl-mole,z)*(z<=1.05)*(y<testa+.02)+(z<=.75))
    baixo=np.where(z>.62,ss(6.93,7.05,y),np.where(z>.20,ss(7.37,7.44,y),ss(6.70,6.84,y+.9*np.maximum(0,-(z-.20))*0+.0)))
    baixo=np.where((z<=.20)&(z>.02),ss(6.80-mole,6.92+mole,y),baixo)
    return np.clip(frente,0,1)*baixo*np.where((a>.80)&(y<7.40)&(z>.15)&(z<.66),0,1)
def mBarba(tipo,b=None,big=1):
    x,y,z=b if b is not None else (BX,BY,BZ);a=abs(x)
    d,w=dTrilha(a,y,[(.0,6.808),(.10,6.803),(.20,6.757),(.300,6.672),(.338,6.56),(.325,6.44)]);meia=.021+.017*ss(0,.22,w)-.008*ss(.30,.50,w)+.016*ss(.55,.85,w)
    bigode=ss(meia+.012,meia-.010,d)*(1-.55*g(a,0,.022))*(z>1.05)*np.where(w<.62,big,1)
    if tipo=='bigode': return bigode*(w<.52)
    face=np.interp(a,[0,.30,.36,.50,.62,.72,.79,.86],[6.52,6.50,6.61,6.585,6.655,6.80,7.02,7.02])
    face=np.interp(z,[.66,.80,.86,.95,1.10,1.35],[7.12,7.12,6.93,6.75,6.63,6.60]);lado=ss(.028,-.030,y-face) # maxilar e costeleta
    queixo=ss(.05,-.03,y-(6.475-.15*0*a))*(a<.34)
    corpo=np.where(a<.34,queixo,lado);mosca=g(a,0,.05)*ss(6.555,6.53,y)*(y>6.42)
    pesc=ss(-.09,.05,y-(6.155+.60*np.maximum(0,1.0-z)))*(z>.45)
    # por trás, a barba acompanha o maxilar: desce da costeleta e corre para a frente, sem entrar no pescoço
    tras=np.interp(y,[5.95,6.15,6.30,6.45,6.60,6.75,6.95,7.12],[1.22,1.06,.93,.82,.735,.69,.665,.655]);corpo=corpo*ss(-.022,.075,z-tras)
    m=np.maximum(corpo*pesc,np.maximum(bigode,mosca*.9))*(z>.45)
    if tipo=='cavanhaque': m=np.maximum(m*ss(.40,.33,a+.10*ss(6.40,6.20,y))*ss(.92,1.04,z),bigode*.9)
    return m*np.where((a>.80)&(y>6.86)&(z<.66),0,1)
def agrupar(H,O,r,qt,aperta,comp=None,faixa_=(.02,.075)):
    """Junta fios vizinhos em mechas: as pontas se aproximam da mecha."""
    q,k,_=O.shape;c=H.rng.choice(q,qt,replace=False);_,j=cKDTree(r[c]).query(r);t=np.linspace(0,1,k)[None,:,None];guia=O[c][j]
    f=(1 if comp is None else ss(*faixa_,comp)[:,None,None])*aperta*t**1.1*H.rng.uniform(.6,1.1,(q,1,1));return O*(1-f)+guia*f,j
def faixa(P,cor,cima=7.93,baixo=7.60,inc=.17):
    bv=BVHTree.FromPolygons(P.tolist(),F4.tolist());nu,nv=200,18;pts=[]
    for j in range(nv):
        v=j/(nv-1);inch=.034*(1-(2*v-1)**4)+.016
        for i in range(nu):
            a=2*math.pi*i/nu;d=Vector((math.sin(a),0,math.cos(a)));y=baixo+(cima-baixo)*v+inc*(math.cos(a)-1)*.5;o=Vector((0,y,.48));h=None
            h=bv.ray_cast(o+d*3,-d)[0];pts.append(h+d*inch)
    pts=np.array(pts).reshape(nv,nu,3)
    for _ in range(3): pts=(np.roll(pts,1,1)+2*pts+np.roll(pts,-1,1))/4
    f=[[j*nu+i,j*nu+(i+1)%nu,(j+1)*nu+(i+1)%nu,(j+1)*nu+i] for j in range(nv-1) for i in range(nu)]
    m=malha('faixa',conv(pts.reshape(-1,3)),f);m.shade_smooth();mt,b=mat('faixa',hexa(cor),Roughness=.85,Sheen_Weight=.4);nt=mt.node_tree;w=nt.nodes.new('ShaderNodeTexNoise');w.inputs['Scale'].default_value=90;bp=nt.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.35;bp.inputs['Distance'].default_value=.02;nt.links.new(w.outputs[0],bp.inputs['Height']);nt.links.new(bp.outputs[0],b.inputs['Normal']);obj('faixa',m,mt)
_ol=sorted({i for s in 'lr' for f in G[f'helper-{s}-eye'] for i,_ in f});_nu=sorted({i for f in G['joint-neck'] for i,_ in f})
def alinhar(Q):
    # os alvos mexem na altura do corpo: volta a cabeça para o lugar e o tamanho da original
    alt=lambda A:A[IDX][:,1].max()-A[_nu][:,1].mean();e=alt(V)/alt(Q);Q=Q*e;return Q+(V[_ol].mean(0)-Q[_ol].mean(0))*np.array([0,1,1])
def moldar(Q,m):
    # o formato da cabeça: largura em cada altura (queixo, mandíbula, bochecha, têmpora, topo), alongamento e nariz
    if not m: return Q
    Q=Q.copy();y=V[:,1];w=np.interp(y,[6.0,6.25,6.55,6.95,7.40,7.85,8.45],[1,m.get('queixo',1),m.get('mandibula',1),m.get('bochecha',1),m.get('olhos',1),m.get('testa',1),m.get('topo',1)])
    Q[:,0]*=w;c=7.28;a=m.get('longo',1);baixo=np.minimum(y-c,0);Q[:,1]+=np.maximum(baixo,-1.08)*(a-1)+np.maximum(y-c,0)*(m.get('alto',1)-1)
    x=V[:,0];z=V[:,2];nz=np.exp(-(x/.24)**4)*ss(6.76,6.88,y)*ss(7.42,7.15,y)*ss(1.42,1.60,z);n=m.get('nariz',(1,1,0))
    Q[:,0]*=1+nz*(n[0]-1);Q[:,2]+=nz*(n[1]-1)*.32;Q[:,1]-=nz*n[2]
    bo=np.exp(-(x/.42)**4-((y-6.655)/.17)**4)*(z>1.1);b=m.get('boca',(1,1));Q[:,0]*=1+bo*(b[0]-1);Q[:,2]+=bo*(b[1]-1)*.2
    return Q
def argola(Pt):
    # brinco na orelha
    i=IDX[np.argmin(np.linalg.norm(V[IDX]-np.array([-.82,6.90,.52]),axis=1))];p=Pt[i]
    bpy.ops.mesh.primitive_torus_add(major_radius=.062,minor_radius=.013,major_segments=48,minor_segments=16,location=tuple(conv(p+np.array([.03,.0,.03]))),rotation=(math.pi/2,0,.35));o=bpy.context.object;o.data.shade_smooth();mt,b=mat('ouro',hexa('#d9a83c'),Metallic=1.,Roughness=.18);o.data.materials.append(mt)
def tubo(H,cam,raio,fios_n=46,torce=22,trama=True,afina=.35):
    """Uma trança: fios girando em volta do caminho, em três pernas."""
    cam=np.asarray(cam);k=len(cam);tg=np.gradient(cam,axis=0);tg/=np.linalg.norm(tg,axis=1,keepdims=True)+1e-9;ref=np.array([.21,.35,.91]);e1=np.cross(tg,ref);e1/=np.linalg.norm(e1,axis=1,keepdims=True)+1e-9;e2=np.cross(tg,e1)
    s_=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(cam,axis=0),axis=1))]);R=H.rng;t=np.linspace(0,1,k);rr=raio*(1-afina*t**2)*np.minimum(1,(1-t)*9+.25);O=[]
    for n in range(fios_n):
        p=n%3;f=p*2.094;a=R.uniform(0,6.28);q=raio*.56*np.sqrt(R.random());an=s_*torce+f
        if trama: u=np.sin(an)*rr*.72;v=np.sin(2*an)*rr*.38
        else: u=np.cos(an)*rr*.5;v=np.sin(an)*rr*.5
        O.append(cam+e1*(u+q*np.cos(a+an*.5)*rr/raio)[:,None]+e2*(v+q*np.sin(a+an*.5)*rr/raio)[:,None])
    return np.stack(O)
def tranca(H,P,t,mc,ff,K,sem):
    R=H.rng;c=t['corte'];todos=[];mec=[]
    if c!='trancas': # raiz crespinha cobrindo o couro entre as mechas
        q=60000;r,nn,b=H.raizes(q,mc*(.4+.6*ff)*(1 if c=='dreads' else ss(7.02,7.25,BY)));L=(.012+.030*ff[H.kdB.query(b)[1]])*R.uniform(.7,1.1,q);O=H.crescer(r,nn,L,nn+0*nn,passos=6,desvio=.55,colide=False);fios('raiz',O,K,.0022,rug=.5,var=.2,sem=sem+5)
    if c=='trancas':
        bv=BVHTree.FromPolygons(P.tolist(),F4.tolist());C=Vector((0,7.42,.42));N_=15;fina=.036
        for j in range(N_):
            th=(j/(N_-1)*2-1)*1.52;pts=[]
            for ph in np.linspace(.35,2.75,64):
                d=Vector((math.sin(ph)*math.sin(th),math.sin(ph)*math.cos(th)+(.0 if ph<1.9 else -.25*(ph-1.9)),math.cos(ph))).normalized();h,n,_,_=bv.ray_cast(C+d*3,-d)
                if h is None: continue
                _,i=H.kd.query(h)
                if mc[i]>.5: pts.append(np.array(h+n*(-.045 if t.get('faixa') and 7.38<BY[i]<7.99 else .018)))
            if len(pts)<8: continue
            pts=np.array(pts);fim=pts[-1];L=t['comp']*(.55 if abs(th)>1.1 else 1)*R.uniform(.85,1.1);q=14;ex=[fim+np.array([math.copysign(.03,th)*u*3,-L*u,-.10*math.sin(min(1,u*2)*1.57)]) for u in np.linspace(.05,1,q)]
            cam=np.concatenate([pts,ex]);todos.append(tubo(H,cam,fina));mec+= [j]*46
        O=[]
        for x in todos: # mesmo número de pontos em todas
            u=np.linspace(0,x.shape[1]-1,70);i0=np.floor(u).astype(int).clip(0,x.shape[1]-2);w=(u-i0)[None,:,None];O.append(x[:,i0]*(1-w)+x[:,i0+1]*w)
        fios('cabelo',np.concatenate(O),K,.0062,rug=.42,var=.15,sem=sem,mecha=np.array(mec),tomM=.10);return
    dr=c=='dreads';q=330 if dr else 560;r,nn,b=H.raizes(q*14,mc*(.12+.88*ff)*(1 if dr else ss(7.05,7.35,BY)*np.where((BZ>.62)&(BY<7.62),0,1)));fica=[]
    for i in range(len(r)):  # espalha as raízes por igual
        if len(fica)>=q: break
        if not fica or np.min(np.linalg.norm(r[fica]-r[i],axis=1))>(.086 if dr else .068): fica.append(i)
    r,nn,b=r[fica],nn[fica],b[fica];q=len(r);topo=ss(7.55,8.25,b[:,1]);f=ff[H.kdB.query(b)[1]];sg=np.sign(b[:,0]+R.normal(0,.08,q))
    if dr:
        fl=np.stack([sg*(.75-.2*topo),.10*topo-.5*(1-topo),-.45+.1*topo],1);O=H.crescer(r,nn,t['comp']*R.uniform(.75,1.1,q)*(.55+.45*topo+.15),nn*(.8-.5*topo[:,None])+fl*.75,passos=22,grav=lambda k:np.array([0,-2.0,0]),chao=.05,desvio=.10,rostoLivre=(0,))
        for _ in range(3): O[:,1:-1]=(O[:,:-2]+2*O[:,1:-1]+O[:,2:])/4
        raio,n,tor=.036,40,16
    else:
        abre=np.stack([sg*.45,0*topo+.15,.10+0*topo],1);O=H.crescer(r,nn,(.05+t['comp']*f*(.5+.5*topo))*R.uniform(.75,1.2,q),nn+abre*.7,passos=14,grav=.35,chao=.02,desvio=.30,colide=False);raio,n,tor=.031,34,34
    T=np.concatenate([tubo(H,x,raio,n,tor,trama=False,afina=.3) for x in O]);fios('cabelo',T,K,.0060,rug=.46,var=.18,sem=sem,mecha=np.repeat(np.arange(q),n),tomM=.2)
def coque(H,P,t,mc,K,sem):
    R=H.rng;q=52000;r,nn,b=H.raizes(q,mc);alvo_=np.array([0,7.78,-.46]);d=alvo_-r;dist=np.linalg.norm(d,axis=1);O=H.crescer(r,nn,np.minimum(dist*.95,.75)*R.uniform(.8,1.05,q),nn*.10+d/dist[:,None],passos=10,chao=.012+.03*R.random(q),desvio=.03);O,m=agrupar(H,O,r,1500,.4);fios('cabelo',O,K,.0036,rug=.34,var=.18,sem=sem,mecha=m,tomM=.24)
    n=9000;c=np.array([0,7.86,-.66]);u=R.uniform(0,6.28,n);k=18;tt=np.linspace(0,1,k)[None,:];a=u[:,None]+tt*2.6;h=R.uniform(-1,1,(n,1));w=np.arccos(np.clip(h,-1,1));rr=.27*(1+.05*np.sin(a*3+h*4))*R.uniform(.90,1.02,(n,1));B=np.stack([rr*np.sin(w)*np.cos(a),rr*np.sin(w)*np.sin(a),rr*np.cos(w)*.72+0*a],2)+c;fios('coque',B,K,.0042,rug=.34,var=.2,sem=sem+2,mecha=(u*6).astype(int),tomM=.22)
def oculosDe(Pt):
    for s in(-1,1):
        i=sorted({i for f in G[f"helper-{'l' if s>0 else 'r'}-eye"] for i,_ in f});ce=Pt[i].mean(0)+np.array([s*.02,-.02,.30]);bpy.ops.mesh.primitive_torus_add(major_radius=.225,minor_radius=.020,major_segments=64,minor_segments=14,location=tuple(conv(ce)),rotation=(math.pi/2,0,s*.12));o=bpy.context.object;o.scale=(1.12,.80,1);o.data.shade_smooth();m,_=mat('arm',hexa('#20242a'),Roughness=.3,Coat_Weight=.6);o.data.materials.append(m)
        L=np.array([[ce+np.array([s*.25,.02,0]),ce+np.array([s*.42,.03,-.25]),ce+np.array([s*.50,.05,-.75])]]);fios('haste',L,hexa('#20242a'),.018,var=0,ponta=1)
    L=np.array([[np.array([-.09,ce[1]+.03,ce[2]+.01]),np.array([0,ce[1]+.06,ce[2]+.05]),np.array([.09,ce[1]+.03,ce[2]+.01])]]);fios('ponte',L,hexa('#20242a'),.018,var=0,ponta=1)
def rosto(t):
    cen();Pt=moldar(alinhar(soma(alvos(t))),t.get('molde'));P=subdiv(Pt[IDX],N);n=normais(P,F4);tom=t['tom'];cc=t.get('cor','preto');K=hexa(CAB[cc]);sem=t.get('semente',5);H=Pelos(P,n,sem);corte=t.get('corte','careca');hl=t.get('linha',{})
    mc=mCouro(**hl);dentro=mCouro(**{**hl,'mole':.20});barba=t.get('barba','-');mb=mBarba(barba,big=t.get('bigode',1)) if barba!='-' else BY*0
    deg=t.get('deg',1);fz=lambda y,z:ss(*[(6.2,6.9),(6.95,7.60),(7.10,7.80),(7.30,7.98)][deg],y+.10*ss(.3,-.2,z))
    ff=fz(BY,BZ);d_cab={'careca':.16 if t.get('sombra') else 0,'curto':.72,'crespo':.72,'black':.75,'liso':.6,'longo':.5,'solto':.75,'cachos':.7,'twists':.55,'dreads':.86,'trancas':.78,'coque':.6}[corte];db={'-':0,'rala':.40,'curta':.55,'cheia':.66,'barbao':.75,'cavanhaque':.50,'bigode':.45}[barba]
    pinta=1+.12*ruido(BASE,60,8);n=fazPele(P,tom,t,mc*np.minimum(1,d_cab*1.12)*(.34+.66*ff)*pinta,mb*db*pinta,cc);fazOlhos(Pt,t,t.get('olhar',(-.13,.03)))
    if t.get('expr')=='sorri': fazDentes(Pt)
    crespo=tom>=3 and t.get('crespo',True);R=H.rng;K=K*1.5 if cc=='preto' else K
    if corte in('twists','dreads','trancas'): tranca(H,P,t,mc,ff,K,sem)
    elif corte=='coque': coque(H,P,t,mc,K,sem)
    elif corte!='careca':
        if corte=='cachos' and not crespo: crespo=True
        q={'curto':110000,'crespo':120000,'black':120000,'liso':95000,'longo':900,'solto':110000,'cachos':85000}[corte];r,nn,b=H.raizes(q,mc*(.62+.38*ff));f=fz(b[:,1],b[:,2]);f=f*(1-.75*ss(7.32,7.02,b[:,1])*(b[:,2]>.55)*(corte!='longo'));L=t.get('comp',{'curto':.06,'crespo':.12,'black':.42,'liso':.2,'longo':2.2,'solto':.4,'cachos':.36}[corte])
        din=H.kdB.query(b)[1];den=dentro[din];topo=ss(7.55,8.25,b[:,1]);mec=None
        if corte in('curto','crespo','black','solto','cachos') and crespo:
            solto=corte in('solto','cachos');forma=((.66+.34*topo)*(1-.52*ss(7.95,8.40,b[:,1])*ss(.62,.25,abs(b[:,0])*1.0))+0) if solto else ((.42+.58*topo)*(1-.48*ss(7.95,8.40,b[:,1])*(t['comp']>.4))) if corte=='black' else (.55+.45*topo);tuf=1+(.38*ruido(b,9,21+sem)+.22*ruido(b,19,5+sem) if solto else .18*ruido(b,11,21+sem))
            comp=(.014+(L-.014)*f*(.25+.75*den)*forma*tuf)*R.uniform(.82,1.08,q);cima=np.array([0,.55,.05]) if corte=='crespo' else np.array([0,.1,.05]);abre=np.stack([np.sign(b[:,0])*(.75*ss(.05,.45,abs(b[:,0]))+.25),0*topo-.10,0*topo+.05],1)*(1 if solto else .25 if corte=='black' else 0)
            if t.get('faixa'): comp=np.where((b[:,1]>7.40)&(b[:,1]<7.99)&((t['comp']<.2)|(b[:,2]>.70)),.012,comp)
            O=H.crescer(r,nn,comp,nn+cima*topo[:,None]*.6+abre*.8,passos=16 if corte!='curto' else 7,cachoR=0,desvio=.24 if solto else .16,grav=.22 if solto else 0,colide=False)
            if corte!='curto':
                O,mec=agrupar(H,O,r,{'crespo':3600,'black':4200,'solto':1900,'cachos':950}[corte],.80 if solto else .62,comp)
                k=O.shape[1];tt=np.linspace(0,1,k)[None,:];rm=np.random.default_rng(3);fa=rm.uniform(0,6.28,mec.max()+1)[mec][:,None];vo=rm.uniform(.8,1.25,mec.max()+1)[mec][:,None]
                e1=np.cross(nn,np.array([.3,1,.2]));e1/=np.linalg.norm(e1,axis=1,keepdims=True)+1e-9;e2=np.cross(nn,e1);amp={'crespo':.021,'black':.029,'solto':.042,'cachos':.052}[corte]*np.minimum(1,tt*2.2)*R.uniform(.7,1.25,(q,1))*np.minimum(1,comp[:,None]/.045);v=vo*tt*comp[:,None]*{'crespo':62,'black':62,'solto':46,'cachos':36}[corte]+fa+R.normal(0,.35,(q,1))
                O=O+e1[:,None]*(np.cos(v)*amp)[...,None]+e2[:,None]*(np.sin(v)*amp)[...,None]
            raio=.0021+.0010*ss(.012,.05,comp)
        elif corte in('curto','crespo','black','liso'):
            es=t.get('estilo','');sg=-1 if t.get('esq') else 1;pa=np.array({'lado':(.95*sg,.12,.10),'topete':(.10*sg,.70,.10),'franja':(.12*sg,-.02,1.0),'tras':(.05,.10,-1.0),'espetado':(0,.9,.15),'ondas':(.45*sg,.20,.35)}.get(es,(.15,.10,.75)));pa=pa+(np.array([.05,.0,-1.0])-pa)*ss(.25,.05,b[:,2])[:,None] if t.get('costas') else pa;frenteL=ss(.75,1.25,b[:,2])*topo;lat=np.stack([b[:,0]*.25,-1+0*topo,-.30+0*topo],1);fl=pa*topo[:,None]+lat*(1-topo[:,None])
            comp=(.022+(L-.022)*f*(.45+.55*den)*((.34 if es=='ondas' else .45)+.6*topo)*(1+.35*frenteL*(es in('topete','franja'))))*R.uniform(.72,1.1,q)
            if t.get('faixa'): comp=np.where((b[:,1]>7.34)&(b[:,1]<7.99),.010,comp)
            O=H.crescer(r,nn,comp,nn*{'topete':.70,'espetado':1.1,'ondas':.34,'tras':.34,'lado':.36,'franja':.30}.get(es,.45)+fl,passos=14,grav={'franja':.55,'ondas':.35,'lado':.18,'topete':-.05,'espetado':0,'tras':.12}.get(es,.06),chao=.014+(.13 if es=='ondas' else .085 if es in('topete','franja','tras') else .06)*R.random(q)**.8*topo*(corte=='liso'),desvio=.045,colide=corte=='liso')
            if t.get('onda') and corte=='liso':
                tt=np.linspace(0,1,14)[None,:];mm=cKDTree(r[R.choice(q,330,replace=False)]).query(r)[1];fa=(3.4*ruido(r,2.4,sem)[:,None]+R.uniform(-.35,.35,330)[mm][:,None]);on=1.15*t['onda']*ss(.10,.6,tt)*ss(.06,.22,comp)[:,None];O[:,:,0]+=on*np.sin(tt*8+fa);O[:,:,1]+=.8*on*np.cos(tt*8+fa)
            O,mec=agrupar(H,O,r,1500 if es=='ondas' or t.get('onda') else 1300,.50 if t.get('onda') else .62,comp,(.06,.19));raio=.0019+.0010*ss(.02,.08,comp)
        else:
            lado=t.get('risca',.12);s_=np.sign(b[:,0]-lado);fl=np.stack([s_*(.60+.25*topo),-.55+.35*topo,-.45+.15*topo],1);comp=L*R.uniform(.80,1.0,q)*(1-.16*ss(.2,.9,b[:,2]))
            O=H.crescer(r,nn,comp,nn*.55+fl,passos=30,grav=lambda k:np.array([0,-2.6,0])+np.stack([-s_*.5*(k>.42),0*s_,-.55*(k<.35)+0*s_],1),chao=.05+.09*R.random(q),desvio=.03,rostoLivre=(lado,))
            for _ in range(4): O[:,1:-1]=(O[:,:-2]+2*O[:,1:-1]+O[:,2:])/4   # tira as quinas
            tt=np.linspace(0,1,30)[None,:];fa=R.uniform(0,6.28,(q,1));on=t.get('onda',.045)*ss(.25,.8,tt);O[:,:,0]+=on*np.sin(tt*15+fa);O[:,:,2]+=on*np.cos(tt*15+fa)
            gr=r;q=62000;r,nn,b=H.raizes(q,mc);d,jj=cKDTree(gr).query(r,k=3);w=1/(d+.01);w=w/w.sum(1,keepdims=True);same=np.sign(b[:,0]-lado)[:,None]==s_[jj];w=w*same+1e-6;w/=w.sum(1,keepdims=True);mec=jj[:,0]
            desl=(O[jj]*w[...,None,None]).sum(1);base=(gr[jj]*w[...,None]).sum(1);ap=1-.62*tt[0]**.8;prop=O[mec]-gr[mec][:,None];mist=desl-base[:,None];mx=(tt[0]**.7*.75)[None,:,None]
            O=r[:,None]+mist*(1-mx)+(prop+(gr[mec]-r)[:,None]*(1-ap)[None,:,None])*mx+R.normal(0,.016,(q,1,3))*tt[...,None]
            corta=R.uniform(.86,1,q);idx=tt*corta[:,None]*29;i0=np.floor(idx).astype(int).clip(0,28);u=(idx-i0)[...,None];ar=np.arange(q)[:,None];O=O[ar,i0]*(1-u)+O[ar,i0+1]*u;raio=.0036
            ruim=(O[:,:,1]<7.62)&(O[:,:,1]>6.1)&(abs(O[:,:,0])<.60)&(O[:,:,2]>.95);pr=np.where(ruim.any(1),ruim.argmax(1),30);jx=np.minimum(np.arange(30)[None,:],np.maximum(pr-1,0)[:,None]);O=O[ar,jx]+np.arange(30)[None,:,None]*1e-5
        fios('cabelo',O,K,raio,rug=.42 if crespo else .40,var=.18,sem=sem,mecha=mec,tomM=.38 if corte=='longo' else .28)
    if barba!='-':
        L,q,rb={'rala':(.013,42000,.0019),'curta':(.028,60000,.0021),'cheia':(.085,95000,.0023),'barbao':(.60,95000,.0024),'cavanhaque':(.030,34000,.0021),'bigode':(.040,16000,.0021)}[barba];r,nn,b=H.raizes(q,np.clip(mb,0,1)**1.3);a=abs(b[:,0]);y=b[:,1];big=(y>6.62)&(a<.36);queixo=ss(6.62,6.30,y)*ss(.80,.25,a);cost=ss(6.70,7.05,y)
        borda=np.clip(mBarba(barba,(b[:,0],b[:,1],b[:,2]),big=1),0,1);fino=.30+.70*ss(.25,.95,borda) # curto e fino na borda, cheio no meio
        L=np.where(big,np.clip(L*t.get('compBarba',1),.012,.046),t.get('compBarba',1)*L*(.42+.58*queixo)*(1-.72*cost)*fino)*R.uniform(.78,1.08,q);sg=np.sign(b[:,0])
        # sentido do fio: o bigode sai do meio para os cantos; a barba desce e fecha no queixo
        fl=np.where(big[:,None],np.stack([sg*(.95+.2*a),-.42-1.3*a,.05+0*a],1),np.stack([-sg*.30*ss(.25,.8,a),-1+0*a,.34*ss(.9,.3,a)],1))
        O=H.crescer(r,nn,L,nn*np.where(big,.22,.42 if crespo else .32)[:,None]+fl*.85,passos=9 if barba!='barbao' else 20,desvio=.07,grav=.12 if barba=='barbao' else 0,chao=.004,colide=barba!='barbao');O,mb_=agrupar(H,O,r,q//(9 if barba in('rala','cavanhaque','bigode') else 14),.30 if barba!='barbao' else .5)
        if crespo:
            k=O.shape[1];tt=np.linspace(0,1,k)[None,:];e1=np.cross(nn,np.array([.3,1,.2]));e1/=np.linalg.norm(e1,axis=1,keepdims=True)+1e-9;e2=np.cross(nn,e1);fa=R.uniform(0,6.28,mb_.max()+1)[mb_][:,None];amp=(.006 if barba!='barbao' else .016)*np.minimum(1,tt*2.5)*np.where(big,.4,1)[:,None]*np.minimum(1,L[:,None]/.03);v=tt*L[:,None]*80+fa+R.normal(0,.3,(q,1));O=O+e1[:,None]*(np.cos(v)*amp)[...,None]+e2[:,None]*(np.sin(v)*amp)[...,None]
        KB=hexa(CAB[t.get('corBarba',cc)]);fios('barba',O,KB*(1.5 if t.get('corBarba',cc)=='preto' else 1),rb*(.72+.28*fino),rug=.36,sem=sem+1,mecha=mb_,tomM=.20)
    # sobrancelhas
    if not t.get('sob',1): return
    so=t.get('sob',1);a=AX;arco=7.475+.055*np.sin(np.clip((a-.10)/.42,0,1)*2.2)-.05*ss(.42,.58,a);larg=(.024-.012*ss(.25,.5,a))*so**.6;m=np.exp(-((BY-arco)/larg)**4)*ss(.05,.19,a)*ss(.54,.44,a)*(BZ>.9)
    r,nn,b=H.raizes(int(900*so),m+1e-12);sg=np.sign(b[:,0]);aa=abs(b[:,0]);O=H.crescer(r,nn,.050*R.uniform(.7,1.1,len(r)),nn*.28+np.stack([sg*(.35+1.2*ss(.1,.3,aa)),.9-1.3*ss(.1,.42,aa),0*sg],1),passos=6,desvio=.13,chao=.006);fios('sob',O,hexa(CAB[t.get('corSob',cc if cc not in('grisalho','platinado') else 'castanho')]),.0021)
    # cílios
    for k,(sinal,comp) in ({} if 1 else {'2':(1,.018 if t.get('fem') else .012),'1':(-1,.008)}).items():
        for l in 'lr':
            fs=G[f'helper-{l}-eyelashes-{k}'];i=np.array(sorted({i for f in fs for i,_ in f}));q=Pt[i];d,j=H.kd.query(q);perto=i[d<np.quantile(d,.45)];w=Pt[perto];w=w[np.argsort(w[:,0])];u=np.sort(R.uniform(0,len(w)-1,70 if k=='2' else 30));z=np.floor(u).astype(int).clip(0,len(w)-2);p0=w[z]+(w[z+1]-w[z])*(u-z)[:,None];ce=w.mean(0)
            dr=np.stack([(p0[:,0]-ce[0])*2.2,np.full(len(p0),.15*sinal),np.full(len(p0),1.)],1);comp_=comp*(1.35 if t.get('fem') else 1);tt=np.linspace(0,1,6);O=p0[:,None]+dr[:,None]*comp_*tt[None,:,None];O[:,:,1]+=sinal*.05*(tt**2)*(1.4 if t.get('fem') else 1);fios('cil',O,hexa('#0a0706'),.0024,ponta=.1)
    if t.get('faixa'): faixa(P,t['faixa'])
    if t.get('brinco'): argola(Pt)
    if t.get('oculos'): oculosDe(Pt)
def fotografar(arq,larg=400,alt=470,am=14,th=1,az=-18,escala=3.1,alvo_=(0,-.45,7.12)):
    motor(am,th);camera(larg,alt,alvo_,16,escala,az,3)
    luz((-4.5,-7,11.5),760,2.4,(1,.93,.84));luz((5,-7,7.5),90,5,(.82,.9,1));luz((4,5,10.5),620,2.5,(.9,.95,1));luz((-5,4,8),200,2.5,(1,.85,.7))
    s=bpy.context.scene;s.cycles_curves.shape='RIBBONS';s.render.filepath=arq;bpy.ops.render.render(write_still=True)
