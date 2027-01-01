# gera cada cabeça vista de trás, para o lance livre: costas.py pasta parte total [ids...]
import sys,os,time,traceback;from cabeca import *;from todos import tudo,L,BRANCO
from mathutils import Matrix
from PIL import Image
S=sys.argv[1];p,n=int(sys.argv[2]),int(sys.argv[3]);ids=[int(x) for x in sys.argv[4:]] or list(range(-1,len(L)));T=f'{S}/_c{p}.png';os.makedirs(S,exist_ok=True)
def corta(im,t):
    """tira o corte do pescoço, que de trás ficaria à mostra; cabelo solto comprido já cobre"""
    dreads=t.get('corte')=='dreads' or t.get('dreads')
    if t.get('corte') in('longo','blackao') or t['arq'] in('hortencia','magic-paula'): return im
    y0,inc,x1=(220,.07,270) if dreads else (203,.05,271) if t.get('fem') else (210,.12,274)
    yy,xx=np.mgrid[0:345,0:480];q=np.clip((y0+(xx-168)*inc-yy)/12+.5,0,1);k=np.clip((x1-xx)/10,0,1)
    if dreads: k=k*np.clip((xx-180)/10,0,1)
    im[...,3]=(im[...,3]*(1-(1-q)*k)).astype('uint8');return im
for i in ids[p::n]:
    t0=time.time();t=dict(BRANCO) if i<0 else tudo(i);t['soCabeca']=t['costas']=1;a=f"{S}/{t['arq']}-costas.webp"
    if os.path.exists(a): continue
    try:
        rosto(t);t1=time.time();g=Matrix.Rotation(math.radians(-100),4,'Z')   # a luz acompanha a câmera, como na vista de lado
        bpy.context.view_layer.update()
        for o in bpy.data.objects:
            if o.type=='LIGHT': o.matrix_world=g@o.matrix_world
        fotografar(T,640,460,am=12,az=-150,escala=320/59,alvo_=(-.13,-.45,6.84))
        im=np.asarray(Image.open(T).convert('RGBA').resize((480,345),Image.LANCZOS)).copy()
        im=corta(im,t)
        Image.fromarray(im).save(a,quality=90,method=6);print('OK',i,t['arq'],round(t1-t0),round(time.time()-t0),flush=True)
    except Exception: traceback.print_exc();print('ERRO',i,flush=True)
