# gera frente, lado e sorrindo: lote.py pasta parte total [ids...]
import sys,os,time,traceback;from cabeca import *;from todos import tudo,L,BRANCO
from PIL import Image
S=sys.argv[1];p,n=int(sys.argv[2]),int(sys.argv[3]);ids=[int(x) for x in sys.argv[4:]] or list(range(-1,len(L)));T=f'{S}/_t{p}.png';os.makedirs(S,exist_ok=True)
def foto(arq,az,luzes=True):
    if luzes: fotografar(T,640,460,am=12,az=az,escala=320/59,alvo_=(-.13,-.45,6.84))
    else:
        camera(640,460,(-.13,-.45,6.84),16,320/59,az,3);bpy.context.scene.render.filepath=T;bpy.ops.render.render(write_still=True)
    Image.open(T).convert('RGBA').resize((480,345),Image.LANCZOS).save(arq,quality=90,method=6)
for i in ids[p::n]:
    t0=time.time();t=dict(BRANCO) if i<0 else tudo(i);t['soCabeca']=1;a=f"{S}/{t['arq']}"
    try:
        if not os.path.exists(a+'-lado.webp'):
            rosto(t);foto(a+'.webp',-18);foto(a+'-lado.webp',-50,False)
        if t['expr']!='sorri' and not os.path.exists(a+'-feliz.webp'):
            t.update(expr='sorri',forca=.85);rosto(t);foto(a+'-feliz.webp',-18)
        print('OK',i,t['arq'],round(time.time()-t0),flush=True)
    except Exception: traceback.print_exc();print('ERRO',i,flush=True)
