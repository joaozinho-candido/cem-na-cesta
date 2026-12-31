# leva as cabeças da pasta gerada para o jogo; nas claras, aproxima a cor do rosto da cor do corpo
# uso: cor.py saida ../../bonecos
import sys,os,json,shutil;import numpy as np;from PIL import Image;from multiprocessing import Pool
S,D=sys.argv[1:3];TOM={x['arq']:int(x['v'][0]) for x in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lista.json')))}
def leva(f):
    k=TOM.get(f[:-5].removesuffix('-lado').removesuffix('-feliz'),0)
    if k not in(1,2): return shutil.copy(f'{S}/{f}',f'{D}/{f}')
    g=np.array([1.035,1.015,.90]) if k==1 else np.array([1.02,1.01,.96])
    a=np.asarray(Image.open(f'{S}/{f}').convert('RGBA')).astype(float).copy();a[...,:3]=np.clip(a[...,:3]*g,0,255);Image.fromarray(a.astype('uint8')).save(f'{D}/{f}',quality=90,method=4)
if __name__=='__main__':
    with Pool(4) as p: p.map(leva,[f for f in os.listdir(S) if f.endswith('.webp')])
