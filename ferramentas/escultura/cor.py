# leva as cabeças da pasta gerada para o jogo e aproxima a cor de cada rosto da cor do corpo dele
# uso: cor.py saida ../../bonecos [pasta das peças do corpo] [só estas pessoas]
import sys,os,json;import numpy as np;from PIL import Image;from multiprocessing import Pool
S,D=sys.argv[1:3];C=sys.argv[3] if len(sys.argv)>3 else D
TOM={x['arq']:(int(x['v'][0]),x['fem']) for x in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lista.json')))}
SOLTO={'hortencia','magic-paula'} # o cabelo cobre o lado do rosto: mede mais perto do nariz
def meio(a):
    a=a.reshape(-1,4);a=a[a[:,3]>250][:,:3].astype(float);return np.median(a,0)
def abre(p): return np.asarray(Image.open(p).convert('RGBA'))
def leva(k):
    t,fem=TOM.get(k,(0,False));fs=[f for f in (k+'.webp',k+'-lado.webp',k+'-feliz.webp',k+'-costas.webp') if os.path.exists(f'{S}/{f}')];g=np.ones(3)
    if t:
        c=meio(abre(f"{C}/pecas-{t}{'f' if fem and os.path.exists(f'{C}/pecas-{t}f.webp') else ''}.webp")[90:170,585:630]);r=meio(abre(f'{S}/{k}-lado.webp')[slice(145,172) if k in SOLTO else slice(140,180),slice(288,318) if k in SOLTO else slice(240,285)])
        lc,lr=c.mean(),r.mean();g=((c/lc)/(r/lr))**.8*np.clip(lc*.92/lr,.94,1.10)**.6;g=np.clip(g,.86,1.16)
    for f in fs:
        a=abre(f'{S}/{f}').astype(float).copy();a[...,:3]=np.clip(a[...,:3]*g,0,255);Image.fromarray(a.astype('uint8')).save(f'{D}/{f}',quality=90,method=4)
if __name__=='__main__':
    ks=sys.argv[4:] or sorted({f[:-5].removesuffix('-lado').removesuffix('-feliz').removesuffix('-costas') for f in os.listdir(S) if f.endswith('.webp')})
    with Pool(4) as p: p.map(leva,ks)
