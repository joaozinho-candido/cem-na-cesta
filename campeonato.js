'use strict';
// Campeonato depois do leilão: os quintetos se enfrentam ao vivo e cada pessoa
// pode trocar de tática a qualquer momento. Só regras, sem rede.

// Estilos dos jogadores (letras usadas em jogadores.js).
const LANCES = require('./lances.js');
const { assinaturaDe } = require('./craques.js');
const ESTILOS = { T: 'Chute de três', P: 'Passe', V: 'Velocidade', G: 'Garrafão', D: 'Defesa' };

// Cada tática pede um estilo e leva vantagem sobre outra.
const TATICAS = [
  { id: 'equilibrada', nome: 'Equilibrada', estilo: null, vence: null, dica: 'Segura: serve para qualquer time' },
  { id: 'tres', nome: 'Bola de três', estilo: 'T', vence: 'garrafao', dica: 'Para quem tem bons arremessadores' },
  { id: 'passe', nome: 'Toque de bola', estilo: 'P', vence: 'defesa', dica: 'Para quem tem bons passadores' },
  { id: 'corrida', nome: 'Contra-ataque', estilo: 'V', vence: 'passe', dica: 'Para times rápidos' },
  { id: 'garrafao', nome: 'Jogo no garrafão', estilo: 'G', vence: 'corrida', dica: 'Para quem tem pivôs fortes' },
  { id: 'defesa', nome: 'Defesa forte', estilo: 'D', vence: 'tres', dica: 'Para quem marca bem' },
];
// Formações: onde cada um fica em quadra. Também pedem um estilo e levam vantagem
// sobre uma formação do outro lado (ataque contra defesa).
// "tres" muda quantas bolas de três o time arrisca; "rebote" é o rebote no ataque.
const ATAQUES = [
  { id: 'dois-dentro', nome: '3-2', estilo: null, vence: 'zona131', tres: 0, rebote: 0.03, dica: 'Três no perímetro e dois perto da cesta' },
  { id: 'abertos', nome: '5 abertos', estilo: 'T', vence: 'zona23', tres: 0.13, rebote: -0.07, dica: 'Todos fora do garrafão, para chutar de três' },
  { id: 'tres-dentro', nome: '3 no garrafão', estilo: 'G', vence: 'individual', tres: -0.11, rebote: 0.12, dica: 'Os mais altos perto da cesta, atrás do rebote' },
  { id: 'small', nome: 'Small ball', estilo: 'V', vence: 'zona23', tres: 0.05, rebote: -0.04, dica: 'Time leve em triângulo, com troca de passes' },
];
// "dois" e "tres" mudam o acerto do adversário; "roubo" é a bola roubada.
const DEFESAS = [
  { id: 'individual', nome: 'Individual', estilo: 'D', vence: 'abertos', dois: 1, tres: 1, roubo: 0, dica: 'Homem a homem: cada um marca o seu' },
  { id: 'zona23', nome: 'Zona 2-3', estilo: 'G', vence: 'tres-dentro', dois: 0.96, tres: 1.09, roubo: -0.03, dica: 'Fecha o garrafão, mas sofre com chute de fora' },
  { id: 'zona131', nome: 'Zona 1-3-1', estilo: 'V', vence: 'small', dois: 0.98, tres: 1.05, roubo: 0.1, dica: 'Pressiona e rouba bolas, mas abre os cantos' },
];
const achar = (lista, id) => lista.find((x) => x.id === id) || lista[0];

const tatica = (id) => TATICAS.find((t) => t.id === id);

const PONTO_POR_ESTILO = 1; // quanto cada jogador que combina soma na força do time
const EQUILIBRADA_VALE = 2; // como se dois jogadores combinassem
const VANTAGEM = 2; // tática que vence a do adversário
const FORMACAO_POR_ESTILO = 0.5; // a formação pesa metade da tática
const VANTAGEM_FORMACAO = 1.5;

const NOTA_DO_BANCO = 0.1; // o sexto homem descansa os titulares: soma isto por ponto de nota acima de 70

// Quem joga perto da cesta pega mais rebotes e dá mais tocos.
const ALTURA = { ALA: 1.4, ALA_PIV: 2.2, PIV: 3 };

