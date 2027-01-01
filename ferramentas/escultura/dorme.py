import sys;sys.modules['cabeca']=__import__('cabeca_d')
from cabeca_d import *;from todos import tudo,L;import time
from PIL import Image
i=[x['n'] for x in L].index('Stephen Curry');t=tudo(i);t['soCabeca']=1;t.update(expr='dorme',forca=1);rosto(t);fotografar('bra/_d.png',640,460,am=12,az=-18,escala=320/59,alvo_=(-.13,-.45,6.84))
Image.open('bra/_d.png').convert('RGBA').resize((480,345),Image.LANCZOS).save('novo/stephen-curry-dorme.webp',quality=90,method=6)
