'use strict';
// Aparência dos bonequinhos. As imagens ficam na pasta bonecos/ e são feitas por
// ferramentas/bonecos/gerar.js. Mudou alguém aqui? É preciso gerar de novo.
// Cada linha: Nome | pele (1 clara a 6 escura) | cabelo | cor do cabelo | barba | faixa
// Cabelos: careca, raspado, curto, black, blackao, cachos, twists, dreads, trancas, topete, lado, franja,
// tras, espetado, ondas, longo, coque. Depois do corte podem vir detalhes, separados por espaço:
// d0 a d3 (degradê nas laterais), e1 e2 testa (entradas), bico, alto, cheio, baixo, ondas, crespo,
// esq (para o outro lado), fina, solta, presa (tranças). O que faltar é sorteado pelo nome.
// Cores: preto, castanho, mel, loiro, ruivo, grisalho, platinado.
// Barbas: rala, curta, cavanhaque, cheia, barbao, bigode ou -. Barba de outra cor: cheia/preto
// Lendas aparecem como eram na época de quadra. Quem não está aqui vira um boneco sem pintura.
const LISTA = `
Stephen Curry | 3 | curto d1 cheio | castanho | cheia
Kevin Durant | 5 | curto d0 baixo | preto | cavanhaque
James Harden | 5 | curto alto cheio d1 | preto | barbao | #1d130d
Kyrie Irving | 4 | curto cheio d1 | preto | cheia
Damian Lillard | 4 | curto d2 | preto | cavanhaque
Norman Powell | 4 | curto d2 cheio | preto | cavanhaque
Jalen Brunson | 4 | curto d1 | preto | curta
Devin Booker | 3 | curto d2 cheio | preto | rala | #ffffff
Jaylen Brown | 5 | black alto d2 baixo | preto | cheia
Luka Dončić | 1 | lado d1 | castanho | rala
Jamal Murray | 3 | curto d2 cheio | preto | cavanhaque
De'Aaron Fox | 5 | twists | preto | cavanhaque
LaMelo Ball | 3 | cachos cheio d0 | castanho | rala
Trae Young | 3 | cachos baixo e2 | castanho | cavanhaque
Donovan Mitchell | 5 | twists | preto | cavanhaque
Derrick White | 3 | careca | preto | cheia
Shai Gilgeous-Alexander | 5 | trancas fina presa | preto | rala | #1d130d
Immanuel Quickley | 5 | dreads | preto | rala | #1d130d
Jalen Green | 4 | trancas fina presa | preto | cavanhaque
Ja Morant | 5 | dreads | preto | cavanhaque
Tyler Herro | 1 | topete d2 | castanho | -
Tyrese Maxey | 5 | twists d2 baixo | preto | rala
Tyrese Haliburton | 4 | black alto d2 baixo | preto | rala
Cade Cunningham | 4 | black | preto | cheia
Desmond Bane | 4 | curto d1 baixo | preto | cavanhaque
Jalen Suggs | 4 | curto d3 | preto | cavanhaque
Scotty Pippen Jr. | 3 | black | preto | rala
Davion Mitchell | 5 | twists | preto | cavanhaque
Austin Reaves | 1 | tras ondas cheio | castanho | -
Max Christie | 3 | black | preto | rala
Keyonte George | 4 | twists d2 | preto | rala
Cason Wallace | 5 | dreads | preto | rala
Cooper Flagg | 1 | franja ondas d1 | loiro | -
Dylan Harper | 5 | black | preto | cavanhaque
Stephon Castle | 4 | dreads | preto | rala
VJ Edgecombe | 5 | twists | preto | -
LeBron James | 5 | curto e2 d0 baixo | preto | cheia | #ffffff
Tobias Harris | 5 | curto d1 | preto | cavanhaque | #b3203a
Anthony Davis | 5 | curto d2 cheio | preto | cheia | #ffffff
Kawhi Leonard | 4 | trancas presa | preto | cavanhaque
Karl-Anthony Towns | 4 | black | preto | cheia
Julius Randle | 5 | dreads | preto | cheia
Giannis Antetokounmpo | 5 | curto d2 cheio | preto | rala
Aaron Gordon | 3 | curto d3 cheio | castanho | rala | #1d130d
Joel Embiid | 6 | black d1 baixo | preto | cheia
Nikola Jokić | 1 | curto d0 cheio | castanho | rala
Brandon Ingram | 5 | twists | preto | cheia | #ffffff
Lauri Markkanen | 1 | lado d1 | loiro | -
Bam Adebayo | 6 | twists baixo d2 | preto | rala
Jayson Tatum | 4 | curto d2 bico | preto | cheia
Pascal Siakam | 6 | twists | preto | rala | #ffffff
Miles Bridges | 4 | twists baixo d1 | preto | rala
OG Anunoby | 6 | black | preto | rala
Jaren Jackson Jr. | 5 | twists d1 | preto | cavanhaque
Michael Porter Jr. | 3 | curto d2 | preto | rala
Zion Williamson | 6 | curto d1 cheio | preto | rala
Kyle Kuzma | 3 | curto d1 | preto | rala
RJ Barrett | 5 | twists d3 | preto | -
Cameron Johnson | 3 | cachos d2 | castanho | cavanhaque
Naz Reid | 5 | trancas | preto | cheia
Deni Avdija | 2 | ondas | castanho | cheia | #ffffff
Jaden McDaniels | 5 | black | preto | rala
Evan Mobley | 4 | curto | preto | cavanhaque
Franz Wagner | 1 | franja d1 | loiro | -
Max Strus | 2 | curto d2 cheio | castanho | cheia | #ffffff
Alperen Şengün | 2 | lado d2 cheio | preto | cheia
Scottie Barnes | 5 | twists | preto | rala
Victor Wembanyama | 3 | black alto d1 baixo | castanho | cavanhaque
Chet Holmgren | 1 | franja ondas d2 | preto | -
Paolo Banchero | 3 | curto d2 cheio | preto | rala
Jabari Smith Jr. | 4 | curto | preto | -
Jalen Duren | 5 | curto | preto | rala
AJ Dybantsa | 5 | twists | preto | rala
Leandrinho Barbosa | 5 | curto | preto | rala
Brook Lopez | 2 | curto | castanho | rala
Alex Garcia | 3 | raspado | castanho | -
Rudy Gobert | 4 | curto | preto | cheia
Domantas Sabonis | 1 | tras d1 | ruivo | cheia
Georginho de Paula | 4 | curto | preto | rala
Ivica Zubac | 1 | curto d1 cheio | preto | cheia
Isaiah Hartenstein | 2 | tras cheio | castanho | cheia
Jarrett Allen | 4 | blackao | preto | cavanhaque | #ffffff
Luciano Parodi | 2 | topete d2 baixo | castanho | cheia
David Jackson | 6 | curto | preto | cheia
Yago Mateus | 3 | curto d3 | preto | -
Walker Kessler | 1 | franja d1 | castanho | -
Zach Edey | 2 | lado d0 | preto | -
Donovan Clingan | 1 | ondas baixo | castanho | cheia
Alex Sarr | 5 | trancas | preto | cavanhaque
Helinho Garcia | 2 | lado d0 | preto | -
Anderson Varejão | 3 | blackao cheio | castanho | cavanhaque
JP Batista | 4 | curto | preto | rala
Marquinhos Vieira | 3 | careca | preto | cheia
Marcus Toledo | 4 | dreads | preto | cavanhaque
Rafael Hettsheimeir | 3 | curto | preto | -
Guilherme Giovannoni | 2 | curto d1 cheio | preto | cheia
Olivinha | 2 | curto d2 baixo | preto | cheia
Léo Meindl | 1 | ondas baixo | preto | rala | #1d130d
Michael Jordan | 5 | careca | preto | bigode
Magic Johnson | 5 | curto cheio d0 | preto | bigode
Larry Bird | 1 | ondas cheio | loiro | bigode
Manu Ginóbili | 2 | tras ondas | castanho | rala
Kobe Bryant | 5 | black baixo d0 | preto | cavanhaque
Oscar Robertson | 5 | curto d0 baixo | preto | -
John Stockton | 1 | lado d0 baixo | castanho | -
Allen Iverson | 5 | trancas | preto | cavanhaque | #1d130d
Scottie Pippen | 5 | curto | preto | bigode
Jerry West | 1 | lado d0 | castanho | -
Steve Nash | 1 | ondas | castanho | -
Bob Cousy | 1 | tras baixo | preto | -
Tony Parker | 3 | curto d2 baixo | castanho | rala
Clyde Drexler | 5 | curto cheio d0 | preto | bigode
Julius Erving | 5 | blackao cheio | preto | cavanhaque
Elgin Baylor | 5 | curto | preto | -
Reggie Miller | 4 | raspado | preto | -
Jason Kidd | 3 | raspado | castanho | cavanhaque
Vince Carter | 5 | raspado | preto | cavanhaque | #1d130d
Isiah Thomas | 5 | curto | preto | bigode
Tim Hardaway | 5 | curto | preto | cavanhaque
Chauncey Billups | 5 | careca | preto | rala
Dražen Petrović | 1 | ondas cheio | castanho | -
Gary Payton | 5 | careca | preto | rala
Diana Taurasi | 2 | coque baixo | castanho | -
George Gervin | 5 | black cheio d0 | preto | bigode
Dwyane Wade | 5 | raspado | preto | cavanhaque
Ray Allen | 5 | careca | preto | -
Walt Frazier | 5 | black cheio d0 | preto | cheia
Hortência | 1 | coque | loiro | -
Chris Paul | 5 | curto | preto | cavanhaque
Wlamir Marques | 1 | tras d0 | castanho | -
Russell Westbrook | 5 | curto | preto | cavanhaque
Magic Paula | 2 | longo | castanho | -
Oscar Schmidt | 1 | lado cheio d0 | castanho | -
Kareem Abdul-Jabbar | 5 | black cheio d0 | preto | cavanhaque | oculos
Shaquille O'Neal | 5 | careca | preto | cavanhaque
Pau Gasol | 1 | ondas | castanho | cheia
Charles Barkley | 5 | careca | preto | rala
David Robinson | 5 | curto alto cheio d2 | preto | bigode
Tim Duncan | 5 | curto | preto | cavanhaque
Lisa Leslie | 5 | coque baixo | preto | -
Patrick Ewing | 6 | curto alto cheio d0 | preto | rala
Yao Ming | 2 | espetado d1 baixo | preto | -
Dikembe Mutombo | 6 | curto | preto | -
Wilt Chamberlain | 5 | curto cheio d0 | preto | bigode | #ffd257
Hakeem Olajuwon | 6 | curto d1 bico | preto | rala
Rick Barry | 1 | lado cheio d0 | loiro | -
Bill Walton | 1 | longo | ruivo | barbao | #c8102e
Dennis Rodman | 5 | raspado | loiro | cavanhaque
Dirk Nowitzki | 1 | ondas cheio | loiro | rala
Nenê | 5 | dreads | preto | cavanhaque
Bill Russell | 6 | curto d0 baixo | preto | cavanhaque
Karl Malone | 5 | curto | preto | bigode
Kevin Garnett | 6 | careca | preto | rala
Chris Webber | 5 | raspado | preto | cavanhaque
Chris Bosh | 5 | curto | preto | cavanhaque
Dominique Wilkins | 5 | black | preto | bigode
Arvydas Sabonis | 1 | ondas | castanho | bigode
Carmelo Anthony | 4 | trancas | preto | cavanhaque | #f58220
Paul Pierce | 5 | curto | preto | cavanhaque | #0b8a4a
John Havlicek | 1 | lado d0 | castanho | -
Kevin McHale | 1 | lado ondas d0 | preto | -
Moses Malone | 5 | curto | preto | cavanhaque
Bob Pettit | 1 | tras baixo e1 | castanho | -
Elvin Hayes | 5 | curto | preto | cavanhaque
Janeth Arcain | 4 | coque | preto | - | #ffffff
Amaury Pasos | 2 | tras d0 | preto | -
Nícolas Laprovíttola | 2 | curto d1 cheio | preto | cavanhaque
Anthony Edwards | 5 | twists | preto | cavanhaque
Jalen Johnson | 4 | curto d2 cheio | preto | rala
Jalen Williams | 5 | trancas | preto | cavanhaque
Brandon Miller | 5 | twists | preto | cavanhaque
Kon Knueppel | 1 | topete d2 baixo | loiro | -
Brandin Podziemski | 1 | franja ondas d0 | castanho | -
Trey Murphy III | 5 | twists | preto | rala
Shamell | 5 | careca | preto | cavanhaque
Larry Taylor | 4 | careca | preto | cheia
Fúlvio de Assis | 2 | raspado | castanho | rala | #ffffff
Dontrell Brite | 6 | curto d1 | preto | cheia | #ffffff
Franco Balbi | 2 | topete d1 baixo | preto | cheia
Valtinho | 3 | curto d1 baixo | preto | -
Ricardo Fischer | 2 | ondas cheio | preto | cheia
Nezinho | 5 | curto d0 baixo e2 testa | preto | curta
Elinho | 2 | franja d1 baixo | preto | curta
Davi Rossetto | 2 | espetado d2 baixo | castanho | -
Alexey Borges | 3 | curto crespo cheio d0 | preto | cavanhaque
Henrique Coelho | 2 | curto d2 e2 | preto | bigode
Felipe Ruivo | 2 | curto d2 e1 baixo | castanho | curta
Cauê Verzola | 1 | curto d0 e2 testa baixo | mel | rala
Marcelinho Machado | 2 | lado d0 baixo | castanho | rala
Vítor Benite | 2 | curto d1 e1 cheio | preto | -
Elyjah Clark | 6 | twists baixo d1 testa | preto | cavanhaque
Anthony Harris | 5 | curto d2 baixo | preto | cavanhaque
Corderro Bennett | 4 | curto d2 baixo | preto | barbao
Duda Machado | 2 | curto d1 e2 cheio | castanho | curta
Jimmy Dreher | 4 | raspado e2 | preto | cavanhaque
Reynan Gabriel | 4 | trancas fina presa | preto | cavanhaque | #ffffff
Gemadinha | 2 | topete d1 esq | preto | rala
Didi Louzada | 4 | black cheio d0 | preto | rala
Robert Day | 1 | curto d1 cheio | castanho | cheia
Arthur Belchor | 4 | curto d0 cheio | preto | -
Gui Deodato | 5 | blackao | preto | cheia
Danilo Fuzaro | 2 | careca | preto | cheia
Betinho | 2 | curto d0 cheio | preto | cavanhaque
Daniel Von Haydin | 2 | topete d1 baixo | castanho | cavanhaque
Jordan Williams | 5 | curto d1 | preto | cheia | #ffffff
Cauê Borges | 2 | lado d1 | castanho | rala
Gui Abreu | 2 | topete d1 cheio | castanho | rala
Derick Machado | 5 | curto d3 | preto | curta
Yuri Neptune | 3 | trancas fina | preto | cavanhaque | #ffffff
Lucas Dias | 2 | cachos d1 cheio | preto | cavanhaque
Tyrone Curnell | 6 | curto d1 | preto | cheia | #ffffff
Rafael Mineiro | 2 | tras cheio d0 | castanho | curta
Lucas Siewert | 1 | lado d1 baixo | mel | cheia
David Nesbitt | 5 | dreads | preto | cavanhaque
Jeremy Hollowell | 4 | curto d1 e1 baixo | preto | cavanhaque
Douglas dos Santos | 3 | cachos d1 baixo | preto | -
Rafael Paulichi | 3 | curto d1 cheio | preto | bigode
Wesley Castro | 3 | cachos d3 | preto | cheia
Rafael Rachel | 3 | raspado e2 | preto | bigode
Léo Cravero | 1 | franja d2 | castanho | cavanhaque
Murilo Becker | 1 | curto d1 cheio | preto | curta
Jerome Meyinsse | 5 | curto d1 baixo | preto | rala
Lucas Mariano | 4 | careca | preto | curta
Caio Torres | 2 | cachos d2 e1 baixo | preto | cavanhaque
Andrezão | 1 | tras ondas cheio | preto | -
Lucas Cipolini | 2 | curto d1 cheio | preto | -
Paulo Scheuer | 1 | franja ondas d1 cheio | castanho | bigode
Dikembe André | 2 | curto d2 baixo e1 | preto | cheia
Luis Santos | 5 | twists d3 | preto | cheia
Maique | 4 | curto d2 crespo | platinado | cheia/preto
Matheus Bonfim | 2 | franja ondas d0 baixo | preto | cavanhaque
Victão | 5 | twists baixo d0 | preto | cheia
Ubiratan Maciel | 2 | tras baixo e2 | preto | -`;

const BONECOS = Object.fromEntries(LISTA.trim().split('\n').map((linha) => {
  const [nome, ...visual] = linha.split('|').map((p) => p.trim());
  return [nome, visual];
}));

const MULHERES = ['Hortência', 'Magic Paula', 'Janeth Arcain', 'Diana Taurasi', 'Lisa Leslie']; // corpo feminino

// Nome do arquivo da cabeça em bonecos/.
const arquivoDe = (nome) => (BONECOS[nome]
  ? nome.normalize('NFD').replace(/[^\w\s-]/g, '').trim().toLowerCase().replace(/\s+/g, '-') : 'sem-pintura');

module.exports = { BONECOS, MULHERES, arquivoDe };