const TEMPO_TATICA_MS = 40000;
const LANCE_MS = 1400;
const LANCE_DE_CRAQUE_MS = 5200; // a animação especial de um jogador dourado; a dos outros é mais curta
const TAMANHO_DO_LANCE = { ouro: 1, prata: 0.75, comum: 0.5 };
const CHANCE_DOS_OUTROS = 0.25;
const LANCE_LENTO_MS = 3400; // finalzinho de jogo empatado: a quadra mostra em câmera lenta
const BOLA_DO_JOGO_MS = 7000; // a cena da última bola de um jogo empatado
const LANCES_LENTOS = 2; // só os últimos lances do 4º quarto
const LANCES_ENTRE_CRAQUES = 6;
const LANCES_POR_QUARTO = 6;
// Relógio do telão: quantos segundos faltam no quarto depois de cada lance. No último quarto, o final corre mais devagar.
const RELOGIO = [720, 600, 480, 360, 240, 120, 0];
const RELOGIO_FINAL = [720, 560, 410, 250, 110, 24, 0];
const PRORROGACAO_S = 15;
const POSSES_POR_LANCE = 3;
const LANCE_LIVRE_MS = 4200; // a falta demora mais para ser mostrada
const CHANCE_DE_FALTA = 0.09; // em cada posse
const MIRA_MS = 3500; // tempo para a pessoa tocar na barra do lance livre
const COBRANCAS_POR_JOGO = 2; // quantas faltas cada pessoa cobra por jogo; as outras são automáticas
const COBRANCAS_DO_DESEMPATE = 3; // para cada time; se continuar igual, uma para cada lado até alguém abrir vantagem
const COMECO_DO_DESEMPATE = 0.6; // não há falta para mostrar: a animação começa com o jogador já na linha
const PAUSA_DO_EMPATE_MS = 3200;
const PAUSA_QUARTO_MS = 1800;
const PAUSA_RODADA_MS = 6000;
const APRESENTACAO_MS = 21500; // antes do primeiro jogo da final, os dois quintetos são apresentados

const combinam = (quinteto, id) => comEstilo(quinteto, tatica(id).estilo);
function comEstilo(quinteto, estilo) {
  return estilo ? Object.values(quinteto).filter((j) => j && j.estilos.includes(estilo)).length : EQUILIBRADA_VALE;
}

function forca(time, rival) {
  const notas = Object.values(time.quinteto).map((j) => j.nota);
  const media = notas.reduce((s, n) => s + n, 0) / notas.length;
  const ataque = achar(ATAQUES, time.ataque), defesa = achar(DEFESAS, time.defesa);
  const folego = time.sexto ? Math.max(0, time.sexto.nota - 70) * NOTA_DO_BANCO : 0;
  return media + folego + combinam(time.quinteto, time.tatica) * PONTO_POR_ESTILO
    + (tatica(time.tatica).vence === rival.tatica ? VANTAGEM : 0)
    + (comEstilo(time.quinteto, ataque.estilo) + comEstilo(time.quinteto, defesa.estilo)) * FORMACAO_POR_ESTILO
    + (ataque.vence === achar(DEFESAS, rival.defesa).id ? VANTAGEM_FORMACAO : 0)
    + (defesa.vence === achar(ATAQUES, rival.ataque).id ? VANTAGEM_FORMACAO : 0);
}

// No 2º e no 4º quarto o sexto homem entra no lugar do titular de menor nota da posição dele.
const QUARTOS_DO_BANCO = [2, 4];
function substituicao(time, quarto) {
  if (!time.sexto || !QUARTOS_DO_BANCO.includes(quarto)) return null;
  const pos = time.sexto.posicoes.slice().sort((a, b) => time.quinteto[a].nota - time.quinteto[b].nota)[0];
  return { id: time.id, pos, nome: time.sexto.nome, sai: time.quinteto[pos].nome };
}

// Aproveitamento no lance livre: o da vida real ou, sem ele, uma estimativa pela nota.
const chanceDe = ({ nome, nota, estilos }) => LANCES[nome] / 100 || Math.min(0.9, 0.52 + (nota - 70) * 0.012 + (estilos.includes('T') ? 0.08 : 0));
// Quem chuta bem tem o verde maior e o marcador mais lento.
function miraDe(chance) {
  const bom = Math.min(1, Math.max(0, (chance - 0.5) / 0.42));
  return { verde: 0.08 + 0.2 * bom, amarelo: 0.17, volta: 640 + 480 * bom };
}

