'use strict';
// Lances de craque: cada jogador dourado tem uma animação especial durante os jogos.
// Para mudar alguém, edite a linha: 'Nome | lance | comemoração | frase'.
// Lances: tres, enterrada, toco ou arremesso (bola de dois com o marcador em cima).
// Comemorações: dormir, forte, silencio, ombros, aviao, dedo, peito, testa, danca ou festa.

// Estes dois têm carta dourada em qualquer fase, com qualquer nota.
const SEMPRE_DOURADOS = new Set(['LeBron James', 'Stephen Curry']);
const NOTA_DOURADA = 95; // acima disto a carta é dourada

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
  Allen Iverson | arremesso | testa | Ouviu a torcida?
  Dikembe Mutombo | toco | dedo | Não, não, não!
  Hakeem Olajuwon | toco | danca | Que dança!
  Bill Russell | toco | festa | O dono dos anéis!
  Kareem Abdul-Jabbar | arremesso | dedo | Impossível marcar!
  Wilt Chamberlain | enterrada | forte | Gigante!
  Dennis Rodman | toco | danca | Que figura!
  Dirk Nowitzki | arremesso | dedo | Num pé só!
  Ray Allen | tres | testa | Mão perfeita!
  Reggie Miller | tres | silencio | Calou o ginásio!
  Manu Ginóbili | tres | peito | Que raça!
  James Harden | tres | danca | Passo para trás!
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

// Quem não está na lista ganha um lance pelo estilo de jogo e uma comemoração fixa pelo nome.
const FESTAS = ['forte', 'dedo', 'peito', 'danca', 'aviao', 'festa'];
const FRASES = { tres: 'De longe!', enterrada: 'Que enterrada!', toco: 'Aqui não!', arremesso: 'Que categoria!' };
function assinaturaDe({ nome, nota, estilos }, todos = false) {
  if (!todos && !(nota > NOTA_DOURADA) && !SEMPRE_DOURADOS.has(nome)) return null;
  const pronta = ASSINATURAS.get(nome);
  if (pronta) return { nome, ...pronta };
  const lance = estilos.includes('T') ? 'tres' : estilos.includes('G') ? (estilos.includes('D') ? 'toco' : 'enterrada') : 'arremesso';
  const soma = [...nome].reduce((s, c) => s + c.codePointAt(0), 0);
  return { nome, lance, festa: FESTAS[soma % FESTAS.length], frase: FRASES[lance] };
}

module.exports = { SEMPRE_DOURADOS, assinaturaDe };
