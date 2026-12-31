import numpy as np, os, functools
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'repo/makehuman/data/')
V=[];UV=[];G={};g=None
for l in open(R+'3dobjs/base.obj'):
    p=l.split()
    if not p: continue
    if p[0]=='v': V.append([float(x) for x in p[1:4]])
    elif p[0]=='vt': UV.append([float(x) for x in p[1:3]])
    elif p[0]=='g': g=p[1]
    elif p[0]=='f': G.setdefault(g,[]).append([tuple(int(y)-1 for y in x.split('/')[:2]) for x in p[1:]])
V=np.array(V);UV=np.array(UV)
@functools.lru_cache(None)
def alvo(n):
    d=np.zeros_like(V)
    for l in open(R+'targets/'+n+'.target'):
        if l[0]=='#' or not l.strip(): continue
        i,x,y,z=l.split();d[int(i)]=[float(x),float(y),float(z)]
    return d