const FORMATOS = [
  { id: 'corridos', nome: 'Pontos corridos', dica: 'Todos contra todos, duas vezes' },
  { id: 'misto', nome: 'Pontos + mata-mata', dica: 'Os 4 melhores vão à semifinal. Final melhor de 7' },
  { id: 'mata', nome: 'Só mata-mata', dica: 'Perdeu, está fora. Final melhor de 7' },
];
const VITORIAS_DA_FINAL = 4; // melhor de 7, como nas Finais da NBA

// Todos contra todos, ida e volta.
function pontosCorridos(ids) {
  const roda = ids.length % 2 ? [...ids, null] : ids.slice();
  const ida = [];
  for (let r = 0; r < roda.length - 1; r++) {
    const jogos = [];
    for (let i = 0; i < roda.length / 2; i++) {
      const par = [roda[i], roda[roda.length - 1 - i]];
      if (!par.includes(null)) jogos.push(par);
    }
    ida.push(jogos);
    roda.splice(1, 0, roda.pop());
  }
  return [...ida, ...ida.map((jogos) => jogos.map(([a, b]) => [b, a]))];
}

// Coloca os times em 2, 4 ou 8 lugares; os lugares vazios (null) dão folga aos primeiros.
function montarChave(ids) {
  let tamanho = 2;
  while (tamanho < ids.length) tamanho *= 2;
  return Array.from({ length: tamanho }, (_, i) => ids[i] ?? null);
}
const NOME_DA_ETAPA = { 4: 'Semifinal', 8: 'Quartas de final' };

class Campeonato {
  constructor(times, sorte, formato = 'corridos') {
    this.times = times;
    this.sorte = sorte;
    this.todosDourados = false; // no modo Lendas, todo mundo é dourado
    this.formato = times.length === 2 ? 'serie' : formato;
    const ids = times.map((t) => t.id);
    this.turno = ['corridos', 'misto'].includes(this.formato) ? pontosCorridos(ids) : [];
    this.chave = this.formato === 'serie' ? ids.slice() : this.formato === 'mata' ? montarChave(ids.sort(() => sorte() - 0.5)) : null;
    this.rodada = 0;
    this.jogos = [];
    this.mataMata = []; // resultados das etapas eliminatórias
    this.tabela = new Map(times.map((t) => [t.id, { v: 0, d: 0, saldo: 0 }]));
    this.numeros = new Map(); // estatísticas de cada jogador no campeonato
    this.alcance = new Map(times.map((t) => [t.id, 0])); // até onde foi no mata-mata
  }

  time(id) { return this.times.find((t) => t.id === id); }

  ordemDaTabela() {
    return [...this.tabela].map(([id, l]) => ({ id, ...l })).sort((x, y) => y.v - x.v || y.saldo - x.saldo);
  }

  // Devolve false quando o campeonato acabou.
  proximaRodada() {
    const pares = this.sortearPares();
    if (!pares) return false;
    this.rodada++;
    // Cada jogo tem o seu relógio: um lance livre para só a quadra dele.
    this.jogos = pares.map(([a, b]) => ({ a, b, pa: 0, pb: 0, quarto: 1, lances: 0, prazo: 0, cobranca: null, acabou: false, jogada: null, banco: [], numeros: new Map() }));
    for (const jogo of this.jogos) this.pensarRobos(jogo);
    return true;
  }

  sortearPares() {
    if (this.rodada < this.turno.length) {
      this.etapa = `Rodada ${this.rodada + 1} de ${this.turno.length}`;
      return this.turno[this.rodada];
    }
    if (this.formato === 'corridos') return null;
    // Com três pessoas, os dois melhores fazem a final.
    this.chave ||= montarChave(this.ordemDaTabela().map((l) => l.id).slice(0, this.times.length >= 4 ? 4 : 2));
    if (this.chave.length === 1) return null;
    this.etapa = NOME_DA_ETAPA[this.chave.length];
    this.eliminatoria = true;
    if (this.chave.length === 2) {
      const [a, b] = this.chave;
      this.serie ||= { a, b, va: 0, vb: 0 };
      const jogo = this.serie.va + this.serie.vb;
      this.etapa = `Final, jogo ${jogo + 1}`;
      return [jogo % 2 ? [b, a] : [a, b]];
    }
    const metade = this.chave.length / 2;
    return this.chave.slice(0, metade).map((id, i) => [id, this.chave[this.chave.length - 1 - i]])
      .filter((par) => !par.includes(null));
  }

