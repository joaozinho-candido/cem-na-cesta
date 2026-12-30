'use strict';
// Lista de jogadores do "Cem na Cesta".
// Para mudar alguém, edite a linha: 'Nome | time ou época | nota'.
// As notas (70 a 99) valem dentro de cada modo. No modo NBA são as do NBA 2K27: o top 100
// oficial de lançamento e, para quem ficou fora dele, as de sites de notas (nov. e dez. de 2026).
// No NBB e no Lendas são só a opinião do jogo.
// Times conferidos em 30/12/2026.

const POSICOES = [
  { id: 'ARM', nome: 'Armador' },
  { id: 'ALA_ARM', nome: 'Ala-armador' },
  { id: 'ALA', nome: 'Ala' },
  { id: 'ALA_PIV', nome: 'Ala-pivô' },
  { id: 'PIV', nome: 'Pivô' },
];

const LISTAS = {
  nba: {
    nome: 'NBA',
    descricao: 'Só quem joga na temporada atual',
    ARM: `
      Shai Gilgeous-Alexander | Thunder | 97
      Luka Dončić | Lakers | 96
      Jalen Brunson | Knicks | 96
      Cade Cunningham | Pistons | 94
      Stephen Curry | Warriors | 93
      Tyrese Maxey | 76ers | 92
      Tyrese Haliburton | Pacers | 90
      Jamal Murray | Nuggets | 89
      James Harden | Cavaliers | 87
      Trae Young | Wizards | 87
      Kyrie Irving | Mavericks | 87
      LaMelo Ball | Timberwolves | 86
      Damian Lillard | Trail Blazers | 86
      Ja Morant | Trail Blazers | 84
      De'Aaron Fox | Spurs | 84
      Immanuel Quickley | Raptors | 82
      Davion Mitchell | Heat | 79
      Scotty Pippen Jr. | Grizzlies | 76`,
    ALA_ARM: `
      Anthony Edwards | Timberwolves | 95
      Donovan Mitchell | Cavaliers | 93
      Devin Booker | Suns | 91
      Austin Reaves | Lakers | 88
      Stephon Castle | Spurs | 87
      Dylan Harper | Spurs | 85
      Tyler Herro | Bucks | 85
      Desmond Bane | Magic | 84
      Kon Knueppel | Hornets | 84
      Keyonte George | Jazz | 84
      Norman Powell | Bulls | 84
      Derrick White | Celtics | 83
      VJ Edgecombe | 76ers | 83
      Cason Wallace | Thunder | 81
      Brandin Podziemski | Warriors | 81
      Jalen Suggs | Magic | 79
      Jalen Green | Pelicans | 78
      Max Christie | Mavericks | 75`,
    ALA: `
      Kevin Durant | Rockets | 93
      Kawhi Leonard | Raptors | 93
      Jaylen Brown | 76ers | 91
      LeBron James | 76ers | 91
      Deni Avdija | Trail Blazers | 88
      OG Anunoby | Knicks | 88
      Cooper Flagg | Mavericks | 87
      Jalen Williams | Thunder | 85
      Franz Wagner | Magic | 85
      Trey Murphy III | Nets | 85
      Brandon Miller | Hornets | 85
      Michael Porter Jr. | Pelicans | 85
      Jaden McDaniels | Timberwolves | 85
      Brandon Ingram | Clippers | 84
      RJ Barrett | Raptors | 82
      AJ Dybantsa | Wizards | 79
      Cameron Johnson | Nuggets | 79
      Max Strus | Clippers | 79`,
    ALA_PIV: `
      Giannis Antetokounmpo | Heat | 96
      Jayson Tatum | Celtics | 93
      Scottie Barnes | Raptors | 88
      Paolo Banchero | Magic | 87
      Jalen Johnson | Hawks | 87
      Evan Mobley | Cavaliers | 87
      Pascal Siakam | Pacers | 87
      Chet Holmgren | Thunder | 86
      Lauri Markkanen | Jazz | 86
      Jaren Jackson Jr. | Jazz | 86
      Zion Williamson | Pelicans | 85
      Julius Randle | Nets | 83
      Aaron Gordon | Clippers | 83
      Naz Reid | Hornets | 82
      Jabari Smith Jr. | Rockets | 81
      Miles Bridges | Suns | 81
      Tobias Harris | Spurs | 81
      Kyle Kuzma | Bucks | 79`,
    PIV: `
      Victor Wembanyama | Spurs | 97
      Nikola Jokić | Nuggets | 97
      Karl-Anthony Towns | Knicks | 93
      Joel Embiid | 76ers | 91
      Anthony Davis | Warriors | 90
      Alperen Şengün | Rockets | 87
      Bam Adebayo | Heat | 87
      Jalen Duren | Pistons | 85
      Domantas Sabonis | Kings | 85
      Jarrett Allen | Cavaliers | 85
      Rudy Gobert | Timberwolves | 84
      Ivica Zubac | Pacers | 84
      Alex Sarr | Wizards | 83
      Isaiah Hartenstein | Thunder | 82
      Donovan Clingan | Trail Blazers | 82
      Walker Kessler | Lakers | 81
      Zach Edey | Grizzlies | 80
      Brook Lopez | Clippers | 79`,
  },

  nbb: {
    nome: 'NBB',
    descricao: 'Jogadores atuais e ídolos da história da liga',
    ARM: `
      Yago Mateus | Flamengo | 97
      Nícolas Laprovíttola | Ídolo do Flamengo | 95
      Larry Taylor | Ídolo do Bauru e do Mogi | 93
      Fúlvio de Assis | Ídolo do São José | 91
      Dontrell Brite | Mogi | 91
      Franco Balbi | Ídolo do Flamengo | 90
      Valtinho | Ídolo do Uberlândia | 89
      Ricardo Fischer | Ídolo do Bauru | 89
      Nezinho | Ídolo do Brasília | 88
      Helinho Garcia | Ídolo do Franca | 87
      Elinho | Corinthians | 85
      Luciano Parodi | Franca | 85
      Davi Rossetto | Ídolo do Basquete Cearense | 82
      Alexey Borges | Flamengo | 81
      Henrique Coelho | Minas | 79
      Felipe Ruivo | Mogi | 77
      Cauê Verzola | Minas | 74`,
    ALA_ARM: `
      Marcelinho Machado | Ídolo do Flamengo | 98
      Alex Garcia | Bauru | 97
      Shamell | Ídolo do Mogi e do Pinheiros | 96
      Georginho de Paula | Mogi | 96
      Leandrinho Barbosa | Passagens por Flamengo e Franca | 94
      Vítor Benite | Ídolo do Flamengo | 91
      David Jackson | Franca | 91
      Elyjah Clark | Minas | 88
      Anthony Harris | Bauru | 88
      Corderro Bennett | Bauru | 85
      Duda Machado | Ídolo do Flamengo | 82
      Jimmy Dreher | Ídolo do Mogi | 80
      Reynan Gabriel | Franca | 78
      Gemadinha | Corinthians | 75`,
    ALA: `
      Marquinhos Vieira | Ídolo do Flamengo | 98
      Didi Louzada | Flamengo | 92
      Léo Meindl | Ídolo do Franca | 91
      Robert Day | Ídolo do Uberlândia | 90
      Arthur Belchor | Ídolo do Brasília | 89
      Gui Deodato | Ídolo do Bauru | 87
      Danilo Fuzaro | Mogi | 83
      Betinho | Corinthians | 82
      Daniel Von Haydin | Mogi | 81
      Jordan Williams | Franca | 81
      Cauê Borges | Corinthians | 78
      Gui Abreu | Minas | 76
      Derick Machado | São José | 75
      Yuri Neptune | Minas | 73`,
    ALA_PIV: `
      Lucas Dias | Mogi | 97
      Guilherme Giovannoni | Ídolo do Brasília | 97
      Olivinha | Ídolo do Flamengo | 95
      Jefferson William | Ídolo do Bauru | 91
      Tyrone Curnell | Ídolo do Mogi | 88
      Rafael Mineiro | Franca | 86
      Lucas Siewert | Franca | 85
      David Nesbitt | Pinheiros | 85
      Jeremy Hollowell | Minas | 83
      Marcus Toledo | Ídolo do Pinheiros | 82
      Douglas dos Santos | Flamengo | 82
      Rafael Paulichi | Mogi | 79
      Wesley Castro | Minas | 77
      Rafael Rachel | Minas | 75
      Léo Cravero | São José | 73`,
    PIV: `
      Rafael Hettsheimeir | Ídolo do Bauru e do Franca | 96
      Murilo Becker | Ídolo do São José | 94
      Jerome Meyinsse | Ídolo do Flamengo | 93
      Anderson Varejão | Passagem pelo Flamengo | 91
      Lucas Mariano | Ídolo do Franca | 91
      Caio Torres | Ídolo do Flamengo | 88
      JP Batista | Ídolo do Mogi e do Flamengo | 88
      Andrezão | Franca | 88
      Lucas Cipolini | Ídolo do Brasília | 85
      Paulo Scheuer | São José | 81
      Dikembe André | Mogi | 80
      Luis Santos | Minas | 80
      Maique | Paulistano | 77
      Matheus Bonfim | Unifacisa | 75
      Victão | Corinthians | 74`,
  },

  lendas: {
    nome: 'Lendas',
    descricao: 'Os maiores de todos os tempos, do mundo e do Brasil',
    ARM: `
      Magic Johnson | Lakers, anos 80 | 99
      Stephen Curry | Warriors, desde 2009 | 98
      Oscar Robertson | Royals e Bucks, anos 60 e 70 | 96
      Isiah Thomas | Pistons, anos 80 | 94
      Chris Paul | Hornets e Clippers, anos 2000 e 2010 | 93
      John Stockton | Jazz, anos 80 e 90 | 93
      Magic Paula | Seleção Brasileira, anos 80 e 90 | 93
      Steve Nash | Suns, anos 2000 | 92
      Jason Kidd | Nets e Mavericks, anos 2000 | 91
      Bob Cousy | Celtics, anos 50 e 60 | 90
      Walt Frazier | Knicks, anos 70 | 90
      Russell Westbrook | Thunder, anos 2010 | 89
      Gary Payton | SuperSonics, anos 90 | 88
      Tony Parker | Spurs, anos 2000 | 86
      Tim Hardaway | Warriors e Heat, anos 90 | 82
      Chauncey Billups | Pistons, anos 2000 | 84`,
    ALA_ARM: `
      Michael Jordan | Bulls, anos 80 e 90 | 99
      Kobe Bryant | Lakers, anos 2000 | 97
      Hortência | Seleção Brasileira, anos 80 e 90 | 95
      Jerry West | Lakers, anos 60 e 70 | 95
      Dwyane Wade | Heat, anos 2000 e 2010 | 94
      Allen Iverson | 76ers, anos 2000 | 92
      James Harden | Rockets, anos 2010 | 92
      Diana Taurasi | Phoenix Mercury, anos 2000 a 2020 | 91
      Clyde Drexler | Trail Blazers, anos 80 e 90 | 90
      George Gervin | Spurs, anos 70 e 80 | 89
      Manu Ginóbili | Spurs e Argentina, anos 2000 | 88
      Ray Allen | Celtics e Heat, anos 2000 | 88
      Dražen Petrović | Croácia e Nets, anos 80 e 90 | 87
      Reggie Miller | Pacers, anos 90 | 87
      Vince Carter | Raptors e Nets, anos 2000 | 86
      Leandrinho Barbosa | Suns e Brasil, anos 2000 | 80`,
    ALA: `
      LeBron James | Cavaliers, Heat e Lakers, desde 2003 | 99
      Larry Bird | Celtics, anos 80 | 98
      Kevin Durant | Thunder e Warriors, desde 2007 | 96
      Oscar Schmidt | Seleção Brasileira, anos 80 e 90 | 95
      Julius Erving | 76ers, anos 70 e 80 | 94
      Elgin Baylor | Lakers, anos 60 | 93
      Wlamir Marques | Corinthians e Brasil, anos 50 e 60 | 92
      Scottie Pippen | Bulls, anos 90 | 92
      Janeth Arcain | Houston Comets e Brasil, anos 90 e 2000 | 91
      John Havlicek | Celtics, anos 60 e 70 | 91
      Kawhi Leonard | Spurs e Raptors, desde 2011 | 91
      Rick Barry | Warriors, anos 60 e 70 | 90
      Paul Pierce | Celtics, anos 2000 | 88
      Dominique Wilkins | Hawks, anos 80 e 90 | 88
      Carmelo Anthony | Nuggets e Knicks, anos 2000 e 2010 | 87
      Marquinhos Vieira | Flamengo e Brasil, anos 2010 | 80`,
    ALA_PIV: `
      Tim Duncan | Spurs, anos 2000 | 98
      Giannis Antetokounmpo | Bucks, desde 2013 | 96
      Karl Malone | Jazz, anos 80 e 90 | 94
      Kevin Garnett | Timberwolves e Celtics, anos 2000 | 94
      Dirk Nowitzki | Mavericks, anos 2000 e 2010 | 94
      Charles Barkley | 76ers e Suns, anos 80 e 90 | 93
      Bob Pettit | Hawks, anos 50 e 60 | 92
      Amaury Pasos | Seleção Brasileira, anos 50 e 60 | 90
      Elvin Hayes | Bullets, anos 70 | 90
      Kevin McHale | Celtics, anos 80 | 90
      Anthony Davis | Pelicans e Lakers, desde 2012 | 89
      Dennis Rodman | Pistons e Bulls, anos 80 e 90 | 87
      Pau Gasol | Lakers e Espanha, anos 2000 | 87
      Chris Webber | Kings, anos 90 e 2000 | 85
      Chris Bosh | Raptors e Heat, anos 2000 e 2010 | 84`,
    PIV: `
      Kareem Abdul-Jabbar | Bucks e Lakers, anos 70 e 80 | 99
      Bill Russell | Celtics, anos 50 e 60 | 98
      Wilt Chamberlain | Warriors, 76ers e Lakers, anos 60 | 98
      Shaquille O'Neal | Lakers, anos 90 e 2000 | 97
      Hakeem Olajuwon | Rockets, anos 80 e 90 | 97
      Nikola Jokić | Nuggets, desde 2015 | 97
      Moses Malone | Rockets e 76ers, anos 70 e 80 | 93
      David Robinson | Spurs, anos 90 | 92
      Lisa Leslie | Los Angeles Sparks, anos 2000 | 91
      Arvydas Sabonis | União Soviética e Lituânia, anos 80 e 90 | 90
      Patrick Ewing | Knicks, anos 80 e 90 | 90
      Ubiratan Maciel | Seleção Brasileira, anos 60 e 70 | 89
      Bill Walton | Trail Blazers, anos 70 | 88
      Dikembe Mutombo | Nuggets e Hawks, anos 90 | 86
      Yao Ming | Rockets e China, anos 2000 | 85
      Nenê | Nuggets e Brasil, anos 2000 e 2010 | 80`,
  },
};

