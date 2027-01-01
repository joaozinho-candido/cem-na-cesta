'use strict';
// Lances de craque: cada jogador tem uma animação especial durante os jogos.
// Dourado: apresentação, jogada e comemoração. Nota 85 ou mais: jogada e comemoração. Os outros: só a jogada.
// Para mudar alguém, edite a linha: 'Nome | lance | comemoração | frase'.
// Lances: tres, enterrada, toco, passe, roubo ou arremesso (bola de dois com o marcador em cima).
// Comemorações: dormir, frio, relogio, cozinha, bebe, pequeno, negar, orelha, forte, silencio,
// ombros, aviao, dedo, peito, testa, danca ou festa. Quem está na lista sempre comemora.

// Estes três têm carta dourada em qualquer fase, com qualquer nota.
const SEMPRE_DOURADOS = new Set(['LeBron James', 'Stephen Curry', 'Joel Embiid']);
const NOTA_DOURADA = 90; // daqui para cima a carta é dourada
const NOTA_PRATEADA = 85;

const LISTA = `
  Stephen Curry | tres | dormir | Boa noite!
  LeBron James | enterrada | silencio | O Rei chegou!
  Victor Wembanyama | toco | aviao | Aqui não passa!
  Giannis Antetokounmpo | enterrada | forte | Que força!
  Luka Dončić | arremesso | ombros | Fácil assim!
  Shai Gilgeous-Alexander | arremesso | testa | Na frieza!
  Nikola Jokić | arremesso | ombros | Sem pressa!
  Anthony Edwards | enterrada | peito | Segura essa!
  Jalen Brunson | arremesso | testa | Decisivo!
  Cade Cunningham | arremesso | dedo | Liderança!
  Jayson Tatum | tres | dedo | De longe!
  Donovan Mitchell | enterrada | forte | O Homem-Foguete!
  Tyrese Maxey | tres | festa | Rápido demais!
  Tyrese Haliburton | passe | danca | Que visão!
  Jamal Murray | arremesso | frio | Gelado!
  Devin Booker | arremesso | dedo | Só rede!
  Kawhi Leonard | roubo | ombros | Mãos gigantes!
  Jaylen Brown | enterrada | peito | Com raiva!
  Cooper Flagg | toco | forte | O futuro chegou!
  Scottie Barnes | enterrada | festa | Que energia!
  Karl-Anthony Towns | tres | dedo | Pivô que mata de três!
  Anthony Davis | toco | aviao | Aqui não!
  Alperen Şengün | passe | ombros | Passe de mágico!
  Trae Young | tres | frio | Que gelo!
  Damian Lillard | tres | relogio | Hora do Dame!
  Joel Embiid | arremesso | aviao | Lá vai o avião!
  Ja Morant | enterrada | pequeno | Pequenininho!
  Kyrie Irving | arremesso | testa | Drible de mágico!
  LaMelo Ball | passe | danca | Puro show!
  Russell Westbrook | enterrada | bebe | Nana, neném!
  Carmelo Anthony | tres | testa | Três na conta!
  Tim Duncan | arremesso | ombros | Na tabela, sempre!
  Kevin Garnett | toco | peito | Tudo é possível!
  Steve Nash | passe | festa | Que visão!
  John Stockton | passe | dedo | Rei das assistências!
  Jason Kidd | passe | festa | Enxerga tudo!
  Chris Paul | passe | dedo | O maestro!
  Gary Payton | roubo | orelha | A Luva!
  Scottie Pippen | roubo | festa | Defesa de campeão!
  Clyde Drexler | enterrada | aviao | Planou!
  Charles Barkley | enterrada | forte | Sai da frente!
  Karl Malone | enterrada | forte | O Carteiro entrega!
  Paul Pierce | tres | orelha | Eu já sabia!
  Chris Bosh | enterrada | peito | Com tudo!
  Yao Ming | enterrada | festa | A muralha!
  Michael Jordan | enterrada | ombros | Ele voa!
  Kobe Bryant | arremesso | peito | Frio e mortal!
  Magic Johnson | arremesso | festa | Pura magia!
  Larry Bird | tres | dedo | Eu avisei!
  Kevin Durant | arremesso | ombros | Ninguém alcança!
  Shaquille O'Neal | enterrada | danca | Tremeu tudo!
  Vince Carter | enterrada | aviao | Decolou!
  Julius Erving | enterrada | aviao | Caminhando no ar!
  Dominique Wilkins | enterrada | forte | Cinema puro!
  Dwyane Wade | enterrada | peito | Esta casa é minha!
  Allen Iverson | arremesso | orelha | Ouviu a torcida?
  Dikembe Mutombo | toco | negar | Não, não, não!
  Hakeem Olajuwon | toco | danca | Que dança!
  Bill Russell | toco | festa | O dono dos anéis!
  Kareem Abdul-Jabbar | arremesso | dedo | Impossível marcar!
  Wilt Chamberlain | enterrada | forte | Gigante!
  Dennis Rodman | toco | danca | Que figura!
  Dirk Nowitzki | arremesso | dedo | Num pé só!
  Ray Allen | tres | testa | Mão perfeita!
  Reggie Miller | tres | silencio | Calou o ginásio!
  Manu Ginóbili | tres | peito | Que raça!
  James Harden | tres | cozinha | Tá cozinhando!
  Oscar Schmidt | tres | festa | Mão Santa!
  Hortência | arremesso | festa | Rainha!
  Magic Paula | tres | festa | Que magia!
  Janeth Arcain | arremesso | peito | Orgulho do Brasil!
  Leandrinho Barbosa | tres | aviao | O raio brasileiro!
  Marquinhos Vieira | tres | forte | Brasil na veia!
  Nenê | enterrada | forte | Força brasileira!`;