  // Um "lance" são algumas posses de cada time. Devolve 'lance', 'quarto', 'empate' ou 'fim'.
  jogar(jogo) {
    if (jogo.disputa) return this.desempatar(jogo);
    if (jogo.ultimaBola) { jogo.acabou = true; return 'fim'; }
    if (jogo.empatou) { jogo.empatou = false; return this.resolverFim(jogo); }
    // No último lance da partida não dá tempo de mostrar uma falta.
    this.podeMostrarFalta = jogo.quarto < 4 || jogo.lances < LANCES_POR_QUARTO - 1;
    const relogio = jogo.quarto < 4 ? RELOGIO : RELOGIO_FINAL;
    jogo.tempo = { quarto: jogo.quarto, de: relogio[jogo.lances], ate: relogio[jogo.lances + 1] };
    this.posses(jogo, POSSES_POR_LANCE);
    if (++jogo.lances < LANCES_POR_QUARTO) return 'lance';
    jogo.lances = 0;
    if (jogo.quarto < 4) {
      jogo.quarto++;
      this.pensarRobos(jogo);
      return 'quarto';
    }
    // A cena da bola que não caiu passa antes do desempate.
    if (jogo.jogada?.perdeu) { jogo.empatou = true; return 'lance'; }
    return this.resolverFim(jogo);
  }

  get comDisputa() { return this.eliminatoria && this.chave.length <= 4; }

  resolverFim(jogo) {
    // Empate na semifinal ou na final vai para os lances livres; nos outros jogos, prorrogação.
    if (jogo.pa === jogo.pb && this.comDisputa) {
      jogo.disputa = { a: [], b: [] };
      return 'empate';
    }
    while (jogo.pa === jogo.pb) { jogo.prorrogacao = true; jogo.tempo = { quarto: 5, de: PRORROGACAO_S, ate: 0 }; this.posses(jogo, 1); }
    // Clutch time: a festa espera a última bola cair.
    if (jogo.jogada?.lento) { jogo.ultimaBola = true; return 'lance'; }
    jogo.acabou = true;
    return 'fim';
  }

  // Uma cobrança por vez, um time de cada vez, começando pelos melhores cobradores de cada quinteto.
  desempatar(jogo) {
    const { a, b } = jogo.disputa;
    const faltam = (lista) => Math.max(0, COBRANCAS_DO_DESEMPATE - lista.length);
    const fez = (lista) => lista.filter(Boolean).length;
    // Acaba quando um não alcança mais o outro ou, depois das três, quando os dois cobraram e só um fez.
    const decidido = faltam(a) + faltam(b)
      ? fez(a) > fez(b) + faltam(b) || fez(b) > fez(a) + faltam(a)
      : a.length === b.length && fez(a) !== fez(b);
    if (decidido) {
      jogo.acabou = true;
      return 'fim';
    }
    const lado = a.length > b.length ? 'b' : 'a', lista = jogo.disputa[lado], time = this.time(jogo[lado]);
    const quem = Object.values(this.emQuadra(time)).sort((x, y) => chanceDe(y) - chanceDe(x))[lista.length % 5];
    // Depois das três, a pressão aumenta a cada rodada, para a disputa não se arrastar.
    const aperto = 0.85 ** Math.max(0, lista.length + 1 - COBRANCAS_DO_DESEMPATE);
    const chance = chanceDe(quem) * (1 + aperto) / 2, mira = miraDe(chanceDe(quem));
    const jogada = { id: time.id, nome: quem.nome, pontos: 0, real: LANCES[quem.nome] || null, acerto: Math.round(chanceDe(quem) * 100), deTres: false, enterrada: false, disputa: true, livres: [false, null], como: [null], dura: LANCE_LIVRE_MS, n: (jogo.jogada?.n || 0) + 1 };
    jogo.jogada = jogada;
    jogo.cobranca = { placar: lado === 'a' ? 'pa' : 'pb', time, chance, vez: 1, lista };
    if (time.auto || time.robo) this.cobrar(jogo);
    else jogada.mira = { ...mira, verde: Math.max(0.05, mira.verde * aperto) };
    return 'lance';
  }