// Estilos de cada jogador, que combinam com as táticas (também são opinião do jogo):
// T = chute de três, P = passe, V = velocidade, G = garrafão, D = defesa.
// Quem não está aqui recebe os estilos mais comuns da posição.
const LISTA_ESTILOS = `
  TP: Luka Dončić, Stephen Curry, Jamal Murray, Tyrese Haliburton, James Harden, LaMelo Ball, Trae Young, Damian Lillard, Desmond Bane, Devin Booker, Austin Reaves, Kon Knueppel, Brandin Podziemski, Diana Taurasi, Larry Bird, Manu Ginóbili, Steve Nash, Magic Paula, Chauncey Billups, Marcelinho Machado, Fúlvio de Assis, Nícolas Laprovíttola, Nezinho, Franco Balbi, Oscar Robertson, Jerry West, Rick Barry, Helinho Garcia
  TV: Tyrese Maxey, Kyrie Irving, Immanuel Quickley, Donovan Mitchell, Keyonte George, Tyler Herro, Norman Powell, Jalen Green, Anthony Edwards, Brandon Miller, Shamell, Leandrinho Barbosa, Tim Hardaway, Hortência, Dražen Petrović, Vince Carter, Larry Taylor, Corderro Bennett, Elyjah Clark
  TD: Derrick White, Jalen Suggs, Kawhi Leonard, OG Anunoby, Trey Murphy III, Cameron Johnson, Max Strus, Max Christie, Jaren Jackson Jr., Jabari Smith Jr., Brook Lopez, Paul Pierce, Arthur Belchor, Robert Day, David Jackson, Didi Louzada, Chet Holmgren, Ray Allen, Reggie Miller
  TG: Kevin Durant, Michael Porter Jr., Lauri Markkanen, Naz Reid, Karl-Anthony Towns, Dirk Nowitzki, Rafael Hettsheimeir, Lucas Dias, Guilherme Giovannoni, Lucas Siewert, Carmelo Anthony, Oscar Schmidt, Marquinhos Vieira, Jayson Tatum, Kyle Kuzma, Tobias Harris, Chris Bosh, Lucas Mariano, Brandon Ingram, Jefferson William
  PV: Cade Cunningham, Ja Morant, De'Aaron Fox, Yago Mateus, Deni Avdija, Jalen Johnson, Magic Johnson, Isiah Thomas, Jason Kidd, Bob Cousy, Tony Parker, Dylan Harper, Russell Westbrook, Valtinho, Elinho, Luciano Parodi, Janeth Arcain
  PD: John Stockton, Chris Paul, Walt Frazier, Scottie Pippen, Scottie Barnes, Davion Mitchell, Scotty Pippen Jr., Georginho de Paula, Ricardo Fischer, John Havlicek, Dontrell Brite
  PG: Nikola Jokić, Jalen Brunson, Alperen Şengün, Domantas Sabonis, Paolo Banchero, Julius Randle, Arvydas Sabonis, Bill Walton, Pau Gasol, Chris Webber, Isaiah Hartenstein, Wlamir Marques, Amaury Pasos, Tim Duncan
  VD: Stephon Castle, VJ Edgecombe, Cason Wallace, Jaylen Brown, Jalen Williams, Cooper Flagg, Jaden McDaniels, Michael Jordan, Kobe Bryant, Dwyane Wade, Gary Payton, Allen Iverson, Alex Garcia, Clyde Drexler, Shai Gilgeous-Alexander, Gui Deodato
  VG: LeBron James, RJ Barrett, AJ Dybantsa, Franz Wagner, Giannis Antetokounmpo, Pascal Siakam, Zion Williamson, Aaron Gordon, Miles Bridges, Julius Erving, Elgin Baylor, Dominique Wilkins, Charles Barkley, Karl Malone, George Gervin, Tyrone Curnell, Léo Meindl
  GD: Victor Wembanyama, Evan Mobley, Bam Adebayo, Joel Embiid, Anthony Davis, Rudy Gobert, Bill Russell, Hakeem Olajuwon, Kevin Garnett, Dennis Rodman, Dikembe Mutombo, David Robinson, Patrick Ewing, Anderson Varejão, Olivinha, Jerome Meyinsse`;