const ASSINATURAS = new Map(LISTA.trim().split('\n').map((linha) => {
  const [nome, lance, festa, frase] = linha.split('|').map((p) => p.trim());
  return [nome, { lance, festa, frase }];
}));

// Quem não está na lista ganha um lance tirado dos próprios estilos (T, P, V, G e D, no jogadores.js)
// e uma comemoração fixa pelo nome. Quanto melhor a carta, maior a animação.
const FESTAS = ['forte', 'dedo', 'peito', 'danca', 'aviao', 'festa', 'ombros', 'testa', 'orelha', 'silencio', 'negar'];
const FRASES = {
  tres: ['De longe!', 'Caiu de três!', 'Mão quente!'],
  enterrada: ['Que enterrada!', 'Cravou!', 'Balançou o aro!'],
  toco: ['Aqui não!', 'Sai daqui!', 'Muralha!'],
  arremesso: ['Que categoria!', 'Só rede!', 'Na medida!'],
  passe: ['Que passe!', 'Garçom!', 'Visão de jogo!'],
  roubo: ['Bateu a carteira!', 'Mão leve!', 'Roubou e sumiu!'],
};
const ALTOS = ['ALA_PIV', 'PIV'];
function lancesDe({ estilos, posicoes = [] }) {
  const alto = estilos.includes('G') || ALTOS.includes(posicoes[0]);
  return [...estilos].map((e) => ({ T: 'tres', P: 'passe', G: 'enterrada', V: alto ? 'enterrada' : 'roubo', D: alto ? 'toco' : 'roubo' })[e]);
}
const nivelDe = ({ nome, nota }, todos) => (todos || nota >= NOTA_DOURADA || SEMPRE_DOURADOS.has(nome) ? 'ouro' : nota >= NOTA_PRATEADA ? 'prata' : 'comum');
function assinaturaDe(jogador, todos = false) {
  const { nome } = jogador, pronta = ASSINATURAS.get(nome);
  let nivel = nivelDe(jogador, todos);
  if (pronta && nivel === 'comum') nivel = 'prata';
  if (pronta) return { nome, nivel, ...pronta };
  const soma = [...nome].reduce((s, c) => s + c.codePointAt(0), 0);
  const lances = lancesDe(jogador), lance = lances[soma % lances.length] || 'arremesso';
  return { nome, nivel, lance, festa: FESTAS[soma % FESTAS.length], frase: FRASES[lance][soma % 3] };
}

module.exports = { SEMPRE_DOURADOS, assinaturaDe };