  // Quando todos os jogos acabaram, os resultados entram na tabela ou na chave.
  fecharRodada() {
    if (this.eliminatoria) this.fecharEtapa();
    if (this.formato !== 'misto' || !this.eliminatoria) this.somarNaTabela();
  }

  // Quanto tempo a quadra precisa para mostrar o lance que acabou de sair.
  duracaoDoLance(jogo) {
    if (jogo.jogada?.disputa) return LANCE_LIVRE_MS * (1 - COMECO_DO_DESEMPATE) + 500;
    return Math.max(LANCE_MS, jogo.jogada?.dura || 0);
  }

  somarNaTabela() {
    for (const { a, b, pa, pb } of this.jogos) {
      for (const [id, saldo] of [[a, pa - pb], [b, pb - pa]]) {
        const linha = this.tabela.get(id);
        linha.saldo += saldo;
        linha[saldo > 0 ? 'v' : 'd']++;
      }
    }
  }

  // Quem ganha (ou folga) segue na chave.
  fecharEtapa() {
    const perdedores = new Set();
    for (const { a, b, pa, pb } of this.jogos) {
      perdedores.add(pa > pb ? b : a);
      this.mataMata.push({ etapa: this.etapa, a, b, pa, pb });
    }
    if (this.serie) {
      this.serie[perdedores.has(this.serie.a) ? 'vb' : 'va']++;
      if (Math.max(this.serie.va, this.serie.vb) < VITORIAS_DA_FINAL) return;
    }
    const metade = this.chave.length / 2;
    this.chave = this.chave.slice(0, metade).map((id, i) => (perdedores.has(id) ? this.chave[this.chave.length - 1 - i] : id));
    for (const id of this.chave) this.alcance.set(id, this.alcance.get(id) + 1);
    // Chegar ao mata-mata já vale mais do que ficar fora dele.
    for (const id of perdedores) this.alcance.set(id, this.alcance.get(id) + 0.5);
  }

  // Os cinco que estão jogando neste quarto.
  emQuadra(time) {
    const troca = substituicao(time, this.jogos.find((j) => j.a === time.id || j.b === time.id).quarto);
    return troca ? { ...time.quinteto, [troca.pos]: time.sexto } : time.quinteto;
  }

  posses(jogo, quantas) {
    const a = this.time(jogo.a);
    const b = this.time(jogo.b);
    jogo.banco = [a, b].map((t) => substituicao(t, jogo.quarto)).filter(Boolean);
    const diferenca = forca(a, b) - forca(b, a);
    const antes = jogo.jogada, igual = jogo.pa === jogo.pb;
    const jogadas = [];
    for (let i = 0; i < quantas; i++) {
      jogadas.push(this.posse(jogo, 'pa', a, b, diferenca), this.posse(jogo, 'pb', b, a, -diferenca));
    }
    const finalzinho = jogo.quarto === 4 && (jogo.prorrogacao || jogo.lances >= LANCES_POR_QUARTO - LANCES_LENTOS);
    this.escolherJogada(jogo, jogadas, finalzinho && (jogo.prorrogacao || jogo.lances >= LANCES_POR_QUARTO - 1));
    const { jogada } = jogo;
    const margem = jogo.pa - jogo.pb, venceu = margem > 0 ? jogo.a : jogo.b;
    if (!finalzinho || jogada === antes || !jogada || jogada.falta) return;
    jogada.vitoria = !!jogada.ultima && margem !== 0 && jogada.id === venceu && jogada.pontos >= Math.abs(margem);
    // A cena da última bola é só para jogo que estava empatado antes dela.
    jogada.decide = jogada.vitoria && jogada.pontos === Math.abs(margem);
    // Clutch time é só com o placar empatado: antes do lance, depois dele ou na última bola.
    if (!igual && margem && !jogada.decide) return;
    jogada.lento = true;
    jogada.dura = jogada.decide || jogada.perdeu ? BOLA_DO_JOGO_MS : jogada.craque ? jogada.dura * 1.25 : LANCE_LENTO_MS;
  }

