'use strict';
// Aparência dos bonequinhos. As imagens ficam na pasta bonecos/ e são feitas por
// ferramentas/bonecos/gerar.js. Mudou alguém aqui? É preciso gerar de novo.
// Cada linha: Nome | pele (1 clara a 6 escura) | cabelo | cor do cabelo | barba | faixa
// Cabelos: careca, raspado, curto, black, blackao, twists, dreads, trancas, topete, ondas, longo, coque
// Barbas: rala, cavanhaque, cheia, barbao, bigode ou -
// Lendas aparecem como eram na época de quadra. Quem não está aqui vira um boneco sem pintura.
const LISTA = `
Stephen Curry | 3 | curto | castanho | cheia
Kevin Durant | 5 | curto | preto | cavanhaque
James Harden | 5 | curto | preto | barbao | #1d130d
Kyrie Irving | 4 | black | preto | cheia
Damian Lillard | 4 | curto | preto | cavanhaque
Norman Powell | 4 | curto | preto | cavanhaque
Jalen Brunson | 4 | trancas | preto | cheia
Devin Booker | 3 | curto | preto | rala | #ffffff
Jaylen Brown | 5 | curto | preto | barbao
Luka Dončić | 1 | topete | castanho | rala
Jamal Murray | 3 | black | preto | cavanhaque
De'Aaron Fox | 5 | twists | preto | cavanhaque
LaMelo Ball | 3 | blackao | castanho | rala
Trae Young | 3 | ondas | castanho | cavanhaque
Donovan Mitchell | 5 | twists | preto | cavanhaque
Derrick White | 3 | careca | preto | cheia
Shai Gilgeous-Alexander | 5 | trancas | preto | rala | #1d130d
Immanuel Quickley | 5 | dreads | preto | rala | #1d130d
Jalen Green | 4 | trancas | preto | cavanhaque
Ja Morant | 5 | dreads | preto | cavanhaque
Tyler Herro | 1 | topete | castanho | -
Tyrese Maxey | 5 | trancas | preto | rala
Tyrese Haliburton | 4 | black | preto | rala
Cade Cunningham | 4 | black | preto | cheia
Desmond Bane | 4 | raspado | preto | cavanhaque
Jalen Suggs | 4 | raspado | preto | cavanhaque
Scotty Pippen Jr. | 3 | black | preto | rala
Davion Mitchell | 5 | twists | preto | cavanhaque
Austin Reaves | 1 | topete | castanho | -
Max Christie | 3 | black | preto | rala
Keyonte George | 4 | trancas | preto | rala
Cason Wallace | 5 | dreads | preto | rala
Cooper Flagg | 1 | topete | loiro | -
Dylan Harper | 5 | black | preto | cavanhaque
Stephon Castle | 4 | dreads | preto | rala
VJ Edgecombe | 5 | twists | preto | -
LeBron James | 5 | curto | preto | cheia | #ffffff
Tobias Harris | 5 | curto | preto | cavanhaque | #b3203a
Anthony Davis | 5 | curto | preto | cheia | #ffffff
Kawhi Leonard | 4 | trancas | preto | cavanhaque
Karl-Anthony Towns | 4 | black | preto | cheia
Julius Randle | 5 | dreads | preto | cheia
Giannis Antetokounmpo | 5 | curto | preto | rala
Aaron Gordon | 3 | curto | castanho | rala | #1d130d
Joel Embiid | 6 | black | preto | cheia
Nikola Jokić | 1 | curto | castanho | rala
Brandon Ingram | 5 | twists | preto | cheia | #ffffff
Lauri Markkanen | 1 | topete | loiro | -
Bam Adebayo | 6 | curto | preto | rala
Jayson Tatum | 4 | curto | preto | cheia
Pascal Siakam | 6 | twists | preto | rala | #ffffff
Miles Bridges | 4 | curto | preto | rala
OG Anunoby | 6 | black | preto | rala
Jaren Jackson Jr. | 5 | twists | preto | cavanhaque
Michael Porter Jr. | 3 | curto | preto | rala
Zion Williamson | 6 | curto | preto | rala
Kyle Kuzma | 3 | curto | preto | rala
RJ Barrett | 5 | curto | preto | -
Cameron Johnson | 3 | blackao | castanho | cavanhaque
Naz Reid | 5 | trancas | preto | cheia
Deni Avdija | 2 | ondas | castanho | cheia | #ffffff
Jaden McDaniels | 5 | black | preto | rala
Evan Mobley | 4 | curto | preto | cavanhaque
Franz Wagner | 1 | topete | loiro | -
Max Strus | 2 | curto | castanho | cheia | #ffffff
Alperen Şengün | 2 | topete | preto | cheia
Scottie Barnes | 5 | twists | preto | rala
Victor Wembanyama | 4 | black | castanho | cavanhaque
Chet Holmgren | 1 | topete | preto | -
Paolo Banchero | 3 | curto | preto | rala
Jabari Smith Jr. | 4 | curto | preto | -
Jalen Duren | 5 | curto | preto | rala
AJ Dybantsa | 5 | twists | preto | rala
Leandrinho Barbosa | 5 | curto | preto | rala
Brook Lopez | 2 | curto | castanho | rala
Alex Garcia | 3 | raspado | castanho | -
Rudy Gobert | 4 | curto | preto | cheia
Domantas Sabonis | 1 | topete | ruivo | cheia
Georginho de Paula | 4 | curto | preto | rala
Ivica Zubac | 1 | curto | preto | cheia
Isaiah Hartenstein | 2 | topete | castanho | cheia
Jarrett Allen | 4 | blackao | preto | cavanhaque | #ffffff
Luciano Parodi | 2 | topete | castanho | cheia
David Jackson | 6 | curto | preto | cheia
Yago Mateus | 3 | curto | preto | -
Walker Kessler | 1 | topete | castanho | -
Zach Edey | 2 | topete | preto | -
Donovan Clingan | 1 | ondas | castanho | cheia
Alex Sarr | 5 | trancas | preto | cavanhaque
Helinho Garcia | 2 | topete | preto | -
Anderson Varejão | 3 | blackao | castanho | cavanhaque
JP Batista | 4 | curto | preto | rala
Marquinhos Vieira | 3 | careca | preto | cheia
Marcus Toledo | 4 | dreads | preto | cavanhaque
Rafael Hettsheimeir | 3 | curto | preto | -
Guilherme Giovannoni | 2 | topete | preto | cheia
Olivinha | 2 | raspado | preto | cheia
Léo Meindl | 1 | ondas | preto | rala | #1d130d
Michael Jordan | 5 | careca | preto | bigode
Magic Johnson | 5 | curto | preto | bigode
Larry Bird | 1 | ondas | loiro | bigode
Manu Ginóbili | 2 | ondas | castanho | rala
Kobe Bryant | 5 | black | preto | cavanhaque
Oscar Robertson | 5 | curto | preto | -
John Stockton | 1 | curto | castanho | -
Allen Iverson | 5 | trancas | preto | cavanhaque | #1d130d
Scottie Pippen | 5 | curto | preto | bigode
Jerry West | 1 | topete | castanho | -
Steve Nash | 1 | ondas | castanho | -
Bob Cousy | 1 | topete | preto | -
Tony Parker | 3 | raspado | castanho | rala
Clyde Drexler | 5 | curto | preto | bigode
Julius Erving | 5 | blackao | preto | cavanhaque
Elgin Baylor | 5 | curto | preto | -
Reggie Miller | 4 | raspado | preto | -
Jason Kidd | 3 | raspado | castanho | cavanhaque
Vince Carter | 5 | raspado | preto | cavanhaque | #1d130d
Isiah Thomas | 5 | curto | preto | bigode
Tim Hardaway | 5 | curto | preto | cavanhaque
Chauncey Billups | 5 | careca | preto | rala
Dražen Petrović | 1 | ondas | castanho | -
Gary Payton | 5 | careca | preto | rala
Diana Taurasi | 2 | coque | castanho | -
George Gervin | 5 | black | preto | bigode
Dwyane Wade | 5 | raspado | preto | cavanhaque
Ray Allen | 5 | careca | preto | -
Walt Frazier | 5 | black | preto | cheia
Hortência | 1 | coque | loiro | -
Chris Paul | 5 | curto | preto | cavanhaque
Wlamir Marques | 1 | topete | castanho | -
Russell Westbrook | 5 | curto | preto | cavanhaque
Magic Paula | 2 | longo | castanho | -
Oscar Schmidt | 1 | topete | castanho | -
Kareem Abdul-Jabbar | 5 | black | preto | cavanhaque | oculos
Shaquille O'Neal | 5 | careca | preto | cavanhaque
Pau Gasol | 1 | ondas | castanho | cheia
Charles Barkley | 5 | careca | preto | rala
David Robinson | 5 | curto | preto | bigode
Tim Duncan | 5 | curto | preto | cavanhaque
Lisa Leslie | 5 | coque | preto | -
Patrick Ewing | 6 | curto | preto | rala
Yao Ming | 2 | topete | preto | -
Dikembe Mutombo | 6 | curto | preto | -
Wilt Chamberlain | 5 | curto | preto | bigode | #ffd257
Hakeem Olajuwon | 6 | curto | preto | rala
Rick Barry | 1 | topete | loiro | -
Bill Walton | 1 | longo | ruivo | barbao | #c8102e
Dennis Rodman | 5 | raspado | loiro | cavanhaque
Dirk Nowitzki | 1 | ondas | loiro | rala
Nenê | 5 | dreads | preto | cavanhaque
Bill Russell | 6 | curto | preto | cavanhaque
Karl Malone | 5 | curto | preto | bigode
Kevin Garnett | 6 | careca | preto | rala
Chris Webber | 5 | raspado | preto | cavanhaque
Chris Bosh | 5 | curto | preto | cavanhaque
Dominique Wilkins | 5 | black | preto | bigode
Arvydas Sabonis | 1 | ondas | castanho | bigode
Carmelo Anthony | 4 | trancas | preto | cavanhaque | #f58220
Paul Pierce | 5 | curto | preto | cavanhaque | #0b8a4a
John Havlicek | 1 | topete | castanho | -
Kevin McHale | 1 | ondas | preto | -
Moses Malone | 5 | curto | preto | cavanhaque
Bob Pettit | 1 | curto | castanho | -
Elvin Hayes | 5 | curto | preto | cavanhaque
Janeth Arcain | 4 | coque | preto | - | #ffffff
Amaury Pasos | 2 | curto | preto | -
Nícolas Laprovíttola | 2 | topete | preto | cavanhaque
Anthony Edwards | 5 | twists | preto | cavanhaque
Jalen Johnson | 4 | black | preto | rala
Jalen Williams | 5 | trancas | preto | cavanhaque
Brandon Miller | 5 | twists | preto | cavanhaque
Kon Knueppel | 1 | topete | loiro | -
Brandin Podziemski | 1 | ondas | castanho | -
Trey Murphy III | 5 | twists | preto | rala
Shamell | 5 | careca | preto | cavanhaque`;

const BONECOS = Object.fromEntries(LISTA.trim().split('\n').map((linha) => {
  const [nome, ...visual] = linha.split('|').map((p) => p.trim());
  return [nome, visual];
}));

const MULHERES = ['Hortência', 'Magic Paula', 'Janeth Arcain', 'Diana Taurasi', 'Lisa Leslie']; // corpo feminino

// Nome do arquivo da cabeça em bonecos/.
const arquivoDe = (nome) => (BONECOS[nome]
  ? nome.normalize('NFD').replace(/[^\w\s-]/g, '').trim().toLowerCase().replace(/\s+/g, '-') : 'sem-pintura');

module.exports = { BONECOS, MULHERES, arquivoDe };
