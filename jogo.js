'use strict';
// Regras do leilão. Não sabe nada de internet: o server.js chama estas funções.

const { POSICOES, MODOS } = require('./jogadores.js');

const MOEDAS_INICIAIS = 100;
const MISTERIOSOS = 3;
const {
  Campeonato, TATICAS, TEMPO_TATICA_MS, LANCE_MS, PAUSA_QUARTO_MS, PAUSA_RODADA_MS,
} = require('./campeonato.js');

const PAUSA_VENDA_MS = 3500;
const INCREMENTOS = [1, 5, 10];
const RITMOS = {
  rapido: { nome: 'Rápido', inicial: 9000, lance: 5000 },
  normal: { nome: 'Normal', inicial: 13000, lance: 7000 },
  calmo: { nome: 'Calmo', inicial: 20000, lance: 11000 },
};
// "gasto" acima de 1 é bot mão-aberta; abaixo de 1, pão-duro.
const BOTS = [
  { nome: 'Dona Neide', gasto: 1.05 },
  { nome: 'Seu Valdir', gasto: 0.95 },
  { nome: 'Zé Mão de Vaca', gasto: 0.75 },
  { nome: 'Tia do Bolão', gasto: 1.2 },
  { nome: 'Juca Air Bola', gasto: 1.1 },
  { nome: 'Cleide da Cantina', gasto: 0.9 },
  { nome: 'Tonho Enterrada', gasto: 1.15 },
];