  // Jogo empatado, e a última bola do tempo normal foi um arremesso que não caiu.
  ultimaChance(jogo, jogadas) {
    const j = jogadas.at(-1);
    return jogo.pa !== jogo.pb || jogo.prorrogacao || j.pontos || j.falta || j.roubo ? null : j;
  }

  escolherJogada(jogo, jogadas, ultima) {
    // A quadra mostra uma jogada por lance: quase sempre uma cesta, às vezes um roubo ou um toco.
    const falta = jogadas.find((j) => j.falta);
    if (falta && this.podeMostrarFalta && this.sorte() < 0.2) {
      this.podeMostrarFalta = false;
      const { placar, chance, ...jogada } = falta;
      jogo.jogada = { ...jogada, dura: LANCE_LIVRE_MS, n: (jogo.jogada?.n || 0) + 1 };
      this.entregarBola(jogo, placar, chance);
      return;
    }
    const bola = jogadas.filter((j) => !j.falta);
    if (!bola.length) return;
    const errou = ultima && this.ultimaChance(jogo, jogadas);
    if (errou) { jogo.jogada = { ...errou, perdeu: this.comDisputa ? 'livres' : 'prorrogacao', n: (jogo.jogada?.n || 0) + 1 }; return; }
    // Na última bola de um jogo apertado, mostra a última cesta de verdade.
    const final = ultima && bola.findLast((j) => j.pontos);
    if (final) { jogo.jogada = { ...final, ultima: jogadas.findLast((j) => j.pontos) === final, n: (jogo.jogada?.n || 0) + 1 }; return; }
    const craque = this.lanceDeCraque(jogo, bola);
    if (craque) {
      jogo.jogada = { ...craque, dura: LANCE_DE_CRAQUE_MS * TAMANHO_DO_LANCE[craque.craque.nivel], n: (jogo.jogada?.n || 0) + 1 };
      return;
    }
    const cestas = bola.filter((j) => j.pontos);
    const arremessos = bola.filter((j) => !j.roubo);
    const defesas = jogadas.filter((j) => j.roubo || j.toco);
    const lista = defesas.length && this.sorte() < 0.2 ? defesas : cestas.length ? cestas : arremessos.length ? arremessos : bola;
    jogo.jogada = { ...lista[Math.floor(this.sorte() * lista.length)], n: (jogo.jogada?.n || 0) + 1 };
  }

  // Lance de craque: alguém fez a jogada que é a marca dele. Por jogo, até dois dourados e um dos outros.
  lanceDeCraque(jogo, bola) {
    jogo.craques ||= [];
    const n = jogo.jogada?.n || 0, { craques } = jogo;
    if (craques.length && n - jogo.ultimoCraque < LANCES_ENTRE_CRAQUES) return null;
    const emQuadra = [jogo.a, jogo.b].flatMap((id) => Object.values(this.emQuadra(this.time(id))));
    for (const jogada of bola) {
      const fizeram = jogada.pontos === 3 ? [[jogada.nome, 'tres']]
        : jogada.pontos ? [[jogada.nome, 'enterrada'], [jogada.nome, 'arremesso'], [jogada.passe, 'passe']]
          : [[jogada.toco, 'toco'], [jogada.roubo, 'roubo']];
      for (const [nome, lance] of fizeram) {
        const quem = nome && emQuadra.find((j) => j.nome === nome), craque = quem && assinaturaDe(quem, this.todosDourados);
        if (!craque || craque.lance !== lance || craques.some((c) => c.nome === nome)) continue;
        const ouro = craque.nivel === 'ouro';
        if (craques.filter((c) => c.ouro === ouro).length >= (ouro ? 2 : 1)) continue;
        if (!ouro && this.sorte() > CHANCE_DOS_OUTROS) continue; // para não sair sempre no começo do jogo
        craques.push({ nome, ouro });
        jogo.ultimoCraque = n;
        return { ...jogada, enterrada: lance === 'enterrada' || lance === 'passe', craque };
      }
    }
    return null;
  }

