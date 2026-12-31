afr={'african':1};bra={'caucasian':1};mis={'african':.4,'caucasian':.6}
GENTE={
# LeBron: rosto forte e quadrado, testa alta, nariz largo, barba cheia comprida, ar confiante
'lebron':dict(tom=5,pele='#70432a',raca=afr,idade=.12,musc=1,expr='confiante',forca=1.5,corte='crespo',comp=.042,deg=2,linha=dict(linha=7.99,ent=.07),barba='cheia',compBarba=1.7,bigode=.75,faixa='#f2f2ee',sob=.85,olhos=.75,
  molde=dict(queixo=1.07,mandibula=1.09,bochecha=1.03,testa=1.02,longo=1.07,nariz=(1.16,1.06,.0),boca=(1.10,1.15)),
  forma={'head/head-rectangular':.5,'nose/nose-flaring-incr':.45,'cheek/cheek-bones-incr':.5,'mouth/mouth-lowerlip-volume-incr':.3}),
# Curry: rosto fino e jovem, olhos claros, pele clara, barba curta bem feita, meio sorriso
'curry':dict(tom=3,pele='#c08a62',raca=mis,musc=.2,expr='confiante',forca=1.1,corte='crespo',comp=.10,deg=2,cor='castanho',corSob='preto',corBarba='castanho',barba='curta',compBarba=.9,bigode=.5,iris='#7c7040',olhos=.55,sob=.8,linha=dict(linha=7.95,ent=.02),
  molde=dict(queixo=.93,mandibula=.93,bochecha=.96,olhos=.98,longo=1.03,nariz=(.95,.95,-.01),boca=(1.04,1.0)),
  forma={'head/head-oval':.4,'chin/chin-triangle':.3,'chin/chin-prominent-incr':.2,'head/head-age-decr':.3,'cheek/cheek-bones-incr':.35,'ears/ear-wing-incr':.35}),
# Jokić: rosto largo e comprido, corado, nariz grande, olhos pequenos, boca fina, papada, orelhas de abano
'jokic':dict(tom=1,pele='#dba78a',corado=2.4,raca=bra,musc=.1,expr='serio',corte='curto',comp=.085,deg=2,cor='castanho',barba='-',iris='#5d6b66',crespo=False,sob=.9,olhos=-.55,linha=dict(linha=7.96,ent=.05),
  molde=dict(queixo=1.07,mandibula=1.07,bochecha=1.04,olhos=1.0,testa=.99,topo=.97,longo=1.12,alto=.98,nariz=(1.22,1.55,.07),boca=(.92,.85)),
  forma={'head/head-fat-incr':.35,'neck/neck-double-incr':.4,'nose/nose-hump-incr':.6,'nose/nose-point-width-incr':.6,'mouth/mouth-upperlip-volume-decr':.9,'mouth/mouth-lowerlip-volume-decr':.5,'ears/ear-wing-incr':1.1,'ears/ear-scale-incr':.7,'eyes/eye-bag-incr':.5}),
# Embiid: rosto redondo e pesado, lábios grossos, nariz bem largo, black alto, cara fechada
'embiid':dict(tom=6,pele='#4a2c1e',raca=afr,musc=.6,expr='bravo',forca=.8,corte='black',comp=.40,deg=1,barba='cheia',compBarba=1.2,sob=1.4,olhos=.2,corLabio='#7a4640',linha=dict(linha=7.86,ent=0),
  molde=dict(queixo=1.10,mandibula=1.13,bochecha=1.12,olhos=1.06,testa=1.02,longo=.94,alto=.95,nariz=(1.45,1.1,.0),boca=(1.22,1.7)),
  forma={'head/head-round':.8,'head/head-fat-incr':.4,'nose/nose-flaring-incr':.9,'mouth/mouth-lowerlip-volume-incr':1.1,'mouth/mouth-upperlip-volume-incr':1.0,'cheek/cheek-volume-incr':.6}),
# Jordan: careca lisa, rosto comprido, maçãs altas, sorrisão largo, brinco de argola, rugas do sorriso
'jordan':dict(tom=5,pele='#5e3522',raca=afr,idade=.4,musc=.2,expr='sorri',forca=1.25,corte='careca',barba='-',sob=.55,olhos=.1,brinco=1,
  molde=dict(queixo=.90,mandibula=.95,bochecha=1.05,olhos=1.0,testa=1.01,topo=1.02,longo=1.07,alto=1.0,nariz=(1.25,1.1,.02),boca=(1.22,1.05)),
  forma={'head/head-oval':.7,'cheek/cheek-bones-incr':1.0,'nose/nose-flaring-incr':.5,'mouth/mouth-laugh-lines-in':1.0,'chin/chin-prominent-incr':.5,'ears/ear-scale-incr':.3,'eyes/eye-bag-incr':.4}),
# Hortência: pele dourada, sorriso aberto, maçãs do rosto, cabelo loiro repartido
'hortencia':dict(tom=1,pele='#d99a72',raca=bra,fem=1,idade=.2,musc=.1,expr='sorri',forca=1.1,corte='longo',comp=1.95,cor='loiro',corSob='mel',crespo=False,iris='#5a3a20',olhos=.6,sob=.55,barba='-',corLabio='#c25a58',linha=dict(linha=7.99,ent=0),risca=.16,
  molde=dict(queixo=.88,mandibula=.92,bochecha=1.07,longo=.96,nariz=(1.0,.95,-.01),boca=(1.15,1.0)),
  forma={'head/head-diamond':.4,'cheek/cheek-bones-incr':.8,'mouth/mouth-laugh-lines-in':.4}),
}
