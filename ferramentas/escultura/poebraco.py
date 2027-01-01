# põe os braços e as mãos novos nas folhas do corpo: poebraco.py bra origem destino [tons]
import sys,os;import numpy as np;from PIL import Image
B,D,DEST=sys.argv[1:4];tons=sys.argv[4:] or [f'{t}{f}' for f in ('','f') for t in range(7)]
from scipy.ndimage import gaussian_filter1d as gf
ab=lambda p:np.asarray(Image.open(p).convert('RGBA')).astype(float)
def pre(a): a=a.copy();a[...,:3]*=a[...,3:]/255;return a
def des(a): a=a.copy();m=a[...,3:]/255;a[...,:3]=np.where(m>.004,a[...,:3]/np.maximum(m,.004),0);return np.clip(a,0,255)
def reduz(a,w,h,caixa=None):
    o=[np.asarray(Image.fromarray(a[...,k].astype('f')).resize((w,h),Image.LANCZOS,box=caixa)) for k in range(4)];return np.clip(np.stack(o,-1),0,255)
def braco(im,Lu,Lf):
    a=pre(im);pp=990/((Lu+Lf)*1.25);s0=495-(Lu+Lf)/2*pp;s1=s0+Lu*pp;s2=s1+Lf*pp;ku=145/(s1-s0);kf=112/(s2-s1);kx=64/180
    larg=97;meia=larg/2/kx;cx=225;cima=reduz(a,larg,109,(cx-meia,s0+36/ku,cx+meia,s1));baixo=reduz(a,larg,141,(cx-meia,s1,cx+meia,min(990,s1+141/kf)))  # sheet y 80..189 e 189..330
    o=np.zeros((330,larg,4));o[80:189]=cima;o[189:330]=baixo
    al=o[...,3];xs=np.arange(larg);c=np.array([(al[y]@xs)/al[y].sum() if al[y].sum()>50 else np.nan for y in range(330)]);c[:80]=c[80];c=gf(c,14,mode='nearest')
    for y in range(80,330):
        d=(c[y]-48.4)*.85;o[y]=np.stack([np.interp(xs+d,xs,o[y,:,k],0,0) for k in range(4)],-1)
    hw=(o[80,:,3]>128).sum()/2
    for y in range(80,125): # a largura extra do ombro some aos poucos, sem degrau
        k=1+3/hw*(.5+.5*np.cos(np.pi*(y-80)/45));o[y]=np.stack([np.interp(48.4+(xs-48.4)/k,xs,o[y,:,c_],0,0) for c_ in range(4)],-1)
    linha=o[80].copy();hw+=3
    for y in range(30,80): # topo redondo em volta do ombro, que fica em y=72
        w=hw if y>70 else hw*np.sqrt(max(0,1-((70-y)/40)**2))
        if w<1: continue
        o[y]=np.stack([np.interp(48.4+(xs-48.4)*hw/w,xs,linha[:,k],0,0) for k in range(4)],-1)
    # músculo do ombro: o lado de fora (esquerda) sai mais cheio e entra no braço em V
    for y in range(30,150):
        q=max(0,(y-36)/114);b=np.sin(np.pi*min(1,q*1.05+.30))**1.2 if q<.67 else 0;b=max(0,b);b=.62*np.sin(np.pi*np.clip((y-30)/118,0,1))**1.2
        ix=xs.astype(float);e=48.4;w=33.;k=1+.50*b;ix=np.where(xs<e,e-(e-xs)/k,e+(xs-e)/(1+.10*b));o[y]=np.stack([np.interp(ix,xs,o[y,:,c_],0,0) for c_ in range(4)],-1)
    yy,xx=np.mgrid[0:330,0:97].astype(float)
    sulco=lambda x0,y0,x1,y1,x2,y2,f,l:_sulco(xx,yy,(x0,y0),(x1,y1),(x2,y2),f,l)
    o[...,:3]*=(1-sulco(20,142,40,122,62,74,.085,4.5)+sulco(13,128,32,112,52,70,.045,7))[...,None]
    for y in range(30,304):
        w=(o[y,:,3]>128).sum()/2
        if w<2: continue
        q=np.clip(abs(xs-46.5)/w,0,1.1);o[y,:,:3]*=(1.08-.30*q**2.6)[:,None]**np.array([.72,1.05,1.25])
    o[292:]=0;return o
def _sulco(xx,yy,a,b,c,f,l):
    d=np.full(xx.shape,1e9)
    for u in np.linspace(0,1,40):
        px,py=[(1-u)**2*a[i]+2*u*(1-u)*b[i]+u*u*c[i] for i in (0,1)];d=np.minimum(d,((xx-px)**2+(yy-py)**2)/(1e-3+np.sin(np.pi*min(.97,max(.03,u)))))
    return f*np.exp(-d/2/l**2)
