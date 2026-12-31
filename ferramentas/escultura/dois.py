import sys,time;from cabeca import *;from gente import GENTE
A='/tmp/claude-0/s/570927941144/scratchpad/mh/'
modo=sys.argv[1]
for k in sys.argv[2:]:
    if modo=='grande': rosto(GENTE[k]);fotografar(f'{A}R-{k}.png',560,658,am=22)
    else:
        rosto({**GENTE[k],'soCabeca':1});fotografar(f'{A}J-{k}.png',640,460,am=16,escala=320/59,alvo_=(-.13,-.45,6.84))
    print('OK',modo,k,flush=True)
