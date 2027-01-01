# arredonda a nuca das cabeças vistas de costas: nuca.py origem destino (uma vez só)
import sys,os;O,D=sys.argv[1:3];sys.argv=['x',O]
import numpy as np;from PIL import Image;from pescoco import SOLTO
yy,xx=np.mgrid[0:345,0:480].astype(float);q=np.clip((yy-176)/36,0,1);M=np.clip((xx-(166+46*q**2.2))/5+.5,0,1);n=0
for f in os.listdir(O):
    if not f.endswith('-costas.webp') or f[:-12] in SOLTO: continue
    a=np.asarray(Image.open(f'{O}/{f}').convert('RGBA')).copy();a[...,3]=(a[...,3]*M).astype('uint8');Image.fromarray(a).save(f'{D}/{f}',quality=88,method=4);n+=1
print(n)
