# Hortência e Magic Paula: tira o cabelo de trás que aparecia embaixo do queixo, para o pescoço do corpo ficar à mostra
# uso: queixo.py ../../bonecos   (uma vez, depois de cor.py)
import sys,numpy as np;from PIL import Image,ImageFilter
D=sys.argv[1]
for k,cx,cy in (('hortencia',272,237),('magic-paula',272,244)):
    i=Image.open(f'{D}/{k}.webp').convert('RGBA');a=np.asarray(i).copy();h,w=a.shape[:2];Y,X=np.mgrid[:h,:w]
    d=(X-cx)/46;some=(abs(d)<1)&(Y>cy+1-26*np.clip(abs(d),0,1)**2.4)&(X<313)
    pele=a[...,:3].astype(int);some&=~((pele[...,0]>140)&(pele[...,2]>88)) # nunca apaga pele
    m=np.asarray(Image.fromarray((some*255).astype('uint8')).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(1.1)))/255
    a[...,3]=(a[...,3]*(1-m)).astype('uint8');Image.fromarray(a).save(f'{D}/{k}.webp',quality=90,method=4)
