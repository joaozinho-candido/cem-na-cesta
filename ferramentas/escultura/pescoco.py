# Suaviza a ponta do pescoço que sobra embaixo da cabeça, para ela encaixar no corpo.
# uso: pescoco.py ../../bonecos   (uma vez só, depois do cor.py)
import sys,os,json;import numpy as np;from PIL import Image;from multiprocessing import Pool
D=sys.argv[1];L=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lista.json')))
SOLTO={x['arq'] for x in L if x['fem'] or any(c in ' '.join(map(str,x['v'])) for c in ('dreads','longo','blackao','barbao'))}
yy,xx=np.mgrid[0:345,0:480].astype(float)
def faixa(a,b,ate):
    n=np.hypot(b[0]-a[0],b[1]-a[1]);s=((b[0]-a[0])*(yy-a[1])-(b[1]-a[1])*(xx-a[0]))/n # >0 abaixo da linha
    q=np.clip((-s-1)/3,0,1);q=q*q*(3-2*q);k=np.clip((ate-xx)/22,0,1);return 1-(1-q)*k
M={'lado':faixa((180,213),(236,249),262),'frente':faixa((196,225),(240,252),256)}
def um(f):
    base=f[:-5];v='lado' if base.endswith('-lado') else 'frente'
    if base.removesuffix('-lado').removesuffix('-feliz') in SOLTO: return
    a=np.asarray(Image.open(f'{D}/{f}').convert('RGBA')).copy();a[...,3]=(a[...,3]*M[v]).astype('uint8');Image.fromarray(a).save(f'{D}/{f}',quality=90,method=4)
if __name__=='__main__':
    fs=[f for f in os.listdir(D) if f.endswith('.webp') and not f.startswith(('corpo-','pecas-','costas-')) and not f.endswith('-costas.webp')]
    with Pool(4) as p: p.map(um,fs)
    print(len(fs),'cabeças,',len(SOLTO),'de cabelo solto sem mexer')