const ESTILOS_DA_POSICAO = { ARM: 'PV', ALA_ARM: 'TV', ALA: 'TD', ALA_PIV: 'GD', PIV: 'GD' };
const ESTILOS_DE = new Map(LISTA_ESTILOS.trim().split('\n').flatMap((linha) => {
  const [letras, nomes] = linha.split(':');
  return nomes.split(',').map((n) => [n.trim(), letras.trim()]);
}));

// Quem também joga em outra posição (opinião do jogo). Quem não está aqui joga só na dele.
const LISTA_DUPLAS = `
  ARM+ALA_ARM: Luka Dončić, Shai Gilgeous-Alexander, Cade Cunningham, Tyrese Maxey, Jamal Murray, James Harden, Kyrie Irving, Damian Lillard, Immanuel Quickley, De'Aaron Fox, Donovan Mitchell, Devin Booker, Austin Reaves, Stephon Castle, Dylan Harper, Derrick White, Jalen Suggs, Keyonte George, Tyler Herro, VJ Edgecombe, Cason Wallace, Brandin Podziemski, Magic Johnson, Oscar Robertson, Jason Kidd, Walt Frazier, Russell Westbrook, Gary Payton, Magic Paula, Chauncey Billups, Jerry West, Dwyane Wade, Allen Iverson, Hortência, Dražen Petrović, Leandrinho Barbosa, Larry Taylor, Ricardo Fischer, Georginho de Paula
  ALA_ARM+ALA: Anthony Edwards, Desmond Bane, Kon Knueppel, Norman Powell, Jalen Green, Max Christie, Jaylen Brown, Jalen Williams, Brandon Miller, AJ Dybantsa, Brandon Ingram, RJ Barrett, Trey Murphy III, Max Strus, Michael Jordan, Kobe Bryant, Clyde Drexler, George Gervin, Manu Ginóbili, Ray Allen, Reggie Miller, Vince Carter, Diana Taurasi, Janeth Arcain, Paul Pierce, Scottie Pippen, John Havlicek, Dominique Wilkins, Marcelinho Machado, Alex Garcia, Shamell, Vítor Benite, David Jackson, Duda Machado, Didi Louzada, Robert Day, Gui Deodato, Betinho
  ALA+ALA_PIV: Kevin Durant, Cooper Flagg, Kawhi Leonard, LeBron James, Deni Avdija, Franz Wagner, OG Anunoby, Michael Porter Jr., Jaden McDaniels, Cameron Johnson, Jayson Tatum, Scottie Barnes, Paolo Banchero, Jalen Johnson, Lauri Markkanen, Aaron Gordon, Miles Bridges, Kyle Kuzma, Tobias Harris, Larry Bird, Oscar Schmidt, Julius Erving, Elgin Baylor, Wlamir Marques, Rick Barry, Carmelo Anthony, Marquinhos Vieira, Charles Barkley, Léo Meindl, Lucas Dias, Guilherme Giovannoni, Tyrone Curnell
  ALA_PIV+PIV: Giannis Antetokounmpo, Chet Holmgren, Evan Mobley, Pascal Siakam, Jaren Jackson Jr., Julius Randle, Zion Williamson, Naz Reid, Jabari Smith Jr., Victor Wembanyama, Alperen Şengün, Karl-Anthony Towns, Bam Adebayo, Anthony Davis, Domantas Sabonis, Alex Sarr, Tim Duncan, Kevin Garnett, Dirk Nowitzki, Bob Pettit, Amaury Pasos, Elvin Hayes, Kevin McHale, Dennis Rodman, Pau Gasol, Chris Webber, Chris Bosh, David Robinson, Lisa Leslie, Nenê, Olivinha, Jefferson William, Rafael Mineiro, Lucas Siewert, David Nesbitt, Marcus Toledo, Rafael Hettsheimeir, Murilo Becker, Anderson Varejão, Lucas Mariano, JP Batista, Dikembe André`;
