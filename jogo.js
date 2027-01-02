'use strict';
// Regras do leilão. Não sabe nada de internet: o server.js chama estas funções.

const { SEMPRE_DOURADOS } = require('./craques.js');
const { POSICOES, MODOS } = require('./jogadores.js');

const MOEDAS_INICIAIS = 100;
const MISTERIOSOS = 3;
const {
  Campeonato, TATICAS, ATAQUES, DEFESAS, TEMPO_TATICA_MS, PAUSA_QUARTO_MS, PAUSA_RODADA_MS, APRESENTACAO_MS,
  LANCE_LIVRE_MS, MIRA_MS, COMECO_DO_DESEMPATE, PAUSA_DO_EMPATE_MS,
} = require('./campeonato.js');

const PAUSA_VENDA_MS = 3500;
const PAUSA_TROCA_MS = 4500;
const RODADAS_TROCA = 3;
const JOGADORES_POR_TROCA = 3;
const BANCO = 'banco'; // no lugar de quem sai: ninguém sai, o jogador vira o sexto homem
const RITMOS = {
  rapido: { nome: 'Rápido', inicial: 9000, lance: 5000, troca: 25000 },
  normal: { nome: 'Normal', inicial: 13000, lance: 7000, troca: 35000 },
  calmo: { nome: 'Calmo', inicial: 20000, lance: 11000, troca: 50000 },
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
      ataque: p.ataque || ATAQUES[0].id,
      defesa: p.defesa || DEFESAS[0].id,
      pronto: false,
      gasto: p.gasto || 1,
      moedas: MOEDAS_INICIAIS,
      quinteto: Object.fromEntries(POSICOES.map((q) => [q.id, null])),
      sexto: null,
    }));
    this.sobras = [];
    this.historico = [];
    this.fase = 'leilao';
    this.apresentaAte = 0;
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
    // Na primeira metade do leilão quase todo jogador ainda cabe em alguém.
    const cedo = garantidos.filter((l) => lotes.indexOf(l) < lotes.length * 0.5);
    embaralhar(cedo, this.sorte).slice(0, MISTERIOSOS)
      .forEach((lote) => { lote.misterio = true; });
    return lotes;
  }

  time(id) { return this.times.find((t) => t.id === id); }
  vagas(time) { return POSICOES.filter((p) => !time.quinteto[p.id]).length; }
  precisa(time) { return !!this.encaixe(time, this.lote.jogador); }

  // Acha lugar para o jogador, mudando de posição quem já está no quinteto se
  // for preciso. Devolve [{ de, para }] na ordem de aplicar (de nulo é o jogador
  // novo), com o menor número de mudanças, ou null se não couber.
  encaixe(time, jogador) {
    const visto = new Set();
    let fila = jogador.posicoes.map((para) => [{ de: null, para }]);
    while (fila.length) {
      const proxima = [];
      for (const caminho of fila) {
        const { para } = caminho[0];
        if (visto.has(para)) continue;
        const dono = time.quinteto[para];
        if (!dono) return caminho;
        visto.add(para);
        for (const outra of dono.posicoes) if (outra !== para) proxima.push([{ de: para, para: outra }, ...caminho]);
      }
      fila = proxima;
    }
    return null;
  }

  // A pessoa muda alguém de posição. Se a outra vaga estiver ocupada, os dois trocam.
  mover(id, de) {
    if (this.campeonato && this.fase !== 'tatica') return 'Com os jogos rolando, não dá mais para trocar.';
    const { quinteto } = this.time(id);
    const jogador = Object.hasOwn(quinteto, de) && quinteto[de];
    if (!jogador) return 'Escolha um jogador do seu quinteto.';
    const para = jogador.posicoes.find((p) => p !== de);
    if (!para) return `${jogador.nome} só joga nesta posição.`;
    const outro = quinteto[para];
    if (outro && !outro.posicoes.includes(de)) return `${outro.nome} não joga na posição de ${jogador.nome}.`;
    quinteto[para] = jogador;
    quinteto[de] = outro;
    return null;
  }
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
      this.sobras.push(this.lote); // não cabe mais em nenhum quinteto
      if (this.lote.misterio) this.passarMisterio();
    }
    this.fase = 'leilao';
    this.lance = 0;
    this.lider = null;
    this.passaram = new Set();
    this.marcarPrazo(agora, this.ritmo.inicial);
    this.agendarRobos(agora);
  }

  // O misterioso pulado passa o mistério para um jogador que ainda vem.
  passarMisterio() {
    const [novo] = embaralhar(this.lotes.slice(this.indice + 1)
      .filter((l) => !l.misterio && this.times.some((t) => this.encaixe(t, l.jogador))), this.sorte);
    if (!novo) return;
    this.lote.misterio = false;
    novo.misterio = true;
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
    if (!Number.isInteger(aumento) || aumento < 1) return 'Lance inválido.';
    if (!this.precisa(time)) return 'Esse jogador não cabe no seu quinteto.';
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
    if (!this.precisa(time)) return 'Esse jogador não cabe no seu quinteto.';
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
    lote.revelado = true; // vendido ou não, agora todos veem quem era
    if (time) {
      this.contratar(time, lote, this.lance);
      this.anotar(`${time.nome} levou ${lote.jogador.nome} por ${this.lance}`);
    } else {
      this.sobras.push(lote);
      this.anotar(`Ninguém quis ${lote.jogador.nome}${lote.misterio ? ', que era o misterioso' : ''}`);
    }
    this.venda = { comprador: this.lider, preco: this.lance };
    this.fase = 'vendido';
    this.marcarPrazo(agora, PAUSA_VENDA_MS);
  }

  contratar(time, lote, preco, sobra = false) {
    lote.vendido = true;
    time.moedas -= preco;
    const { nome, time: clube, nota, posicoes, estilos } = lote.jogador;
    for (const { de, para } of this.encaixe(time, lote.jogador)) {
      if (de) time.quinteto[para] = time.quinteto[de];
      else time.quinteto[para] = { nome, time: clube, nota, posicoes, estilos, preco, sobra, misterio: lote.misterio };
    }
  }

  // Jogadores da posição que não foram sorteados, para o caso de faltar sobra.
  reservas(pos) {
    const usados = new Set(this.lotes.map((l) => l.jogador.nome));
    return MODOS[this.modo].jogadores[pos].filter((j) => !usados.has(j.nome))
      .sort((a, b) => a.nota - b.nota).map((jogador) => ({ jogador, misterio: false }));
  }

  // Vagas vazias recebem as sobras de menor nota, para não valer a pena passar
  // em tudo. Entre elas, quem tem mais moedas fica com a melhor.
  encerrar(agora) {
    const fila = embaralhar(this.times, this.sorte).sort((a, b) => b.moedas - a.moedas);
    for (const { id: pos } of POSICOES) {
      const precisam = fila.filter((t) => !t.quinteto[pos]);
      const livres = this.sobras.filter((l) => !l.vendido && l.jogador.posicoes.includes(pos))
        .sort((a, b) => a.jogador.nota - b.jogador.nota)
        .concat(this.reservas(pos))
        .slice(0, precisam.length)
        .sort((a, b) => a.jogador.nota - b.jogador.nota);
      for (const time of precisam) {
        const lote = livres.pop();
        // Aqui a vaga já está certa: ninguém muda de lugar.
        this.contratar(time, { ...lote, jogador: { ...lote.jogador, posicoes: [pos] } }, 1, true);
        lote.vendido = true;
        time.quinteto[pos].posicoes = lote.jogador.posicoes;
      }
    }
    this.lote = null;
    this.prepararTrocas(agora);
  }

  // ---- Trocas ----
  // Com os quintetos completos, 3 rodadas com 3 jogadores que não apareceram no
  // leilão, os três ao mesmo tempo. Quem leva escolhe quem sai do seu quinteto.
  prepararTrocas(agora) {
    const usados = new Set([...this.lotes.map((l) => l.jogador.nome),
      ...this.times.flatMap((t) => Object.values(t.quinteto).map((j) => j.nome))]);
    const ordem = embaralhar(POSICOES, this.sorte);
    // A posição muda a cada jogador, então os 3 de uma rodada nunca repetem.
    const novos = Array.from({ length: RODADAS_TROCA * JOGADORES_POR_TROCA }, (_, i) => {
      const livres = MODOS[this.modo].jogadores[ordem[i % ordem.length].id]
        .filter((j) => !usados.has(j.nome)).sort((a, b) => b.nota - a.nota);
      // Sai da metade de cima, para valer a pena trocar.
      const jogador = livres[Math.floor(this.sorte() * Math.ceil(livres.length / 2))];
      usados.add(jogador.nome);
      return jogador;
    });
    this.trocas = { rodada: 0, novos, lotes: [] };
    this.proximaTroca(agora);
  }

  proximaTroca(agora) {
    const { trocas } = this;
    if (trocas.rodada === RODADAS_TROCA || this.times.every((t) => t.moedas < 1)) return this.iniciarCampeonato(agora);
    const daqui = trocas.rodada++ * JOGADORES_POR_TROCA;
    trocas.lotes = trocas.novos.slice(daqui, daqui + JOGADORES_POR_TROCA).map((jogador, i) => ({
      numero: daqui + i, jogador, misterio: false, lance: 0, lider: null, sai: null,
      passaram: new Set(), robos: new Map(), fechado: false, duracao: this.ritmo.troca, prazo: agora + this.ritmo.troca,
    }));
    this.fase = 'trocas';
    this.marcarPrazo(agora, this.ritmo.troca);
  }

  // Outros jogadores desta rodada em que o time tem o maior lance.
  liderando(time, fora) { return this.trocas.lotes.filter((l) => l !== fora && !l.fechado && l.lider === time.id); }
  // As moedas já prometidas em outro lance não podem ser usadas de novo.
  maximoTroca(time, lote) { return time.moedas - this.liderando(time, lote).reduce((s, l) => s + l.lance, 0); }

  // Quem pode sair para este jogador entrar, sem deixar vaga vazia. Vale para
  // qualquer resultado dos outros lances que o time lidera nesta rodada.
  podemSair(time, lote) {
    const outros = this.liderando(time, lote);
    const combinacoes = outros.reduce((todas, l) => todas.concat(todas.map((c) => [...c, l])), [[]]);
    const direto = (pos) => (lote.jogador.posicoes.includes(pos) ? 0 : 1);
    const titulares = POSICOES.map((p) => p.id).sort((a, b) => direto(a) - direto(b)).map((pos) => time.quinteto[pos].nome);
    return [...titulares, time.sexto ? time.sexto.nome : BANCO]
      .filter((nome) => !outros.some((l) => l.sai === nome)
        && combinacoes.every((c) => this.cabemTodos(time, [...c, { jogador: lote.jogador, sai: nome }])));
  }

  cabemTodos(time, mudancas) {
    const copia = { quinteto: { ...time.quinteto }, sexto: time.sexto };
    return mudancas.every(({ jogador, sai }) => this.trocar(copia, sai, jogador));
  }

  // Tira um e põe o outro, mudando a posição de alguém se precisar.
  trocar(time, sai, jogador, novo = jogador) {
    if (sai === (time.sexto ? time.sexto.nome : BANCO)) { time.sexto = novo; return true; }
    const vaga = Object.keys(time.quinteto).find((pos) => time.quinteto[pos]?.nome === sai);
    if (!vaga) return false;
    time.quinteto[vaga] = null;
    const caminho = this.encaixe(time, jogador);
    if (!caminho) return false;
    for (const { de, para } of caminho) time.quinteto[para] = de ? time.quinteto[de] : novo;
    return true;
  }

  podeTrocar(time, lote) {
    return !lote.fechado && !lote.passaram.has(time.id) && lote.lider !== time.id
      && this.maximoTroca(time, lote) > lote.lance && this.podemSair(time, lote).length > 0;
  }

  loteDeTroca(numero) { return this.fase === 'trocas' ? this.trocas.lotes.find((l) => l.numero === numero) : null; }

  lanceTroca(id, numero, aumento, sai, agora, lanceVisto) {
    const time = this.time(id);
    const lote = this.loteDeTroca(numero);
    if (!lote || lote.fechado || agora >= lote.prazo) return 'O martelo já bateu.';
    if (!Number.isInteger(aumento) || aumento < 1) return 'Lance inválido.';
    if (lote.passaram.has(id)) return 'Você já passou neste jogador.';
    if (lote.lider === id) return 'O maior lance já é seu.';
    if (lanceVisto !== lote.lance) return `Alguém foi mais rápido! Agora está em ${lote.lance}.`;
    const valor = lote.lance + aumento;
    if (valor > this.maximoTroca(time, lote)) return 'Seus NBAzitos não cobrem este lance.';
    if (!this.podemSair(time, lote).includes(sai)) return 'Escolha outro jogador para sair.';
    Object.assign(lote, { lance: valor, lider: id, sai });
    lote.robos.clear();
    // Lance no finzinho devolve um pouco de tempo ao relógio.
    if (lote.prazo - agora < this.ritmo.lance) Object.assign(lote, { duracao: this.ritmo.lance, prazo: agora + this.ritmo.lance });
    return null;
  }

  // Quem lidera ainda pode mudar de ideia sobre quem sai.
  mudarSaida(id, numero, sai, agora) {
    const lote = this.loteDeTroca(numero);
    if (!lote || lote.fechado || agora >= lote.prazo) return 'O martelo já bateu.';
    if (lote.lider !== id) return null;
    if (!this.podemSair(this.time(id), lote).includes(sai)) return 'Escolha outro jogador para sair.';
    lote.sai = sai;
    return null;
  }

  passarTroca(id, numero, agora) {
    const lote = this.loteDeTroca(numero);
    if (!lote || lote.fechado || agora >= lote.prazo) return 'O martelo já bateu.';
    if (lote.lider === id) return 'O maior lance é seu, não dá para passar.';
    lote.passaram.add(id);
    return null;
  }

  fecharTroca(lote) {
    lote.fechado = true;
    const time = this.time(lote.lider);
    if (!time) return this.anotar(`Ninguém quis ${lote.jogador.nome} nas trocas`);
    const { nome, time: clube, nota, posicoes, estilos } = lote.jogador;
    this.trocar(time, lote.sai, lote.jogador, { nome, time: clube, nota, posicoes, estilos, preco: lote.lance, sobra: false, misterio: false });
    time.moedas -= lote.lance;
    this.anotar(lote.sai === BANCO ? `${time.nome} levou ${nome} para o banco, por ${lote.lance}` : `${time.nome} trocou ${lote.sai} por ${nome}, por ${lote.lance}`);
  }

  avancarTrocas(agora) {
    const { lotes } = this.trocas;
    if (lotes.every((l) => l.fechado)) {
      if (agora < this.prazo) return false;
      this.proximaTroca(agora);
      return true;
    }
    let mudou = false;
    for (const lote of lotes) {
      if (lote.fechado) continue;
      // Moeda presa em outro lance pode voltar, então só fecha antes da hora se
      // os outros passaram ou não têm moedas de jeito nenhum.
      const disputa = this.times.some((t) => t.id !== lote.lider && !lote.passaram.has(t.id) && t.moedas > lote.lance);
      if (agora >= lote.prazo || !disputa) { this.fecharTroca(lote); mudou = true; continue; }
      for (const time of this.times) {
        if (!time.robo || !this.podeTrocar(time, lote)) continue;
        if (!lote.robos.has(time.id)) lote.robos.set(time.id, Math.min(agora + 1200 + this.sorte() * lote.duracao * 0.3, Math.max(agora, lote.prazo - 700)));
        if (agora >= lote.robos.get(time.id)) { this.trocaRobo(time, lote, agora); mudou = true; break; }
      }
    }
    if (lotes.every((l) => l.fechado)) this.marcarPrazo(agora, PAUSA_TROCA_MS);
    return mudou;
  }

  // ---- Sexto homem ----
  // Posições em que o sexto homem pode virar titular agora.
  vagasDoBanco(time) {
    const livre = this.fase === 'tatica' || (this.fase === 'trocas' && !this.liderando(time).length);
    return livre && time.sexto ? time.sexto.posicoes.filter((pos) => time.quinteto[pos]) : [];
  }

  usarBanco(id, pos) {
    const time = this.time(id);
    if (!this.vagasDoBanco(time).includes(pos)) return 'Agora não dá para mexer no banco.';
    [time.quinteto[pos], time.sexto] = [time.sexto, time.quinteto[pos]];
    return null;
  }

  // Quem não comprou um sexto homem recebe, de graça, a sobra de menor nota.
  completarBancos() {
    const usados = new Set(this.times.flatMap((t) => [...Object.values(t.quinteto), t.sexto]).filter(Boolean).map((j) => j.nome));
    const pior = (lista) => lista.filter((j) => !usados.has(j.nome)).sort((a, b) => a.nota - b.nota);
    const fila = [...pior(this.sobras.map((l) => l.jogador)), ...pior(POSICOES.flatMap((p) => MODOS[this.modo].jogadores[p.id]))];
    for (const time of this.times.filter((t) => !t.sexto)) {
      const { nome, time: clube, nota, posicoes, estilos } = fila.find((j) => !usados.has(j.nome));
      usados.add(nome);
      time.sexto = { nome, time: clube, nota, posicoes, estilos, preco: 0, sobra: true, misterio: false };
    }
    // O bot põe o reserva de titular quando ele é melhor.
    for (const time of this.times.filter((t) => t.auto)) {
      const pos = time.sexto.posicoes.slice().sort((a, b) => time.quinteto[a].nota - time.quinteto[b].nota)[0];
      if (time.quinteto[pos].nota < time.sexto.nota) [time.quinteto[pos], time.sexto] = [time.sexto, time.quinteto[pos]];
    }
  }

  // O bot tira o pior que puder e paga conforme o quanto melhora.
  trocaRobo(time, lote, agora) {
    // Banco vazio vale como um reserva fraco; e o banco pesa menos que o quinteto.
    const notaDe = (nome) => (nome === BANCO ? 76 : [...Object.values(time.quinteto), time.sexto].find((j) => j?.nome === nome).nota);
    const doBanco = time.sexto ? time.sexto.nome : BANCO;
    // Com o banco vazio ninguém precisa sair: depois o reserva pode virar titular.
    const viraTitular = time.sexto ? 0 : lote.jogador.nota - Math.min(...lote.jogador.posicoes.map((pos) => time.quinteto[pos].nota));
    const ganho = (nome) => (nome === doBanco ? Math.max(viraTitular, (lote.jogador.nota - notaDe(nome)) * 0.4) : lote.jogador.nota - notaDe(nome));
    const sai = this.podemSair(time, lote).sort((a, b) => ganho(b) - ganho(a))[0];
    const melhora = ganho(sai);
    const parte = [0.6, 0.8, 1][this.trocas.rodada - 1]; // guarda um pouco para as próximas
    const limite = melhora < 1 ? 0 : Math.min(this.maximoTroca(time, lote),
      Math.max(1, Math.round(time.moedas * parte * Math.min(1, melhora / 10) * time.gasto * (0.85 + this.sorte() * 0.3))));
    const folga = limite - lote.lance;
    if (folga < 1) return this.passarTroca(time.id, lote.numero, agora);
    const aumento = folga >= 20 && this.sorte() < 0.5 ? 10 : folga >= 8 && this.sorte() < 0.5 ? 5 : 1;
    return this.lanceTroca(time.id, lote.numero, aumento, sai, agora, lote.lance);
  }

  visaoTrocas(agora) {
    if (this.fase !== 'trocas') return null;
    return {
      rodada: this.trocas.rodada,
      rodadas: RODADAS_TROCA,
      lotes: this.trocas.lotes.map((l) => this.semNota({
        numero: l.numero, nome: l.jogador.nome, time: l.jogador.time, posicoes: l.jogador.posicoes, estilos: l.jogador.estilos, nota: l.jogador.nota, dourado: SEMPRE_DOURADOS.has(l.jogador.nome),
        lance: l.lance, lider: l.lider, sai: l.lider && l.sai, fechado: l.fechado, passaram: [...l.passaram],
        restaMs: l.fechado ? 0 : Math.max(0, l.prazo - agora), duracaoMs: l.duracao,
      })),
    };
  }

  iniciarCampeonato(agora) {
    this.completarBancos();
    this.campeonato = new Campeonato(this.times, this.sorte, this.formato);
    this.campeonato.todosDourados = this.modo === 'lendas';
    for (const t of this.times) if (t.auto) this.campeonato.armarRobo(t);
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

  mudarFormacao(id, { ataque, defesa }) {
    if (this.fase === 'fim') return 'O campeonato já acabou.';
    const time = this.time(id);
    if (ataque) time.ataque = ataque;
    if (defesa) time.defesa = defesa;
    return null;
  }

  // 1x, 2x ou 4x: vale para os jogos e as pausas entre eles.
  mudarVelocidade(velocidade, agora) {
    if (![1, 2, 4].includes(velocidade)) return 'Velocidade inválida.';
    const novo = (prazo) => agora + Math.max(0, prazo - agora) * this.velocidade / velocidade;
    if (this.fase === 'intervalo') this.prazo = novo(this.prazo);
    if (this.fase === 'jogo' && agora >= this.apresentaAte) for (const jogo of this.campeonato.jogos) if (!jogo.cobranca) jogo.prazo = novo(jogo.prazo);
    this.velocidade = velocidade;
    return null;
  }

  // Barra do lance livre: n é qual das duas cobranças, para um toque atrasado não valer na outra.
  lanceLivre(id, n, onde, agora) {
    const jogo = this.fase === 'jogo' && this.campeonato.jogos.find((j) => j.cobranca?.time.id === id);
    if (!jogo || jogo.cobranca.vez !== n) return;
    if (typeof onde !== 'number' || !(onde >= 0 && onde <= 1)) return 'Lance livre inválido.';
    this.campeonato.cobrar(jogo, onde);
    this.esperarCobranca(jogo, agora);
    return null;
  }

  // A animação segue a velocidade do jogo, mas o tempo para mirar é sempre o mesmo.
  esperarCobranca(jogo, agora, comeco = false) {
    const falta = !!jogo.cobranca;
    const parte = comeco ? 0.43 - (jogo.jogada.disputa ? COMECO_DO_DESEMPATE - 0.33 : 0) : falta ? 0.33 : 0.25; // pedaço da animação até a próxima parada
    jogo.prazo = agora + LANCE_LIVRE_MS * parte / this.velocidade + (falta ? MIRA_MS + 700 : 400);
  }

  confirmarTatica(id) {
    if (this.fase === 'tatica') this.time(id).pronto = true;
  }

  avancarCampeonato(agora) {
    if (this.fase === 'tatica') {
      if (agora < this.prazo && !this.times.every((t) => t.robo || t.pronto)) return false;
    } else if (this.fase === 'jogo') return this.avancarJogos(agora);
    else if (agora < this.prazo) return false;
    if (this.campeonato.proximaRodada()) {
      this.fase = 'jogo';
      // A final abre com a apresentação dos dois times; a velocidade não mexe nela.
      const { serie } = this.campeonato;
      const abertura = serie && !serie.va && !serie.vb ? APRESENTACAO_MS : 0;
      this.apresentaAte = agora + abertura;
      for (const t of this.times) t.pulou = false;
      for (const jogo of this.campeonato.jogos) jogo.prazo = agora + abertura + PAUSA_QUARTO_MS / this.velocidade;
    } else this.terminar();
    return true;
  }

  pularApresentacao(id, agora) {
    if (agora < this.apresentaAte) this.time(id).pulou = true;
  }

  // Cada jogo anda sozinho; a rodada fecha quando o último acaba.
  avancarJogos(agora) {
    const { jogos } = this.campeonato;
    if (agora < this.apresentaAte) {
      // Só acaba antes da hora quando todas as pessoas pedem para pular.
      if (!this.times.every((t) => t.robo || t.pulou)) return false;
      this.apresentaAte = agora;
      for (const jogo of jogos) jogo.prazo = agora + PAUSA_QUARTO_MS / this.velocidade;
      return true;
    }
    let mudou = false;
    for (const jogo of jogos) {
      if (jogo.acabou || agora < jogo.prazo) continue;
      mudou = true;
      if (jogo.cobranca) { // ninguém tocou na barra: o jogador cobra sozinho
        this.campeonato.cobrar(jogo);
        this.esperarCobranca(jogo, agora);
        continue;
      }
      const fim = this.campeonato.jogar(jogo);
      if (jogo.cobranca) this.esperarCobranca(jogo, agora, true);
      else jogo.prazo = agora + Math.max(fim === 'quarto' ? PAUSA_QUARTO_MS : fim === 'empate' ? PAUSA_DO_EMPATE_MS + (jogo.jogada?.lento && !jogo.jogada.perdeu ? 2000 : 0) : 0, this.campeonato.duracaoDoLance(jogo)) / this.velocidade;
    }
    if (jogos.every((j) => j.acabou)) {
      this.campeonato.fecharRodada();
      this.fase = 'intervalo';
      this.marcarPrazo(agora, PAUSA_RODADA_MS / this.velocidade);
    }
    return mudou;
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
    if (this.fase === 'trocas') return this.avancarTrocas(agora);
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
    const restam = this.lotes.slice(this.indice).filter((l) => l.jogador.posicoes.some((p) => jogador.posicoes.includes(p))).length;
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
    const { jogador, misterio, revelado } = this.lote;
    const base = { numero: this.indice, pos: jogador.pos, posicoes: jogador.posicoes, misterio };
    // Nome, time e nota do misterioso só saem daqui depois da martelada.
    if (misterio && !revelado) {
      return this.semNota({ ...base, letra: [...jogador.nome][0].toUpperCase(), faixa: faixaDeNota(jogador.nota) });
    }
    return this.semNota({ ...base, nome: jogador.nome, time: jogador.time, estilos: jogador.estilos, nota: jogador.nota, dourado: SEMPRE_DOURADOS.has(jogador.nome) });
  }

  visao(agora) {
    return {
      fase: this.fase,
      lote: this.lote && this.loteVisivel(),
      campeonato: this.campeonato ? this.campeonato.visao() : null,
      trocas: this.visaoTrocas(agora),
      velocidade: this.velocidade,
      totalLotes: this.lotes.length,
      lance: this.lance,
      lider: this.lider,
      venda: this.venda,
      restaMs: this.fase === 'fim' ? 0 : Math.max(0, this.prazo - agora),
      duracaoMs: this.duracao,
      apresentaMs: Math.max(0, this.apresentaAte - agora),
      apresentaDe: APRESENTACAO_MS,
      historico: this.historico,
      classificacao: this.classificacao || null,
      times: this.times.map((t) => ({
        id: t.id,
        moedas: t.moedas,
        maximo: this.maximo(t),
        quinteto: this.quintetoVisivel(t.quinteto),
        sexto: t.sexto && this.semNota(t.sexto),
        vagasDoBanco: this.vagasDoBanco(t),
        total: this.escondeNota ? null : this.total(t),
        passou: this.passaram.has(t.id),
        precisa: !!this.lote && this.precisa(t),
        // Quem mudaria de posição para este jogador caber.
        mudancas: (this.fase === 'leilao' && this.encaixe(t, this.lote.jogador) || [])
          .filter((m) => m.de).map((m) => ({ nome: t.quinteto[m.de].nome, para: m.para })),
        // A tática dos outros só aparece quando os jogos começam.
        ...(['jogo', 'intervalo', 'fim'].includes(this.fase)
          ? { tatica: t.tatica, ataque: t.ataque, defesa: t.defesa } : { tatica: null, ataque: null, defesa: null }),
        pronto: t.pronto,
        pulou: !!t.pulou,
        trocas: this.fase === 'trocas' ? this.trocas.lotes.map((l) => ({
          pode: this.podeTrocar(t, l), maximo: this.maximoTroca(t, l), saidas: l.fechado ? [] : this.podemSair(t, l),
        })) : null,
        podeAgir: this.podeAgir(t),
      })),
    };
  }
}

module.exports = { Partida, RITMOS, MODOS, POSICOES, BOTS };
