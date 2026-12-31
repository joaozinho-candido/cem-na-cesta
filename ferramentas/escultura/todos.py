import json,os
AQUI=os.path.dirname(os.path.abspath(__file__));L=json.load(open(AQUI+'/lista.json'));M={}
for l in open(AQUI+'/marcas.txt'):
    i,*c=l.split();M[int(i)]={x[0]:(x[1:] if x[0] in 'KX' else int(x[1:] or 1)) for x in c}
FORMA={'q':'square','r':'round','o':'oval','t':'invertedtriangular','d':'diamond','g':'rectangular'};AS={'Yao Ming':1}
def pessoa(i):
    x=L[i];m=M[i];v=(x['v']+['','','','','',''])[:6];tom=int(str(v[0])[0]);corte,*det=v[1].split();cor=v[2];barba,_,cb=(v[3] or '-').partition('/');g=lambda k,d=0:m.get(k,d);fem=x['fem']
    raca={'asian':1} if x['n'] in AS else {'african':1} if tom>=5 else {'african':.75,'caucasian':.25} if tom==4 else {'african':.42,'caucasian':.58} if tom==3 else {'caucasian':1}
    # natural: cada marca mexe pouco, só o bastante para diferenciar
    mo=dict(longo=1+.026*g('F'),queixo=1+.035*g('Q'),mandibula=1+.033*g('M'),bochecha=1+.024*g('B'),testa=1+.022*g('T'),nariz=(1+.045*(g('N')-1 if tom>=4 else g('N')),1+.085*g('P'),.012*max(0,g('P'))),boca=(1+.035*g('W'),1+.10*(g('L')-1 if tom>=4 else g('L'))))
    f={'head/head-'+FORMA[g('K','o')]:.45}
    def par(up,dn,k,q):
        if k: f[up if k>0 else dn]=f.get(up if k>0 else dn,0)+abs(k)*q
    par('head/head-fat-incr','head/head-fat-decr',g('G'),.22);par('mouth/mouth-lowerlip-volume-incr','mouth/mouth-lowerlip-volume-decr',g('L')-(tom>=4),.28);par('mouth/mouth-upperlip-volume-incr','mouth/mouth-upperlip-volume-decr',g('L')-(tom>=4),.25)
    if g('G')>1: f['neck/neck-double-incr']=.2*g('G')
    if g('H'): f['ears/ear-wing-incr']=.28*g('H');f['ears/ear-scale-incr']=.12*g('H')
    if g('I'): f['eyes/eye-bag-incr']=.10*g('I');f['mouth/mouth-laugh-lines-in']=.2*g('I')
    if g('A'): f['head/head-age-decr']=.12*g('A')
    if g('P')>=2: f['nose/nose-hump-incr']=.18*g('P')
    p=g('P')  # nariz natural: menor que o da cabeça de base
    f['nose/nose-scale-depth-decr']=max(.10,.55-.12*p);f['nose/nose-scale-vert-decr']=max(.05,.50-.12*p);f['nose/nose-point-up']=max(0,.45-.12*p);f['nose/nose-septumangle-decr']=.25
    if tom>=5: f['nose/nose-volume-decr']=.18
    import random;R=random.Random(i*77+5)  # pequenas diferenças que ninguém nota sozinhas
    for a,b in (('nose/nose-point-up','nose/nose-point-down'),('nose/nose-point-width-incr','nose/nose-point-width-decr'),('chin/chin-prominent-incr','chin/chin-prominent-decr'),('chin/chin-width-incr','chin/chin-width-decr'),('mouth/mouth-cupidsbow-incr','mouth/mouth-cupidsbow-decr'),('eyes/eye-corner2-up','eyes/eye-corner2-down'),('eyes/eye-trans-out','eyes/eye-trans-in'),('nose/nose-nostrils-width-incr','nose/nose-nostrils-width-decr'),('eyes/eye-height2-incr','eyes/eye-height2-decr'),('mouth/mouth-scale-horiz-incr','mouth/mouth-scale-horiz-decr'),('mouth/mouth-trans-up','mouth/mouth-trans-down'),('forehead/forehead-nubian-incr','forehead/forehead-nubian-decr'),('nose/nose-width2-incr','nose/nose-width2-decr'),('eyes/eye-scale-incr','eyes/eye-scale-decr'),('chin/chin-height-incr','chin/chin-height-decr'),('cheek/cheek-volume-incr','cheek/cheek-volume-decr')): par(a,b,R.uniform(-1,1),.42)
    e={'s':'serio','c':'confiante','b':'bravo','r':'sorri'}[g('X','c')];forca={'serio':.8,'confiante':1.2,'bravo':.55,'sorri':.85}[e]
    t=dict(nome=x['n'],arq=x['arq'],tom=tom,tomPele=tom+R.uniform(-.08,.08),raca=raca,fem=fem,idade=max(.02,min(.6,.07+.11*g('I'))),musc=.15 if fem else R.uniform(.3,.8),expr=e,forca=forca,sob=max(.45,.88+.16*g('S')-(.25 if fem else 0)),olhos=.4+.22*g('O'),corado=1+.55*g('C'),molde=mo,forma=f,cor=cor if cor in('preto','castanho','mel','loiro','ruivo','grisalho','platinado') else 'preto',barba=barba or '-',faixa=v[4] if v[4].startswith('#') else None,semente=i+3,crespo=tom>=3)
    if cb: t['corBarba']=cb;t['corSob']=cb
    if v[4]=='oculos': t['oculos']=1
    iris={'loiro':'#64747b','ruivo':'#6b7f6a','mel':'#75704a'};t['iris']=iris.get(cor) if tom<=2 and cor in iris else R.choice(['#5a4022','#4a3018','#6b6040']) if tom<=2 else R.choice(['#3a2414','#2e1b0f','#4a2f18']);
    if tom<=1 and cor=='castanho' and R.random()<.5: t['iris']='#5c696b'
    d=[int(z[1]) for z in det if z in('d0','d1','d2','d3')];t['deg']=d[0] if d else (0 if corte in('blackao','longo','coque','dreads','trancas') else 1)
    e_=[int(z[1]) for z in det if z in('e1','e2')];k=1.45 if 'cheio' in det else .72 if 'baixo' in det else 1;k*=1.6 if 'alto' in det else 1
    t['linha']=dict(linha=7.96+(.05*e_[0] if e_ else 0)+(.05 if 'testa' in det else 0)-(.015*g('A')),ent=.02+(.05*e_[0] if e_ else 0),bico=.07 if 'bico' in det else 0);t['esq']='esq' in det
    kc=dict(careca=('careca',0),raspado=('curto',.022),curto=('crespo',.060*k) if t['crespo'] else ('curto',.105*k),black=('black',.21*k),blackao=('black',.62*(1.12 if 'cheio' in det else 1)),cachos=('cachos',.28*k),twists=('twists',.22*k),dreads=('dreads',.95),trancas=('trancas',.75 if 'presa' in det else .95),lado=('liso',.17*k),topete=('liso',.20*k),franja=('liso',.24*k),tras=('liso',.23*k),espetado=('liso',.15*k),ondas=('liso',.27*k),longo=('longo',1.9 if fem else 1.05),coque=('coque',.8))
    t['corte'],t['comp']=kc[corte];t['estilo']=corte
    if corte=='careca': t['sombra']=1
    if corte=='curto' and 'ondas' in det: t['onda']=.02
    if corte=='ondas' or ('ondas' in det): t['onda']=.034
    if fem: t['linha']['linha']=7.98
    if t['barba']=='rala': t['bigode']=.85
    if t['barba']=='cavanhaque': t['bigode']=.72
    if t['barba']=='bigode': t['compBarba']=1
    if t['barba']=='barbao': t['compBarba']=1.0
    return t