const DUPLAS_DE = new Map(LISTA_DUPLAS.trim().split('\n').flatMap((linha) => {
  const [duas, nomes] = linha.split(':');
  return nomes.split(',').map((n) => [n.trim(), duas.trim().split('+')]);
}));

const MODOS = {};
for (const [id, lista] of Object.entries(LISTAS)) {
  const porPosicao = {};
  for (const { id: pos } of POSICOES) {
    porPosicao[pos] = lista[pos].trim().split('\n').map((linha) => {
      const [nome, time, nota] = linha.split('|').map((p) => p.trim());
      return { nome, time, nota: Number(nota), pos, posicoes: [pos, ...(DUPLAS_DE.get(nome) || []).filter((p) => p !== pos)], estilos: ESTILOS_DE.get(nome) || ESTILOS_DA_POSICAO[pos] };
    });
  }
  MODOS[id] = { nome: lista.nome, descricao: lista.descricao, jogadores: porPosicao };
}

// Times que cada pessoa pode vestir. Escudos e uniformes são desenhados pelo
// próprio jogo com estas cores (não são os escudos oficiais).
// Formato: 'Nome | sigla | desenho | cor principal | segunda cor | cor do número'.
// Desenhos: lisa, listras (em pé), faixas (deitadas), diagonal, metade.
const LISTA_TIMES = {
  Brasil: `
    Flamengo | FLA | faixas | #c4161c | #111111 | #ffffff
    Franca | FRA | lisa | #c8102e | #ffffff | #ffffff
    Mogi | MOG | lisa | #5b2a86 | #f2c230 | #ffffff
    Minas | MIN | metade | #0b3c8c | #1c1c1c | #ffffff
    Pinheiros | PIN | metade | #10308f | #111111 | #ffffff
    Bauru | BAU | lisa | #f28c1b | #12284c | #12284c
    São José | SJO | metade | #1f63b5 | #ffffff | #f2c230
    Corinthians | COR | lisa | #ffffff | #111111 | #111111
    Paulistano | PAU | listras | #d01f2e | #ffffff | #111111
    Brasília | BRA | lisa | #17489c | #f5c518 | #f5c518
    Unifacisa | UNI | lisa | #14284f | #e5312b | #ffffff
    Basquete Cearense | CEA | lisa | #f07d1a | #1b1b1b | #1b1b1b
    Pato | PAT | lisa | #f3c614 | #1b1b1b | #1b1b1b
    Vasco | VAS | diagonal | #111111 | #ffffff | #c8102e
    Botafogo | BOT | listras | #111111 | #ffffff | #c8102e
    Caxias do Sul | CAX | lisa | #7a1631 | #ffffff | #ffffff
    Seleção Brasileira | BRASIL | lisa | #ffd21f | #0a8f43 | #0a5a2c`,
  NBA: `
    Atlanta Hawks | ATL | lisa | #e03a3e | #c1d32f | #ffffff
    Boston Celtics | BOS | lisa | #007a33 | #ffffff | #ffffff
    Brooklyn Nets | BKN | lisa | #111111 | #ffffff | #ffffff
    Charlotte Hornets | CHA | listras | #00788c | #1d1160 | #ffffff
    Chicago Bulls | CHI | lisa | #ce1141 | #111111 | #ffffff
    Cleveland Cavaliers | CLE | lisa | #860038 | #fdbb30 | #fdbb30
    Dallas Mavericks | DAL | lisa | #0053bc | #b8c4ca | #ffffff
    Denver Nuggets | DEN | lisa | #0e2240 | #fec524 | #fec524
    Detroit Pistons | DET | lisa | #1d42ba | #c8102e | #ffffff
    Golden State Warriors | GSW | lisa | #1d428a | #ffc72c | #ffc72c
    Houston Rockets | HOU | lisa | #ce1141 | #c4ced4 | #ffffff
    Indiana Pacers | IND | lisa | #002d62 | #fdbb30 | #fdbb30
    LA Clippers | LAC | lisa | #c8102e | #1d428a | #ffffff
    Los Angeles Lakers | LAL | lisa | #fdb927 | #552583 | #552583
    Memphis Grizzlies | MEM | lisa | #5d76a9 | #12173f | #ffffff
    Miami Heat | MIA | lisa | #111111 | #98002e | #f9a01b
    Milwaukee Bucks | MIL | lisa | #00471b | #eee1c6 | #eee1c6
    Minnesota Timberwolves | MIN | lisa | #0c2340 | #78be20 | #ffffff
    New Orleans Pelicans | NOP | lisa | #0c2340 | #c8102e | #d3b87c
    New York Knicks | NYK | lisa | #006bb6 | #f58426 | #f58426
    Oklahoma City Thunder | OKC | diagonal | #007ac1 | #ef3b24 | #ffffff
    Orlando Magic | ORL | listras | #0077c0 | #0063a3 | #ffffff
    Philadelphia 76ers | PHI | lisa | #006bb6 | #ed174c | #ffffff
    Phoenix Suns | PHX | lisa | #1d1160 | #e56020 | #ffffff
    Portland Trail Blazers | POR | diagonal | #111111 | #e03a3e | #ffffff
    Sacramento Kings | SAC | lisa | #5a2d81 | #8f9aa1 | #ffffff
    San Antonio Spurs | SAS | lisa | #111111 | #c4ced4 | #ffffff
    Toronto Raptors | TOR | lisa | #ce1141 | #111111 | #ffffff
    Utah Jazz | UTA | lisa | #4b2a85 | #79a3dc | #ffffff
    Washington Wizards | WAS | faixas | #002b5c | #e31837 | #ffffff`,
};

const TIMES = Object.entries(LISTA_TIMES).flatMap(([liga, texto]) =>
  texto.trim().split('\n').map((linha) => {
    const [nome, sigla, desenho, ...cores] = linha.split('|').map((p) => p.trim());
    // Em que modos o time aparece: NBA só com NBA, NBB só com clubes do Brasil, Lendas com todos.
    const modos = sigla === 'BRASIL' ? ['lendas'] : [liga === 'NBA' ? 'nba' : 'nbb', 'lendas'];
    return { id: `${liga}-${sigla}`, liga, nome, sigla, desenho, cores, modos };
  }));

module.exports = { POSICOES, MODOS, TIMES };