  // Falta: quem sofreu cobra dois lances livres, com o aproveitamento que tem na vida real.
  lancesLivres(jogo, placar, time, rival) {
    const nome = this.cestinha(time, false);
    const chance = chanceDe(Object.values(this.emQuadra(time)).find((j) => j.nome === nome));
    const livres = [this.sorte() < chance, this.sorte() < chance];
    const pontos = livres.filter(Boolean).length;
    jogo[placar] += pontos;
    if (pontos) this.anotar(jogo, time, nome, 'pts', pontos);
    return { id: time.id, nome, pontos, real: LANCES[nome] || null, acerto: Math.round(chance * 100), deTres: false, enterrada: false, falta: this.sortearQuem(rival, { D: 1.5 }, ALTURA), livres, placar, chance };
  }

  // Se o time é de uma pessoa, ela mesma cobra: os pontos sorteados saem e a barra decide.
  entregarBola(jogo, placar, chance) {
    const { jogada } = jogo, time = this.time(jogada.id);
    jogo.cobradas ||= {};
    if (time.auto || time.robo || (jogo.cobradas[time.id] || 0) >= COBRANCAS_POR_JOGO) return;
    jogo.cobradas[time.id] = (jogo.cobradas[time.id] || 0) + 1;
    jogo[placar] -= jogada.pontos;
    if (jogada.pontos) this.anotar(jogo, time, jogada.nome, 'pts', -jogada.pontos);
    Object.assign(jogada, { pontos: 0, livres: [null, null], como: [], mira: miraDe(chance) });
    jogo.cobranca = { placar, time, chance, vez: 0 };
  }

  // onde: lugar do marcador na barra, de 0 a 1. Sem ele, o jogador cobra sozinho.
  cobrar(jogo, onde = null) {
    const { placar, time, chance, vez, lista } = jogo.cobranca, { jogada } = jogo;
    const longe = onde === null ? 0 : Math.abs(onde - 0.5) - jogada.mira.verde / 2;
    const como = onde === null ? (this.sorte() < chance ? 'cesta' : 'aro') : longe <= 0 ? 'cesta' : longe <= jogada.mira.amarelo ? 'aro' : 'ar';
    jogada.como[vez] = como;
    jogada.livres[vez] = como === 'cesta';
    if (como === 'cesta') {
      jogada.pontos++;
      jogo[placar]++;
      this.anotar(jogo, time, jogada.nome, 'pts', 1);
    }
    lista?.push(como === 'cesta');
    if (vez) jogo.cobranca = null;
    else jogo.cobranca.vez = 1;
  }

  posse(jogo, placar, time, rival, diferenca) {
    if (this.sorte() < CHANCE_DE_FALTA) return this.lancesLivres(jogo, placar, time, rival);
    const ataque = achar(ATAQUES, time.ataque), defesa = achar(DEFESAS, rival.defesa);
    const deTres = this.sorte() < (time.tatica === 'tres' ? 0.5 : 0.25) + ataque.tres;
    const chance = (deTres ? 0.36 * defesa.tres : 0.54 * defesa.dois) * (1 + 0.02 * diferenca);
    const pontos = this.sorte() < chance ? (deTres ? 3 : 2) : 0;
    jogo[placar] += pontos;
    const nome = this.cestinha(time, deTres);
    const alto = Object.values(this.emQuadra(time)).find((j) => j.nome === nome).estilos.includes('G');
    const jogada = { id: time.id, nome, pontos, deTres, enterrada: pontos === 2 && alto && this.sorte() < 0.6 };
    if (pontos) {
      this.anotar(jogo, time, nome, 'pts', pontos);
      if (deTres) this.anotar(jogo, time, nome, 'tres');
      if (this.sorte() < 0.62) {
        jogada.passe = this.sortearQuem(time, { P: 4 }, {}, nome);
        this.anotar(jogo, time, jogada.passe, 'ast');
      }
      return jogada;
    }
    // Sem cesta: roubo de bola, ou arremesso errado com toco e rebote.
    const como = this.sorte();
    const roubos = 0.16 + defesa.roubo;
    if (como < roubos) {
      jogada.roubo = this.sortearQuem(rival, { D: 3, V: 1.6 });
      this.anotar(jogo, rival, jogada.roubo, 'rou');
      return jogada;
    }
    if (como < roubos + 0.11) {
      jogada.toco = this.sortearQuem(rival, { D: 2, G: 2 }, ALTURA);
      this.anotar(jogo, rival, jogada.toco, 'toc');
    }
    const dono = this.sorte() < 0.76 - ataque.rebote ? rival : time;
    jogada.rebote = this.sortearQuem(dono, { G: 2 }, ALTURA);
    this.anotar(jogo, dono, jogada.rebote, 'reb');
    return jogada;
  }