# ajustes feitos olhando a foto, por cima das marcas
from gente import GENTE
HORT={k:v for k,v in GENTE['hortencia'].items() if k not in('tom','pele')}
HORT['forma']={**HORT['forma'],'cheek/cheek-bones-incr':.3};HORT['molde']={**HORT['molde'],'bochecha':1.02}
EXTRA={
'Hortência':HORT,'Yao Ming':dict(corado=1),'Magic Paula':dict(corLabio='#b5564f',comp=1.7,risca=-.10),
'Janeth Arcain':dict(corLabio='#8a3f3a'),'Lisa Leslie':dict(corLabio='#8d2f30'),'Diana Taurasi':dict(corLabio='#b8685e'),
'Joel Embiid':dict(corte='solto',comp=.40,compBarba=1.0),'Kyrie Irving':dict(corte='black',comp=.17),'LeBron James':dict(compBarba=1.5,bigode=.85),'James Harden':dict(comp=.12),
'Stephen Curry':dict(bigode=.75,compBarba=.6,iris='#7c7040'),'Michael Jordan':dict(brinco=1),'Bill Walton':dict(compBarba=.5),'Corderro Bennett':dict(compBarba=.38),
'Cade Cunningham':dict(corte='solto',comp=.36),'Dylan Harper':dict(corte='solto',comp=.40),'Anderson Varejão':dict(corte='solto',comp=.68,faixa='#1d130d'),'Jaden McDaniels':dict(corte='solto',comp=.36),'Max Christie':dict(corte='solto',comp=.33),'Scotty Pippen Jr.':dict(corte='solto',comp=.40),'Gui Deodato':dict(corte='solto',comp=.55),'Ja Morant':dict(corte='solto',comp=.50),'Cameron Johnson':dict(corte='solto',comp=.46),'OG Anunoby':dict(corte='solto',comp=.33),
}
def tudo(i):
    t=pessoa(i);t.update(EXTRA.get(t['nome'],{}));return t
BRANCO=dict(nome='',arq='sem-pintura',tom=0,tomPele=0,raca={'caucasian':.6,'african':.4},musc=.5,expr='serio',forca=.5,corte='careca',barba='-',sob=0,olhos=.4,iris='#a89c8c',corLabio='#c9b9a8',molde={},forma={'head/head-oval':.4},semente=1,liso=1)
