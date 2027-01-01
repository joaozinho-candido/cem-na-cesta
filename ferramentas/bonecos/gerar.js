'use strict';
// Refaz as imagens dos bonequinhos. Precisa de "three" e "playwright" instalados
// (não fazem parte do jogo): npm i --no-save three@0.170 playwright
// Uso: node gerar.js             tudo
//      node gerar.js corpos      só os corpos (POSE=festa faz só essa pose)
//      node gerar.js costas      só as peças de costas, do lance livre
//      node gerar.js "Nome" ...  só estas pessoas
// FELIZ=1 faz só os rostos sorrindo.
// PARTE=0/4 faz só um quarto do trabalho, para rodar quatro de uma vez.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { BONECOS, MULHERES, arquivoDe } = require('../../bonecos.js');
const { tracosDe } = require('./tracos.js');

const SAIDA = process.env.SAIDA || path.join(__dirname, '..', '..', 'bonecos');
const TRES = path.dirname(path.dirname(require.resolve('three', { paths: [process.env.TRES || __dirname, __dirname] })));

(async () => {
  const servidor = http.createServer((req, res) => {
    const url = decodeURIComponent(req.url.split('?')[0]);
    const arquivo = url.startsWith('/node_modules/three/') ? path.join(TRES, path.normalize(url.slice(19))) : path.join(__dirname, path.basename(url));
    if (!fs.existsSync(arquivo)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': arquivo.endsWith('.js') ? 'text/javascript' : 'text/html' });
    res.end(fs.readFileSync(arquivo));
  }).listen(0, '127.0.0.1');
  await new Promise((ok) => servidor.on('listening', ok));
  const navegador = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const pagina = await navegador.newPage();
  await pagina.goto(`http://127.0.0.1:${servidor.address().port}/page.html`);
  await pagina.waitForFunction(() => window.fig);
  const salvar = (nome, dados) => fs.writeFileSync(path.join(SAIDA, `${nome}.webp`), Buffer.from(dados.split(',')[1], 'base64'));

  const pedidos = process.argv.slice(2);
  const corpos = (!pedidos.length && !process.env.FELIZ) || pedidos.includes('corpos');
  const nomes = pedidos.length ? pedidos.filter((p) => !['corpos', 'pecas', 'costas'].includes(p)) : ['', ...Object.keys(BONECOS)];
  const tarefas = nomes.map((nome) => async () => {
    const visual = (BONECOS[nome] || [0, 'curto', 'cru', '-']).slice(0, 5);
    visual[0] = Number(visual[0]);
    visual[4] ||= '';
    const tracos = { semente: [...nome].reduce((n, l) => (n * 33 + l.codePointAt(0)) % 2147483647, 11), ...tracosDe(nome, visual[0], visual[3]) };
    if (!process.env.FELIZ) {
      const vistas = await pagina.evaluate((a) => fig.fazCabeca(...a), [visual, tracos]);
      salvar(arquivoDe(nome), vistas.frente);
      salvar(`${arquivoDe(nome)}-lado`, vistas.lado);
    }
    // Quem é sério ou bravo ganha também um rosto sorrindo, para levantar o troféu.
    if (tracos.expr !== 'sorri') {
      const feliz = await pagina.evaluate((a) => fig.fazCabeca(...a), [visual, { ...tracos, expr: 'sorri', ang: Math.min(0, tracos.ang || 0) }, ['frente']]);
      salvar(`${arquivoDe(nome)}-feliz`, feliz.frente);
    }
  });
  // Peças soltas do corpo, para a animação esquelética.
  if (corpos || pedidos.includes('pecas') || pedidos.includes('costas')) {
    for (const [fem, costas] of [[false, true], [true, true], ...(pedidos.includes('costas') ? [] : [[false, false], [true, false]])]) {
      const fim = fem ? 'f' : '', folha = costas ? 'costas' : 'pecas';
      tarefas.push(async () => salvar(`${folha}-mascara${fim}`, await pagina.evaluate((a) => fig.fazPecas(...a), [0, fem, true, costas])));
      for (let tom = 0; tom <= 6; tom++) tarefas.push(async () => salvar(`${folha}-${tom}${fim}`, await pagina.evaluate((a) => fig.fazPecas(...a), [tom, fem, false, costas])));
    }
  }
  if (corpos) {
    const delas = new Set(MULHERES.map((n) => Number(BONECOS[n][0])));
    for (const pose of await pagina.evaluate(() => fig.poses)) {
      if (process.env.POSE && process.env.POSE !== pose) continue;
      for (const fem of [false, true]) {
        const fim = fem ? 'f' : '';
        tarefas.push(async () => salvar(`corpo-${pose}-mascara${fim}`, await pagina.evaluate((a) => fig.fazMascara(...a), [fem, pose])));
        for (let tom = 0; tom <= 6; tom++) {
          if (!fem || delas.has(tom)) tarefas.push(async () => salvar(`corpo-${pose}-${tom}${fim}`, await pagina.evaluate((a) => fig.fazCorpo(...a), [tom, fem, pose])));
        }
      }
    }
  }
  const [parte, partes] = (process.env.PARTE || '0/1').split('/').map(Number);
  for (const [i, tarefa] of tarefas.entries()) if (i % partes === parte) await tarefa();
  await navegador.close();
  servidor.close();
})().catch((erro) => { console.error(erro); process.exit(1); });
