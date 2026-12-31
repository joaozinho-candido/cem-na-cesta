# aproxima a cor do rosto claro da cor do corpo; lê da pasta gerada e grava no jogo
import sys,os,json;import numpy as np;from PIL import Image
S,D=sys.argv[1:3]
for x in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lista.json'))):
    k=int(x['v'][0])
    if k>2: continue
    g=np.array([1.035,1.015,.90]) if k==1 else np.array([1.02,1.01,.96])
    for s in('','-lado','-feliz'):
        f=f"{x['arq']}{s}.webp"
        if os.path.exists(f'{S}/{f}'):
            a=np.asarray(Image.open(f'{S}/{f}').convert('RGBA')).astype(float).copy();a[...,:3]=np.clip(a[...,:3]*g,0,255);Image.fromarray(a.astype('uint8')).save(f'{D}/{f}',quality=92,method=6)
