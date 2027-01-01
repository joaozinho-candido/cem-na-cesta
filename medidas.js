'use strict';
// Altura (cm) e peso (kg) de cada um, da Wikipédia e do site da LNB. Só mudam o corpo do boneco, não a força
// no jogo. 'estimado' é de quem não teve os dois números encontrados: vale a média da posição.
const LISTA = `
Shai Gilgeous-Alexander | 198 | 88
Luka Dončić | 203 | 104
Jalen Brunson | 188 | 86
Cade Cunningham | 198 | 100
Stephen Curry | 188 | 93
Tyrese Maxey | 188 | 91
Tyrese Haliburton | 196 | 84
Jamal Murray | 193 | 98
James Harden | 193 | 100
Trae Young | 185 | 74
Kyrie Irving | 188 | 88
LaMelo Ball | 201 | 82
Damian Lillard | 188 | 91
Ja Morant | 188 | 79
De'Aaron Fox | 190 | 84
Immanuel Quickley | 190 | 86
Davion Mitchell | 183 | 91
Scotty Pippen Jr. | 185 | 77
Anthony Edwards | 193 | 102
Donovan Mitchell | 188 | 103
Devin Booker | 196 | 93
Austin Reaves | 196 | 89
Stephon Castle | 198 | 98
Dylan Harper | 196 | 98
Tyler Herro | 196 | 88
Desmond Bane | 198 | 98
Kon Knueppel | 198 | 104
Keyonte George | 196 | 84
Norman Powell | 190 | 98
Derrick White | 193 | 91
VJ Edgecombe | 196 | 86
Cason Wallace | 190 | 88
Brandin Podziemski | 193 | 94
Jalen Suggs | 196 | 94
Jalen Green | 193 | 84
Max Christie | 196 | 86
Kevin Durant | 198 | 106
Kawhi Leonard | 201 | 102
Jaylen Brown | 198 | 101
LeBron James | 206 | 113
Deni Avdija | 203 | 103
OG Anunoby | 201 | 109
Cooper Flagg | 208 | 93
Jalen Williams | 196 | 96
Franz Wagner | 208 | 104
Trey Murphy III | 203 | 100
Brandon Miller | 201 | 91
Michael Porter Jr. | 208 | 105
Jaden McDaniels | 206 | 84
Brandon Ingram | 203 | 86
RJ Barrett | 198 | 97
AJ Dybantsa | 206 | 95
Cameron Johnson | 203 | 95
Max Strus | 196 | 98
Giannis Antetokounmpo | 211 | 113
Jayson Tatum | 203 | 104
Scottie Barnes | 203 | 108
Paolo Banchero | 208 | 113
Jalen Johnson | 203 | 99
Evan Mobley | 211 | 104
Pascal Siakam | 206 | 111
Chet Holmgren | 216 | 94
Lauri Markkanen | 216 | 109
Jaren Jackson Jr. | 208 | 110
Zion Williamson | 198 | 123
Julius Randle | 206 | 116
Aaron Gordon | 203 | 107
Naz Reid | 206 | 120
Jabari Smith Jr. | 211 | 105
Miles Bridges | 201 | 102
Tobias Harris | 203 | 103
Kyle Kuzma | 203 | 100
Victor Wembanyama | 224 | 107
Nikola Jokić | 211 | 129
Karl-Anthony Towns | 213 | 112
Joel Embiid | 213 | 122
Anthony Davis | 208 | 115
Alperen Şengün | 211 | 123
Bam Adebayo | 206 | 118
Jalen Duren | 208 | 113
Domantas Sabonis | 208 | 109
Jarrett Allen | 206 | 113
Rudy Gobert | 216 | 117
Ivica Zubac | 213 | 109
Alex Sarr | 213 | 93
Isaiah Hartenstein | 213 | 113
Donovan Clingan | 218 | 127
Walker Kessler | 216 | 111
Zach Edey | 224 | 138
Brook Lopez | 216 | 128
Yago Mateus | 178 | 73
Nícolas Laprovíttola | 193 | 83
Larry Taylor | 182 | 88
Fúlvio de Assis | 188 | 84
Dontrell Brite | 175 | 65
Franco Balbi | 183 | 86
Valtinho | 188 | 85 | estimado
Ricardo Fischer | 185 | 80
Nezinho | 188 | 85 | estimado
Helinho Garcia | 183 | 81 | estimado
Elinho | 191 | 90
Luciano Parodi | 180 | 82
Davi Rossetto | 178 | 86
Alexey Borges | 185 | 79
Henrique Coelho | 184 | 86
Felipe Ruivo | 186 | 80
Cauê Verzola | 190 | 90
Marcelinho Machado | 201 | 95
Alex Garcia | 191 | 100
Shamell | 195 | 95
Georginho de Paula | 198 | 95
Leandrinho Barbosa | 190 | 88
Vítor Benite | 190 | 88
David Jackson | 185 | 101
Elyjah Clark | 192 | 82
Anthony Harris | 196 | 90
Corderro Bennett | 185 | 84
Duda Machado | 196 | 88
Jimmy Dreher | 190 | 94
Reynan Gabriel | 197 | 100
Gemadinha | 194 | 91 | estimado
Marquinhos Vieira | 206 | 102
Didi Louzada | 196 | 100
Léo Meindl | 201 | 100
Robert Day | 197 | 95 | estimado
Arthur Belchor | 200 | 98 | estimado
Gui Deodato | 192 | 90
Danilo Fuzaro | 190 | 82
Betinho | 200 | 98 | estimado
Daniel Von Haydin | 193 | 86
Jordan Williams | 203 | 109
Cauê Borges | 187 | 89
Gui Abreu | 202 | 92
Derick Machado | 200 | 103
Yuri Neptune | 201 | 90
Lucas Dias | 206 | 100
Guilherme Giovannoni | 204 | 105
Olivinha | 203 | 118
Jefferson William | 205 | 106 | estimado
Tyrone Curnell | 203 | 108
Rafael Mineiro | 206 | 108
Lucas Siewert | 208 | 101
David Nesbitt | 205 | 105
Jeremy Hollowell | 203 | 104
Marcus Toledo | 203 | 104
Douglas dos Santos | 203 | 105
Rafael Paulichi | 202 | 103
Wesley Castro | 208 | 112
Rafael Rachel | 205 | 101
Léo Cravero | 201 | 93
Rafael Hettsheimeir | 208 | 120
Murilo Becker | 208 | 115
Jerome Meyinsse | 207 | 106
Anderson Varejão | 211 | 118
Lucas Mariano | 208 | 120
Caio Torres | 210 | 136
JP Batista | 206 | 122
Andrezão | 209 | 114 | estimado
Lucas Cipolini | 203 | 108
Paulo Scheuer | 203 | 108
Dikembe André | 205 | 120
Luis Santos | 203 | 113
Maique | 208 | 110
Matheus Bonfim | 207 | 100
Victão | 209 | 114 | estimado
Magic Johnson | 206 | 100
Oscar Robertson | 196 | 93
Isiah Thomas | 185 | 82
Chris Paul | 183 | 79
John Stockton | 185 | 79
Magic Paula | 174 | 64 | estimado
Steve Nash | 190 | 81
Jason Kidd | 193 | 95
Bob Cousy | 185 | 79
Walt Frazier | 193 | 91
Russell Westbrook | 193 | 91
Gary Payton | 193 | 86
Tony Parker | 188 | 84
Tim Hardaway | 183 | 88
Chauncey Billups | 190 | 95
Michael Jordan | 198 | 98
Kobe Bryant | 198 | 96
Hortência | 175 | 60
Jerry West | 190 | 79
Dwyane Wade | 193 | 100
Allen Iverson | 183 | 75
Diana Taurasi | 183 | 74
Clyde Drexler | 201 | 101
George Gervin | 201 | 82
Manu Ginóbili | 198 | 93
Ray Allen | 196 | 93
Dražen Petrović | 196 | 88
Reggie Miller | 201 | 88
Vince Carter | 198 | 100
Larry Bird | 206 | 100
Oscar Schmidt | 206 | 109
Julius Erving | 201 | 95
Elgin Baylor | 196 | 102
Wlamir Marques | 185 | 84 | estimado
Scottie Pippen | 203 | 103
Janeth Arcain | 180 | 67
John Havlicek | 196 | 92
Rick Barry | 201 | 93
Paul Pierce | 201 | 107
Dominique Wilkins | 203 | 104
Carmelo Anthony | 201 | 108
Tim Duncan | 211 | 113
Karl Malone | 206 | 117
Kevin Garnett | 211 | 109
Dirk Nowitzki | 213 | 111
Charles Barkley | 198 | 114
Bob Pettit | 206 | 93
Amaury Pasos | 191 | 91
Elvin Hayes | 206 | 107
Kevin McHale | 208 | 95
Dennis Rodman | 201 | 95
Pau Gasol | 213 | 113
Chris Webber | 208 | 111
Chris Bosh | 211 | 107
Kareem Abdul-Jabbar | 218 | 102
Bill Russell | 208 | 98
Wilt Chamberlain | 216 | 113
Shaquille O'Neal | 216 | 147
Hakeem Olajuwon | 213 | 116
Moses Malone | 208 | 118
David Robinson | 216 | 113
Lisa Leslie | 196 | 77
Arvydas Sabonis | 221 | 132
Patrick Ewing | 213 | 109
Ubiratan Maciel | 199 | 96
Bill Walton | 211 | 95
Dikembe Mutombo | 218 | 118
Yao Ming | 229 | 141
Nenê | 211 | 113`;

const MEDIDAS = Object.fromEntries(LISTA.trim().split('\n').map((linha) => {
  const [nome, cm, kg] = linha.split('|').map((p) => p.trim());
  return [nome, [Number(cm), Number(kg)]];
}));

module.exports = { MEDIDAS };
