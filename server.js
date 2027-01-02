'use strict';
// Salas, conexões e página. As regras do leilão ficam no jogo.js.

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const zlib = require('node:zlib');
const { WebSocketServer } = require('ws');
const { Partida, RITMOS, MODOS, POSICOES, BOTS } = require('./jogo.js');
const { TIMES } = require('./jogadores.js');
const { BONECOS, MULHERES, arquivoDe } = require('./bonecos.js');
const { MEDIDAS } = require('./medidas.js');
const { TATICAS, ATAQUES, DEFESAS, ESTILOS, FORMATOS } = require('./campeonato.js');

const PORTA = Number(process.env.PORT) || 3000;
const MAX_LUGARES = 6;
const MIN_LUGARES = 2;
const MAX_SALAS = 500;
const TEMPO_FORA_MS = 12000; // depois disso um bot assume
const SALA_VAZIA_MS = 10 * 60 * 1000;
const LUGARES_ONLINE = 4;
const LIMITE_PRONTO_MS = Number(process.env.LIMITE_PRONTO_MS) || 60000;
const LETRAS = 'BCDFGHJKLMNPQRSTVWXZ'; // sem vogais, para não formar palavras

// Fotos livres dos jogadores. Só sai daqui o que está na lista de fotos.json.
const FOTOS = JSON.parse(fs.readFileSync(path.join(__dirname, 'fotos', 'fotos.json'), 'utf8'));
const imagens = new Map(FOTOS.map((f) => ['/fotos/' + f.arquivo, fs.readFileSync(path.join(__dirname, 'fotos', f.arquivo))]));
const listaFotos = JSON.stringify(Object.fromEntries(FOTOS.map((f) => [f.nome, [f.arquivo, f.autor, f.licenca]])));
// Cada boneco: tom de pele (escolhe o corpo) e arquivo da cabeça.
const listaBonecos = JSON.stringify(Object.fromEntries(Object.entries({ ...Object.fromEntries(Object.keys(MEDIDAS).map((n) => [n, ['0']])), ...BONECOS }).map(([nome, [tom]]) => [nome, [tom + (MULHERES.includes(nome) ? 'f' : ''), arquivoDe(nome), fs.existsSync(path.join(__dirname, 'bonecos', `${arquivoDe(nome)}-feliz.webp`)), MEDIDAS[nome]]])));
for (const pasta of ['bonecos', 'escudos']) {
  if (!fs.existsSync(path.join(__dirname, pasta))) continue;
  for (const arquivo of fs.readdirSync(path.join(__dirname, pasta))) {
    if (arquivo.endsWith('.webp')) imagens.set(`/${pasta}/${arquivo}`, fs.readFileSync(path.join(__dirname, pasta, arquivo)));
  }
}
// Os navegadores guardam as imagens por uma semana. A versão no endereço muda
// quando alguma imagem muda, para ninguém misturar imagem antiga com nova.
const versao = crypto.createHash('sha256');
for (const [nome, dados] of imagens) versao.update(nome).update(dados);
const pagina = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8').replaceAll('{{VERSAO}}', versao.digest('hex').slice(0, 10));
const esc = (s) => String(s || '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const creditos = `<!DOCTYPE html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Créditos das fotos: Cem na Cesta</title>
<style>body{font:17px/1.5 Barlow,Arial,sans-serif;max-width:760px;margin:0 auto;padding:24px 16px;color:#1d130d}li{margin:8px 0;overflow-wrap:anywhere}a{color:#a93f00}</style>
<h1>Créditos das fotos</h1><p>As fotos vêm da Wikimedia Commons, com licença livre. Foram recortadas e reduzidas para o jogo; cada recorte segue a mesma licença da foto original. Os jogadores e fotógrafos não têm ligação com o jogo.</p>
<ul>${FOTOS.map((f) => `<li><b>${esc(f.nome)}</b>: <a href="${esc(f.pagina)}">foto</a> de ${esc(f.autor)}, ${f.licencaUrl ? `<a href="${esc(f.licencaUrl)}">${esc(f.licenca)}</a>` : esc(f.licenca)}</li>`).join('')}</ul><p><a href="/">Voltar ao jogo</a></p></html>`;
const salas = new Map();

// Textos que não mudam saem compactados, e quem já tem a mesma versão não baixa de novo.
const textos = new Map([
  ['/', ['text/html', pagina]], ['/index.html', ['text/html', pagina]], ['/creditos', ['text/html', creditos]],
  ['/fotos.json', ['application/json', listaFotos]], ['/bonecos.json', ['application/json', listaBonecos]],
].map(([caminho, [tipo, texto]]) => [caminho, {
  tipo, marca: `W/"${crypto.createHash('sha256').update(texto).digest('hex').slice(0, 16)}"`,
  identity: Buffer.from(texto), gzip: zlib.gzipSync(texto, { level: 9 }), br: zlib.brotliCompressSync(texto, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 7 } }),
}]));
function responderTexto(req, res, { tipo, marca, ...corpos }) {
  const aceita = String(req.headers['accept-encoding'] || '').split(',').map((e) => e.trim()).filter((e) => !/;\s*q=0(\.0*)?$/.test(e)).map((e) => e.split(';')[0]);
  const como = ['br', 'gzip'].find((e) => aceita.includes(e)) || 'identity';
  const igual = String(req.headers['if-none-match'] || '').split(',').some((e) => e.trim().replace(/^W\//, '') === marca.slice(2));
  res.writeHead(igual ? 304 : 200, {
    'Content-Type': `${tipo}; charset=utf-8`, 'Cache-Control': 'no-cache', ETag: marca, Vary: 'Accept-Encoding',
    'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer',
    ...(!igual && { 'Content-Length': corpos[como].length, ...(como !== 'identity' && { 'Content-Encoding': como }) }),
  });
  res.end(igual || req.method === 'HEAD' ? undefined : corpos[como]);
}

const servidor = http.createServer((req, res) => {
  const caminho = req.url.split('?')[0];
  const responder = (status, tipo, corpo) => {
    res.writeHead(status, {
      'Content-Type': `${tipo}; charset=utf-8`,
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
    });
    res.end(req.method === 'HEAD' ? undefined : corpo);
  };
  if (req.method !== 'GET' && req.method !== 'HEAD') return responder(405, 'text/plain', 'Método não permitido');
  if (caminho === '/saude') return responder(200, 'application/json', '{"ok":true}');
  if (textos.has(caminho)) return responderTexto(req, res, textos.get(caminho));
  if (imagens.has(caminho)) {
    res.writeHead(200, { 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=604800', 'X-Content-Type-Options': 'nosniff' });
    return res.end(req.method === 'HEAD' ? undefined : imagens.get(caminho));
  }
  return responder(404, 'text/plain', 'Página não encontrada');
});

// ---- Salas ----
function novoCodigo() {
  for (;;) {
    let codigo = '';
    for (let i = 0; i < 4; i++) codigo += LETRAS[crypto.randomInt(LETRAS.length)];
    if (!salas.has(codigo)) return codigo;
  }
}

function limparNome(nome) {
  return typeof nome === 'string'
    ? [...nome.replace(/[\p{C}\s]+/gu, ' ').trim()].slice(0, 16).join('').trim()
    : '';
}

function nomeLivre(sala, nome) {
  const usados = new Set(sala.lugares.map((l) => l.nome.toLowerCase()));
  let livre = nome;
  for (let i = 2; usados.has(livre.toLowerCase()); i++) livre = `${nome} ${i}`;
  return livre;
}

// Cada time só pode ser de uma pessoa na sala e precisa ser do modo escolhido.
function timeLivre(sala, id, lugar) {
  return TIMES.some((t) => t.id === id && t.modos.includes(sala.modo)) && !sala.lugares.some((l) => l !== lugar && l.time === id);
}

function sortearTime(sala) {
  const livres = TIMES.filter((t) => timeLivre(sala, t.id));
  return livres[crypto.randomInt(livres.length)].id;
}

// Mudou o modo: cada um volta ao time que já tinha escolhido nele, fica com o atual ou recebe outro.
function acertarTimes(sala) {
  const antes = new Map(sala.lugares.map((l) => [l, l.time]));
  for (const l of sala.lugares) l.time = null;
  const pessoasPrimeiro = [...sala.lugares].sort((a, b) => a.bot - b.bot);
  for (const l of pessoasPrimeiro) {
    l.time = [l.preferidos[sala.modo], antes.get(l)].find((id) => id && timeLivre(sala, id)) || sortearTime(sala);
  }
}

function novoLugar(sala, dados) {
  const lugar = { id: sala.proximoId++, bot: false, gasto: 1, ws: null, saiuEm: null, ausente: false, tatica: 'equilibrada', ataque: ATAQUES[0].id, defesa: DEFESAS[0].id, ...dados };
  lugar.nome = nomeLivre(sala, lugar.nome);
  // Time pedido (o último que a pessoa usou) vale em todos os modos em que ele aparece.
  const pedido = TIMES.find((t) => t.id === lugar.time);
  lugar.preferidos = Object.fromEntries((pedido ? pedido.modos : []).map((m) => [m, pedido.id]));
  if (!timeLivre(sala, lugar.time)) {
    lugar.time = sortearTime(sala);
  }
  sala.lugares.push(lugar);
  return lugar;
}

function sentar(ws, sala, lugar) {
  if (lugar.ws && lugar.ws !== ws) {
    lugar.ws.lugar = null;
    enviar(lugar.ws, { t: 'fora', texto: 'Você abriu o jogo em outra aba.' });
    lugar.ws.close();
  }
  lugar.ws = ws;
  lugar.saiuEm = null;
  ws.sala = sala;
  ws.lugar = lugar;
  if (lugar.ausente) {
    lugar.ausente = false;
    if (sala.partida) sala.partida.assumirRobo(lugar.id, false, Date.now());
  }
  const dono = sala.lugares.find((l) => l.id === sala.dono);
  if (!sala.publica && (!dono || dono.ausente)) sala.dono = lugar.id;
  sala.vaziaDesde = null;
  enviar(ws, { t: 'entrou', codigo: sala.codigo, chave: lugar.chave, times: TIMES, taticas: TATICAS, ataques: ATAQUES, defesas: DEFESAS, estilos: ESTILOS, formatos: FORMATOS });
  transmitir(sala);
}

function marcarAusente(sala, lugar) {
  lugar.ausente = true;
  if (sala.partida) sala.partida.assumirRobo(lugar.id, true, Date.now());
  passarDono(sala);
}

function passarDono(sala) {
  if (sala.publica) return; // na partida online ninguém manda na sala
  const dono = sala.lugares.find((l) => l.id === sala.dono);
  if (dono && !dono.ausente) return;
  const novo = sala.lugares.find((l) => l.ws);
  if (novo) sala.dono = novo.id;
}

function desconectar(ws) {
  const { sala, lugar } = ws;
  if (!lugar || lugar.ws !== ws) return;
  ws.lugar = null;
  lugar.ws = null;
  lugar.saiuEm = Date.now();
  if (!sala.partida) lugar.pronto = false; // quem volta confirma de novo
  if (!sala.lugares.some((l) => l.ws)) sala.vaziaDesde = Date.now();
  transmitir(sala);
}

// ---- Mensagens ----
function enviar(ws, dados) {
  if (ws.readyState === 1) ws.send(JSON.stringify(dados));
}

function transmitir(sala) {
  const agora = Date.now();
  const estado = {
    t: 'estado',
    codigo: sala.codigo,
    dono: sala.dono,
    modo: sala.modo,
    ritmo: sala.ritmo,
    notas: sala.notas,
    formato: sala.formato,
    publica: !!sala.publica,
    comecaMs: sala.limite && !sala.partida ? Math.max(0, sala.limite - agora) : null,
    lugares: sala.lugares.map((l) => ({
      id: l.id, nome: l.nome, time: l.time, bot: l.bot, conectado: l.bot || !!l.ws, ausente: l.ausente, pronto: !!l.pronto,
    })),
    partida: sala.partida ? sala.partida.visao(agora) : null,
  };
  for (const l of sala.lugares) if (l.ws) enviar(l.ws, { ...estado, voce: l.id, tatica: l.tatica, ataque: l.ataque, defesa: l.defesa });
}

function novaSala(dados) {
  const sala = {
    codigo: novoCodigo(), lugares: [], proximoId: 1, dono: null,
    modo: 'nba', ritmo: 'normal', notas: true, formato: 'corridos', partida: null, vaziaDesde: null, ...dados,
  };
  salas.set(sala.codigo, sala);
  return sala;
}

function porBotNaSala(sala) {
  const usados = new Set(sala.lugares.map((l) => l.nome));
  const livres = BOTS.filter((b) => !usados.has(b.nome));
  novoLugar(sala, { ...livres[crypto.randomInt(livres.length)], bot: true });
}

// Na sala com amigos, o leilão só começa com todo mundo pronto. Quem está sozinho com bots não precisa.
function faltamProntos(sala) {
  const pessoas = sala.lugares.filter((l) => !l.bot && !l.ausente);
  return pessoas.length > 1 ? pessoas.filter((l) => !l.pronto) : [];
}

function iniciarPartida(sala) {
  sala.partida = new Partida({
    participantes: sala.lugares.map((l) => ({ id: l.id, nome: l.nome, bot: l.bot || l.ausente, auto: l.bot, tatica: l.tatica, ataque: l.ataque, defesa: l.defesa, gasto: l.gasto })),
    modo: sala.modo, ritmo: sala.ritmo, mostrarNotas: sala.notas, formato: sala.formato, agora: Date.now(),
  });
  for (const l of sala.lugares) l.pronto = false; // a próxima partida pede pronto de novo
}

// ---- Partida online ----
// Quem clica em "Jogar online" cai em uma sala pública do mesmo modo. Ela começa quando
// todos tocam em "Estou pronto", e os lugares que sobram ficam com bots. Depois do primeiro
// pronto, os outros têm um limite de tempo, para uma pessoa parada não travar a sala.
function conferirProntos(sala, agora) {
  const pessoas = sala.lugares.filter((l) => l.ws);
  if (!pessoas.some((l) => l.pronto)) { sala.limite = null; return false; }
  sala.limite ??= agora + LIMITE_PRONTO_MS;
  return pessoas.every((l) => l.pronto) || agora >= sala.limite;
}
// Quem acabou de chegar tem pelo menos 20 segundos.
function esperarNovato(sala) {
  if (sala.limite) sala.limite = Math.max(sala.limite, Date.now() + 20000);
}

function comecarOnline(sala) {
  // Quem saiu antes do começo não ocupa lugar.
  sala.lugares = sala.lugares.filter((l) => l.ws);
  while (sala.lugares.length < LUGARES_ONLINE) porBotNaSala(sala);
  iniciarPartida(sala);
  sala.partida.mudarVelocidade(2, Date.now());
}

const acoes = {
  online(ws, msg) {
    const nome = limparNome(msg.nome);
    if (!nome) return 'Digite seu nome.';
    const modo = Object.hasOwn(MODOS, msg.modo) ? msg.modo : 'nba';
    let sala = [...salas.values()].find((s) => s.publica && !s.partida && s.modo === modo
      && s.lugares.length < LUGARES_ONLINE && s.lugares.some((l) => l.ws));
    if (!sala) {
      if (salas.size >= MAX_SALAS) return 'Há salas demais abertas. Tente daqui a pouco.';
      sala = novaSala({ modo, publica: true, ritmo: 'rapido', formato: 'mata', limite: null });
    }
    const lugar = novoLugar(sala, { nome, time: msg.time, chave: crypto.randomUUID() });
    esperarNovato(sala);
    sentar(ws, sala, lugar);
  },

  criar(ws, msg) {
    const nome = limparNome(msg.nome);
    if (!nome) return 'Digite seu nome.';
    if (salas.size >= MAX_SALAS) return 'Há salas demais abertas. Tente daqui a pouco.';
    const sala = novaSala();
    sentar(ws, sala, novoLugar(sala, { nome, time: msg.time, chave: crypto.randomUUID() }));
  },

  entrar(ws, msg) {
    const sala = salas.get(String(msg.codigo || '').trim().toUpperCase());
    if (!sala) return enviar(ws, { t: 'fora', texto: 'Essa sala não existe ou já fechou.' });
    const antigo = msg.chave && sala.lugares.find((l) => l.chave === msg.chave);
    if (antigo) return void sentar(ws, sala, antigo);
    const recusar = (texto) => enviar(ws, { t: 'fora', texto });
    const nome = limparNome(msg.nome);
    if (!nome) return recusar('Digite seu nome para entrar.');
    if (sala.partida) return recusar('A partida já começou. Espere a próxima!');
    if (sala.lugares.length >= (sala.publica ? LUGARES_ONLINE : MAX_LUGARES)) return recusar('A sala está cheia.');
    const lugar = novoLugar(sala, { nome, time: msg.time, chave: crypto.randomUUID() });
    if (sala.publica) esperarNovato(sala);
    sentar(ws, sala, lugar);
  },
};

// Ações de quem já está sentado em uma sala.
const acoesSala = {
  oi() {},

  sair(ws, sala, lugar) {
    ws.lugar = null;
    lugar.ws = null;
    lugar.saiuEm = null;
    if (sala.partida) marcarAusente(sala, lugar);
    else {
      sala.lugares = sala.lugares.filter((l) => l !== lugar);
      passarDono(sala);
    }
    if (!sala.lugares.some((l) => l.ws)) sala.vaziaDesde = Date.now();
    transmitir(sala);
  },

  configurar(ws, sala, lugar, msg) {
    if (sala.dono !== lugar.id) return 'Só o dono da sala pode mudar isso.';
    if (sala.partida) return 'A partida já começou.';
    if (Object.hasOwn(MODOS, msg.modo) && msg.modo !== sala.modo) { sala.modo = msg.modo; acertarTimes(sala); }
    if (Object.hasOwn(RITMOS, msg.ritmo)) sala.ritmo = msg.ritmo;
    if (typeof msg.notas === 'boolean') sala.notas = msg.notas;
    if (FORMATOS.some((f) => f.id === msg.formato)) sala.formato = msg.formato;
    transmitir(sala);
  },

  escolherTime(ws, sala, lugar, msg) {
    if (sala.partida) return 'A partida já começou.';
    const time = TIMES.find((t) => t.id === msg.time);
    if (time && !time.modos.includes(sala.modo)) return 'Esse time não joga neste modo.';
    if (!timeLivre(sala, msg.time, lugar)) return 'Esse time já foi escolhido.';
    lugar.time = msg.time;
    lugar.preferidos[sala.modo] = msg.time;
    transmitir(sala);
  },

  // Cada um escolhe a sua, na sala, no leilão ou durante os jogos.
  tatica(ws, sala, lugar, msg) {
    if (!TATICAS.some((t) => t.id === msg.tatica)) return 'Tática inválida.';
    const erro = sala.partida ? sala.partida.mudarTatica(lugar.id, msg.tatica) : null;
    if (erro) return erro;
    lugar.tatica = msg.tatica;
    transmitir(sala);
  },

  formacao(ws, sala, lugar, msg) {
    const escolha = {};
    for (const [qual, lista] of [['ataque', ATAQUES], ['defesa', DEFESAS]]) {
      if (lista.some((f) => f.id === msg[qual])) escolha[qual] = msg[qual];
    }
    if (!escolha.ataque && !escolha.defesa) return 'Formação inválida.';
    const erro = sala.partida ? sala.partida.mudarFormacao(lugar.id, escolha) : null;
    if (erro) return erro;
    Object.assign(lugar, escolha);
    transmitir(sala);
  },

  mover(ws, sala, lugar, msg) {
    if (!sala.partida) return;
    const erro = sala.partida.mover(lugar.id, String(msg.pos));
    if (!erro) transmitir(sala);
    return erro;
  },

  // Troca o sexto homem com um titular da posição dele.
  usarBanco(ws, sala, lugar, msg) {
    if (!sala.partida) return;
    const erro = sala.partida.usarBanco(lugar.id, String(msg.pos));
    if (!erro) transmitir(sala);
    return erro;
  },

  velocidade(ws, sala, lugar, msg) {
    if (sala.dono !== lugar.id) return 'Só o dono da sala pode mudar a velocidade.';
    if (!sala.partida) return;
    const erro = sala.partida.mudarVelocidade(msg.velocidade, Date.now());
    if (!erro) transmitir(sala);
    return erro;
  },

  // Pede para pular a apresentação da final.
  pular(ws, sala, lugar) {
    if (!sala.partida) return;
    sala.partida.pularApresentacao(lugar.id, Date.now());
    transmitir(sala);
  },

  // Toque na barra do lance livre.
  livre(ws, sala, lugar, msg) {
    const erro = sala.partida?.lanceLivre(lugar.id, msg.n, msg.onde, Date.now());
    if (erro === null) transmitir(sala);
    return erro;
  },

  // Na sala, marca ou cancela o pronto. Antes dos jogos, confirma a tática.
  pronto(ws, sala, lugar, msg) {
    if (!sala.partida) {
      lugar.pronto = typeof msg.sim === 'boolean' ? msg.sim : !lugar.pronto;
      return void transmitir(sala);
    }
    if (msg.sim === false) return; // cancelou no instante em que a partida começou
    sala.partida.confirmarTatica(lugar.id);
    transmitir(sala);
  },

  porBot(ws, sala, lugar) {
    if (sala.dono !== lugar.id) return 'Só o dono da sala pode pôr bots.';
    if (sala.partida) return 'A partida já começou.';
    if (sala.lugares.length >= MAX_LUGARES) return 'A sala está cheia.';
    porBotNaSala(sala);
    transmitir(sala);
  },

  // Tira um bot, ou alguém que caiu e não voltou.
  tirar(ws, sala, lugar, msg) {
    if (sala.dono !== lugar.id) return 'Só o dono da sala pode tirar participantes.';
    if (sala.partida) return 'A partida já começou.';
    sala.lugares = sala.lugares.filter((l) => l.id !== msg.id || !(l.bot || l.ausente));
    transmitir(sala);
  },

  comecar(ws, sala, lugar) {
    if (sala.dono !== lugar.id) return 'Só o dono da sala pode começar.';
    if (sala.partida) return 'A partida já começou.';
    if (sala.lugares.length < MIN_LUGARES) return 'Precisa de pelo menos 2 participantes. Chame alguém ou ponha um bot.';
    const faltam = faltamProntos(sala);
    if (faltam.length) return `Falta ficar pronto: ${faltam.map((l) => l.nome).join(', ')}.`;
    iniciarPartida(sala);
    transmitir(sala);
  },

  denovo(ws, sala, lugar) {
    if (sala.dono !== lugar.id) return 'Só o dono da sala pode abrir outra partida.';
    if (!sala.partida || sala.partida.fase !== 'fim') return 'A partida ainda não acabou.';
    sala.partida = null;
    transmitir(sala);
  },

  lance(ws, sala, lugar, msg) {
    if (!sala.partida) return 'A partida não começou.';
    const erro = sala.partida.darLance(lugar.id, msg.aumento, Date.now(), msg.lote, msg.visto);
    if (!erro) transmitir(sala);
    return erro;
  },

  lanceTroca(ws, sala, lugar, msg) {
    if (!sala.partida) return 'A partida não começou.';
    const erro = sala.partida.lanceTroca(lugar.id, msg.lote, msg.aumento, msg.sai, Date.now(), msg.visto);
    if (!erro) transmitir(sala);
    return erro;
  },

  saidaTroca(ws, sala, lugar, msg) {
    if (!sala.partida) return 'A partida não começou.';
    const erro = sala.partida.mudarSaida(lugar.id, msg.lote, msg.sai, Date.now());
    if (!erro) transmitir(sala);
    return erro;
  },

  passarTroca(ws, sala, lugar, msg) {
    if (!sala.partida) return 'A partida não começou.';
    const erro = sala.partida.passarTroca(lugar.id, msg.lote, Date.now());
    if (!erro) transmitir(sala);
    return erro;
  },

  passar(ws, sala, lugar, msg) {
    if (!sala.partida) return 'A partida não começou.';
    const erro = sala.partida.passar(lugar.id, Date.now(), msg.lote);
    if (!erro) transmitir(sala);
    return erro;
  },
};

function receber(ws, dados) {
  // No máximo 20 mensagens por segundo de cada pessoa.
  const agora = Date.now();
  if (agora - ws.janela > 1000) { ws.janela = agora; ws.mensagens = 0; }
  if (++ws.mensagens > 20) return;
  let msg;
  try { msg = JSON.parse(dados); } catch { return; }
  if (!msg || typeof msg !== 'object') return;
  const grupo = ws.lugar ? acoesSala : acoes;
  if (!Object.hasOwn(grupo, msg.t)) return;
  const erro = ws.lugar ? grupo[msg.t](ws, ws.sala, ws.lugar, msg) : grupo[msg.t](ws, msg);
  if (typeof erro === 'string') enviar(ws, { t: 'aviso', texto: erro });
}

// As mensagens do jogo repetem quase tudo da anterior, então compactadas ficam bem menores.
// A janela e a memória são pequenas para caber muita gente no plano grátis.
const wss = new WebSocketServer({
  server: servidor,
  maxPayload: 2048,
  perMessageDeflate: { threshold: 200, serverMaxWindowBits: 14, clientNoContextTakeover: true, zlibDeflateOptions: { level: 6, memLevel: 7 } },
});
wss.on('connection', (ws) => {
  ws.vivo = true;
  ws.janela = 0;
  ws.mensagens = 0;
  ws.on('pong', () => { ws.vivo = true; });
  ws.on('message', (dados) => {
    ws.vivo = true;
    try { receber(ws, dados); } catch (erro) { console.error('Erro ao tratar mensagem:', erro); }
  });
  ws.on('close', () => desconectar(ws));
  ws.on('error', () => {});
});

// Percebe quem sumiu sem avisar (celular sem sinal, por exemplo).
setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.vivo) { ws.terminate(); continue; }
    ws.vivo = false;
    ws.ping();
  }
}, 5000);

// Relógio do jogo.
setInterval(() => {
  const agora = Date.now();
  for (const sala of salas.values()) {
    try {
      let mudou = false;
      for (const l of sala.lugares) {
        if (l.saiuEm && !l.ausente && agora - l.saiuEm >= TEMPO_FORA_MS) {
          marcarAusente(sala, l);
          mudou = true;
        }
      }
      if (sala.publica && !sala.partida) {
        const antes = sala.limite;
        if (conferirProntos(sala, agora)) { comecarOnline(sala); mudou = true; }
        if (sala.limite !== antes) mudou = true;
      }
      if (sala.partida && sala.partida.avancar(agora)) mudou = true;
      if (mudou) transmitir(sala);
      if (sala.vaziaDesde && agora - sala.vaziaDesde > SALA_VAZIA_MS) salas.delete(sala.codigo);
    } catch (erro) {
      console.error(`Erro na sala ${sala.codigo}:`, erro);
      salas.delete(sala.codigo);
      for (const l of sala.lugares) {
        if (l.ws) { l.ws.lugar = null; enviar(l.ws, { t: 'fora', texto: 'A sala teve um problema e fechou.' }); }
      }
    }
  }
}, 100);

servidor.listen(PORTA, () => {
  console.log(`Cem na Cesta no ar: http://localhost:${PORTA} (${POSICOES.length} posições, ${Object.keys(MODOS).length} modos)`);
});
process.on('SIGTERM', () => process.exit(0));