function embaralhar(lista, sorte) {
  const a = lista.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(sorte() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Divide a posição em craques, bons e medianos e tira um pouco de cada.
function sortearPosicao(jogadores, quantos, sorte) {
  const ordem = jogadores.slice().sort((a, b) => b.nota - a.nota);
  const t = Math.ceil(ordem.length / 3);
  const faixas = [ordem.slice(0, t), ordem.slice(t, 2 * t), ordem.slice(2 * t)]
    .map((f) => embaralhar(f, sorte));
  const escolhidos = [];
  for (let i = 0; escolhidos.length < quantos; i++) {
    const j = faixas[i % 3].pop();
    if (j) escolhidos.push(j);
  }
  return escolhidos;
}

function faixaDeNota(nota) {
  const min = Math.floor(nota / 5) * 5;
  return [min, min + 4];
}

class Partida {
  // participantes: [{ id, nome, bot, gasto }]
  constructor({ participantes, modo, ritmo, agora, mostrarNotas = true, formato = 'corridos', sorte = Math.random }) {
    this.sorte = sorte;
    this.modo = modo;
    this.ritmo = RITMOS[ritmo];
    this.mostrarNotas = mostrarNotas;
    this.formato = formato;
    this.velocidade = 1;
    this.times = participantes.map((p) => ({
      id: p.id,
      nome: p.nome,
      robo: !!p.bot,
      auto: p.auto ?? !!p.bot, // bot de verdade: também troca a tática sozinho
      tatica: p.tatica || 'equilibrada',
      pronto: false,
      gasto: p.gasto || 1,
      moedas: MOEDAS_INICIAIS,
      quinteto: Object.fromEntries(POSICOES.map((q) => [q.id, null])),
    }));
    this.sobras = [];
    this.historico = [];
    this.fase = 'leilao';
    this.indice = -1;
    this.lotes = this.montarLotes();
    this.proximoLote(agora);
  }

  montarLotes() {
    const n = this.times.length;
    const sorteados = POSICOES.flatMap((p) =>
      sortearPosicao(MODOS[this.modo].jogadores[p.id], n + 1, this.sorte));
    const lotes = embaralhar(sorteados, this.sorte)
      .map((jogador) => ({ jogador, misterio: false }));
    // Os n primeiros de cada posição sempre vão a leilão (o último pode ser
    // pulado), então os misteriosos saem deles.
    const vistos = {};
    const garantidos = lotes.filter(({ jogador }) => {
      vistos[jogador.pos] = (vistos[jogador.pos] || 0) + 1;
      return vistos[jogador.pos] <= n;
    });
    embaralhar(garantidos, this.sorte).slice(0, MISTERIOSOS)
      .forEach((lote) => { lote.misterio = true; });
    return lotes;
  }

  time(id) { return this.times.find((t) => t.id === id); }
  vagas(time) { return POSICOES.filter((p) => !time.quinteto[p.id]).length; }
  precisa(time) { return !time.quinteto[this.lote.jogador.pos]; }
  // Guarda 1 moeda para cada vaga que ainda falta depois desta.
  maximo(time) { return Math.max(0, time.moedas - Math.max(0, this.vagas(time) - 1)); }

  podeAgir(time) {
    return this.fase === 'leilao' && this.precisa(time) && !this.passaram.has(time.id)
      && this.lider !== time.id && this.maximo(time) > this.lance;
  }

  anotar(texto) {
    this.historico.unshift(texto);
    this.historico.length = Math.min(this.historico.length, 15);
  }

  proximoLote(agora) {
    this.venda = null;
    for (;;) {
      this.indice++;
      if (this.indice >= this.lotes.length) return this.encerrar(agora);
      this.lote = this.lotes[this.indice];
      if (this.times.some((t) => this.precisa(t))) break;
      this.sobras.push(this.lote); // ninguém precisa mais desta posição
    }
    this.fase = 'leilao';
    this.lance = 0;
    this.lider = null;
    this.passaram = new Set();
    this.marcarPrazo(agora, this.ritmo.inicial);
    this.agendarRobos(agora);
  }

  marcarPrazo(agora, duracao) {
    this.duracao = duracao;
    this.prazo = agora + duracao;
  }

  // Devolve null se deu certo, ou uma mensagem de erro.
  darLance(id, aumento, agora, loteVisto, lanceVisto) {
    const time = this.time(id);
    if (!time || this.fase !== 'leilao' || agora >= this.prazo) return 'O martelo já bateu.';
    if (loteVisto !== this.indice) return 'Esse jogador já saiu do leilão.';
    if (!INCREMENTOS.includes(aumento)) return 'Lance inválido.';
    if (!this.precisa(time)) return 'Você já tem jogador nessa posição.';
    if (this.passaram.has(id)) return 'Você já passou neste jogador.';
    if (this.lider === id) return 'O maior lance já é seu.';
    // Protege quem clicou no mesmo instante em que o preço mudou.
    if (lanceVisto !== this.lance) return `Alguém foi mais rápido! Agora está em ${this.lance}.`;
    const valor = this.lance + aumento;
    if (valor > this.maximo(time)) return 'Você precisa guardar 1 NBAzito para cada vaga que falta.';
    this.lance = valor;
    this.lider = id;
    this.marcarPrazo(agora, this.ritmo.lance);
    this.agendarRobos(agora);
    this.baterSeAcabou(agora);
    return null;
  }

  passar(id, agora, loteVisto) {
    const time = this.time(id);
    if (!time || this.fase !== 'leilao' || agora >= this.prazo) return 'O martelo já bateu.';
    if (loteVisto !== this.indice) return 'Esse jogador já saiu do leilão.';
    if (this.lider === id) return 'O maior lance é seu, não dá para passar.';
    if (!this.precisa(time)) return 'Você já tem jogador nessa posição.';
    this.passaram.add(id);
    this.baterSeAcabou(agora);
    return null;
  }

  baterSeAcabou(agora) {
    if (!this.times.some((t) => this.podeAgir(t))) this.baterMartelo(agora);
  }

  baterMartelo(agora) {
    const { lote } = this;
    const time = this.time(this.lider);
    if (time) {
      this.contratar(time, lote, this.lance);
      this.anotar(`${time.nome} levou ${lote.jogador.nome} por ${this.lance}`);
    } else {
      this.sobras.push(lote);
      this.anotar(lote.misterio
        ? 'Ninguém quis o jogador misterioso'
        : `Ninguém quis ${lote.jogador.nome}`);
    }
    this.venda = { comprador: this.lider, preco: this.lance };
    this.fase = 'vendido';
    this.marcarPrazo(agora, PAUSA_VENDA_MS);
  }

  contratar(time, lote, preco, sobra = false) {
    lote.vendido = true;
    time.moedas -= preco;
    const { nome, time: clube, nota, pos, estilos } = lote.jogador;
    time.quinteto[pos] = { nome, time: clube, nota, estilos, preco, sobra, misterio: lote.misterio };
  }

  // Vagas vazias recebem as sobras de menor nota, para não valer a pena passar
  // em tudo. Entre elas, quem tem mais moedas fica com a melhor.
  encerrar(agora) {
    const fila = embaralhar(this.times, this.sorte).sort((a, b) => b.moedas - a.moedas);
    for (const { id: pos } of POSICOES) {
      const precisam = fila.filter((t) => !t.quinteto[pos]);
      const livres = this.sobras.filter((l) => l.jogador.pos === pos)
        .sort((a, b) => a.jogador.nota - b.jogador.nota)
        .slice(0, precisam.length);
      for (const time of precisam) this.contratar(time, livres.pop(), 1, true);
    }
    this.lote = null;
    this.campeonato = new Campeonato(this.times, this.sorte, this.formato);
    for (const t of this.times) if (t.auto) t.tatica = this.campeonato.melhorTatica(t);
    this.fase = 'tatica';
    this.marcarPrazo(agora, TEMPO_TATICA_MS);
  }

  // ---- Tática e jogos ----
  mudarTatica(id, tatica) {
    if (this.fase === 'fim') return 'O campeonato já acabou.';
    if (!TATICAS.some((t) => t.id === tatica)) return 'Tática inválida.';
    this.time(id).tatica = tatica;
    return null;
  }

  // 1x, 2x ou 4x: vale para os jogos e as pausas entre eles.
  mudarVelocidade(velocidade, agora) {
    if (![1, 2, 4].includes(velocidade)) return 'Velocidade inválida.';
    if (['jogo', 'intervalo'].includes(this.fase)) {
      this.marcarPrazo(agora, Math.max(0, this.prazo - agora) * this.velocidade / velocidade);
    }
    this.velocidade = velocidade;
    return null;
  }

  confirmarTatica(id) {
    if (this.fase === 'tatica') this.time(id).pronto = true;
  }

  avancarCampeonato(agora) {
    if (this.fase === 'tatica') {
      if (agora < this.prazo && !this.times.every((t) => t.robo || t.pronto)) return false;
    } else if (agora < this.prazo) return false;
    if (this.fase === 'jogo') {
      const fim = this.campeonato.jogar();
      if (fim === 'rodada') {
        this.fase = 'intervalo';
        this.marcarPrazo(agora, PAUSA_RODADA_MS / this.velocidade);
      } else this.marcarPrazo(agora, (fim === 'quarto' ? PAUSA_QUARTO_MS : LANCE_MS) / this.velocidade);
      return true;
    }
    if (this.campeonato.proximaRodada()) {
      this.fase = 'jogo';
      this.marcarPrazo(agora, PAUSA_QUARTO_MS / this.velocidade);
    } else this.terminar();
    return true;
  }

  // Campeão: quem foi mais longe no mata-mata ou, sem ele, mais vitórias; depois saldo de pontos, soma das notas e moedas.
  terminar() {
    this.fase = 'fim';
    this.prazo = Infinity;
    const chave = (c) => [c.alcance, c.v, c.saldo, c.total, c.moedas];
    const comparar = (a, b) => chave(b).map((n, i) => n - chave(a)[i]).find((d) => d) || 0;
    this.classificacao = this.times
      .map((t) => ({ id: t.id, ...this.campeonato.tabela.get(t.id), alcance: this.campeonato.alcance.get(t.id), total: this.total(t), moedas: t.moedas }))
      .sort(comparar);
    this.classificacao.forEach((c, i, todos) => {
      c.lugar = i && comparar(todos[i - 1], c) === 0 ? todos[i - 1].lugar : i + 1;
    });
  }

  total(time) {
    return Object.values(time.quinteto).reduce((s, j) => s + (j ? j.nota : 0), 0);
  }

  // Chamado várias vezes por segundo. Devolve true se algo mudou.
  avancar(agora) {
    if (this.fase === 'fim') return false;
    if (this.campeonato) return this.avancarCampeonato(agora);
    if (agora >= this.prazo) {
      if (this.fase === 'leilao') this.baterMartelo(agora);
      else if (this.times.every((t) => this.vagas(t) === 0)) this.encerrar(agora);
      else this.proximoLote(agora);
      return true;
    }
    if (this.fase !== 'leilao') return false;
    for (const time of this.times) {
      if (time.robo && agora >= time.agirEm && this.podeAgir(time)) {
        this.jogarRobo(time, agora);
        return true;
      }
    }
    return false;
  }

  // ---- Bots ----
  assumirRobo(id, ligado, agora) {
    const time = this.time(id);
    time.robo = ligado;
    if (ligado && this.fase === 'leilao') this.agendarRobo(time, agora);
  }

  agendarRobos(agora) {
    this.times.forEach((t) => { if (t.robo) this.agendarRobo(t, agora); });
  }

  agendarRobo(time, agora) {
    const espera = 900 + this.sorte() * this.duracao * 0.35;
    time.agirEm = Math.min(agora + espera, Math.max(agora, this.prazo - 700));
    time.humor = 0.9 + this.sorte() * 0.2;
  }

  // Quanto o bot aceita pagar: nota, dinheiro e vagas que restam.
  limiteRobo(time) {
    const { jogador, misterio } = this.lote;
    // No misterioso o bot só conhece a faixa, igual às pessoas.
    const nota = misterio ? faixaDeNota(jogador.nota)[0] + 2 : jogador.nota;
    const notas = MODOS[this.modo].jogadores[jogador.pos].map((j) => j.nota);
    const min = Math.min(...notas);
    const qualidade = Math.min(1, Math.max(0, (nota - min) / (Math.max(...notas) - min)));
    const porVaga = time.moedas / this.vagas(time);
    let valor = porVaga * (0.15 + 2.1 * qualidade ** 1.6) * time.gasto * time.humor;
    // Fica mais disposto quando restam poucos jogadores para quem precisa.
    const restam = this.lotes.slice(this.indice).filter((l) => l.jogador.pos === jogador.pos).length;
    const querem = this.times.filter((t) => this.precisa(t)).length;
    if (restam <= querem) valor *= 1.2;
    return Math.min(this.maximo(time), Math.max(1, Math.round(valor)));
  }

  jogarRobo(time, agora) {
    const folga = this.limiteRobo(time) - this.lance;
    if (folga < 1) return this.passar(time.id, agora, this.indice);
    let aumento = 1;
    if (folga >= 20 && this.sorte() < 0.6) aumento = 10;
    else if (folga >= 8 && this.sorte() < 0.6) aumento = 5;
    return this.darLance(time.id, aumento, agora, this.indice, this.lance);
  }

  // ---- O que pode ir para o navegador ----
  // Com a nota escondida, nenhum número de nota sai daqui antes do fim da partida.
  get escondeNota() { return !this.mostrarNotas && this.fase !== 'fim'; }

  semNota(dados) {
    if (!this.escondeNota) return dados;
    const { nota, faixa, ...resto } = dados;
    return resto;
  }

  quintetoVisivel(quinteto) {
    return Object.fromEntries(Object.entries(quinteto).map(([pos, j]) => [pos, j && this.semNota(j)]));
  }

  loteVisivel() {
    const { jogador, misterio, vendido } = this.lote;
    const base = { numero: this.indice, pos: jogador.pos, misterio };
    // Nome, time e nota do misterioso só saem daqui depois da venda.
    if (misterio && !vendido) {
      return this.semNota({ ...base, letra: [...jogador.nome][0].toUpperCase(), faixa: faixaDeNota(jogador.nota) });
    }
    return this.semNota({ ...base, nome: jogador.nome, time: jogador.time, estilos: jogador.estilos, nota: jogador.nota });
  }

  visao(agora) {
    return {
      fase: this.fase,
      lote: this.lote && this.loteVisivel(),
      campeonato: this.campeonato ? this.campeonato.visao() : null,
      velocidade: this.velocidade,
      totalLotes: this.lotes.length,
      lance: this.lance,
      lider: this.lider,
      venda: this.venda,
      restaMs: this.fase === 'fim' ? 0 : Math.max(0, this.prazo - agora),
      duracaoMs: this.duracao,
      historico: this.historico,
      classificacao: this.classificacao || null,
      times: this.times.map((t) => ({
        id: t.id,
        moedas: t.moedas,
        maximo: this.maximo(t),
        quinteto: this.quintetoVisivel(t.quinteto),
        total: this.escondeNota ? null : this.total(t),
        passou: this.passaram.has(t.id),
        precisa: !!this.lote && this.precisa(t),
        // A tática dos outros só aparece quando os jogos começam.
        tatica: ['jogo', 'intervalo', 'fim'].includes(this.fase) ? t.tatica : null,
        pronto: t.pronto,
        podeAgir: this.podeAgir(t),
      })),
    };
  }
}

module.exports = { Partida, RITMOS, MODOS, POSICOES, BOTS };