  // Soma na conta do jogo e na do campeonato.
  anotar(jogo, time, nome, oque, quanto = 1) {
    for (const conta of [jogo.numeros, this.numeros]) {
      if (!conta.has(nome)) conta.set(nome, { id: time.id, nome, pts: 0, ast: 0, reb: 0, rou: 0, toc: 0, tres: 0 });
      conta.get(nome)[oque] += quanto;
    }
  }

  // Sorteia alguém do quinteto; estilo, altura da posição e nota pesam.
  sortearQuem(time, pesoEstilo, pesoPosicao = {}, menos = null) {
    const pesos = Object.entries(this.emQuadra(time)).filter(([, j]) => j.nome !== menos)
      .map(([pos, j]) => [j.nome, j.estilos.split('').reduce((p, e) => p * (pesoEstilo[e] || 1), (j.nota - 60) * (pesoPosicao[pos] || 1))]);
    let alvo = this.sorte() * pesos.reduce((soma, [, p]) => soma + p, 0);
    for (const [nome, p] of pesos) { alvo -= p; if (alvo <= 0) return nome; }
    return pesos[0][0];
  }

  // Quem faz a cesta: nota alta e estilo certo pesam mais.
  cestinha(time, deTres) {
    const { estilo } = tatica(time.tatica);
    const pesos = Object.values(this.emQuadra(time)).map((j) => [j.nome,
      (j.nota - 60) * (deTres && j.estilos.includes('T') ? 4 : 1) * (estilo && j.estilos.includes(estilo) ? 1.5 : 1)]);
    let alvo = this.sorte() * pesos.reduce((s, [, p]) => s + p, 0);
    for (const [nome, p] of pesos) { alvo -= p; if (alvo <= 0) return nome; }
    return pesos[0][0];
  }

  // Bots começam com o que combina mais e, às vezes, respondem ao adversário.
  pensarRobos({ a, b, quarto }) {
    for (const [eu, rival] of [[this.time(a), this.time(b)], [this.time(b), this.time(a)]]) {
      if (eu.auto && (quarto === 1 || this.sorte() < 0.4)) this.armarRobo(eu, quarto > 1 ? rival : null);
    }
  }

  armarRobo(time, rival) {
    time.tatica = this.melhorTatica(time, rival);
    const melhor = (lista, contra) => {
      const vale = (f) => comEstilo(time.quinteto, f.estilo) * FORMACAO_POR_ESTILO + (rival && f.vence === contra ? VANTAGEM_FORMACAO : 0);
      return lista.slice().sort((x, y) => vale(y) - vale(x))[0].id;
    };
    time.ataque = melhor(ATAQUES, rival?.defesa);
    time.defesa = melhor(DEFESAS, rival?.ataque);
  }

  melhorTatica(time, rival) {
    const vale = (t) => combinam(time.quinteto, t.id) + (rival && t.vence === rival.tatica ? VANTAGEM : 0);
    return TATICAS.slice().sort((x, y) => vale(y) - vale(x))[0].id;
  }

  visao() {
    return {
      formato: this.formato,
      etapa: this.etapa || '',
      jogos: this.jogos.map(({ lances, prazo, cobranca, ...j }) => ({ ...j, numeros: [...j.numeros.values()] })),
      numeros: [...this.numeros.values()],
      tabela: this.ordemDaTabela(),
      mataMata: this.mataMata,
      serie: this.serie || null,
    };
  }
}

module.exports = {
  Campeonato, FORMATOS, ESTILOS, TATICAS, ATAQUES, DEFESAS, tatica, combinam, forca,
  TEMPO_TATICA_MS, LANCE_MS, LANCE_LIVRE_MS, MIRA_MS, COMECO_DO_DESEMPATE, PAUSA_DO_EMPATE_MS, PAUSA_QUARTO_MS, PAUSA_RODADA_MS, APRESENTACAO_MS,
};