def so_um(a): # tira pedaços soltos do corpo que entraram na foto da mão
    from scipy.ndimage import label
    l,n=label(a[...,3]>20)
    if n>1: m=np.argmax(np.bincount(l.ravel())[1:])+1 if l[2,165]==0 else l[2,165];a=a.copy();a[l!=m]=0
    return a
def faixa(o):
    m=np.zeros((330,97));larg_=(o[264:286,:,3]>128).sum(1).mean()/2+4.6
    for y in range(259,290):
        w=larg_;b=min(y-259,289-y);w-=max(0,2.5-b)*.7;x=(np.arange(97)-48.4)/w;al=np.clip((1-abs(x))*w+.5,0,1)
        v=246*(1-.30*np.abs(x).clip(0,1)**2.4)*(.84 if b<1 else .94 if b<3 else 1)*(1-.05*(np.arange(97)%4<1.5));cor=np.stack([v,v,v*1.0,np.full(97,255.)],-1)
        cor=cor*al[:,None];o[y]=cor+o[y]*(1-al[:,None]);m[y]=al
    return m
os.makedirs(DEST,exist_ok=True);masc={}
for t in tons:
    med=np.load(f'{B}/med-{t}.npy')
    for folha,br,ma in (('pecas','braco','palma'),('costas','bracoc','dorso')):
        f=ab(f'{D}/{folha}-{t}.webp');novo=braco(ab(f'{B}/{br}-{t}.png'),*med);n=des(novo)
        def me(a): a=a.reshape(-1,4);a=a[a[:,3]>250][:,:3];return np.median(a,0)
        g=me(f[90:170,585:630])/me(n[90:170,25:70]);novo[...,:3]*=g;mk=faixa(novo);masc[(folha,t[1:])]=mk
        f[0:330,560:657]=des(novo)
        # tira a bola do ombro do tronco: sobra só um círculo de pele por baixo do braço
        mk_=ab(f'{D}/{folha}-mascara{t[1:]}.webp');jr=(mk_[...,:3].max(-1)>90)&(mk_[...,3]>90);Y,X=np.mgrid[0:532,0:1160].astype(float)
        for x0,x1,jx,v in ((0,242,121,.88),(242,559,400.4,.3)) if folha=='pecas' else ((242,559,400.4,2.62-np.pi),(0,242,121,2.62-np.pi)):
            # de lado, a pele dentro da cava fica, para não abrir buraco com o braço erguido; no resto o braço sai por trás da camisa
            fica=(abs(X-jx)<54)*(Y<100)*1.
            if folha=='pecas' and x0==0: fica=np.maximum(fica,(X<jx)*np.clip(X-(75-35*(Y-68)/107)+.5,0,1))
            if folha=='costas': # a cava de trás fica limpa: só camisa, com a ponta arredondada
                z=np.s_[92:262,x0:x1];yy_=Y[z];xx_=X[z]-jx;lim=np.interp(yy_,[92,150,172,200,262],[92,92,78,84,89]);f[z][...,3]*=np.clip(lim-xx_+.5,0,1)
                z=np.s_[92:190,x0:x1];f[z][...,3]*=np.where(X[z]-jx>38,np.clip(mk_[z][...,:3].max(-1)*mk_[z][...,3]/255/110,0,1),1)
            for y in range(62,215):
                c=np.where(jr[y,x0:x1])[0]
                if len(c)<3: continue
                a,b=x0+c.min(),x0+c.max();f[y,x0:a,3]*=fica[y,x0:a];f[y,b+1:x1,3]*=fica[y,b+1:x1]
        for nome,(x,y) in (('solta',(924,0)),(ma,(1036,0)),('plana',(400,408)),('dedo',(520,408)),('concha',(640,408))):
            h=reduz(pre(so_um(ab(f'{B}/{nome}-{t}.png'))),110,110)
            if nome in ('solta','plana','dorso','concha'): u_=me(des(h)[16:60]);gm=g*(me(n[90:170,25:70])*g/(u_*g))**.7
            else: gm=g
            h[...,:3]*=gm;h[:2]=0;h=des(h);f[y:y+110,x:x+110]=h
        Image.fromarray(f.round().astype('uint8')).save(f'{DEST}/{folha}-{t}.webp',quality=90,method=6)
for (folha,s),mk in masc.items():
    p=f'{folha}-mascara{s}.webp';m=ab(f'{D}/{p}');r=m[0:330,560:657];r[:]=0;r[...,1]=255;r[...,3]=mk*255;Image.fromarray(m.round().astype('uint8')).save(f'{DEST}/{p}',lossless=True,method=6)
