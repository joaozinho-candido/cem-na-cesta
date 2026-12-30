'use strict';
// Refaz as imagens dos bonequinhos. Precisa de "three" e "playwright" instalados
// (não fazem parte do jogo): npm i --no-save three@0.170 playwright
// Uso: node gerar.js             tudo
//      node gerar.js corpos      só os corpos
//      node gerar.js "Nome" ...  só estas pessoas
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { BONECOS, arquivoDe } = require('../../bonecos.js');

const SAIDA = path.join(__dirname, '..', '..', 'bonecos');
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
  const corpos = !pedidos.length || pedidos.includes('corpos');
  const nomes = pedidos.length ? pedidos.filter((p) => p !== 'corpos') : ['', ...Object.keys(BONECOS)];
  for (const nome of nomes) {
    const visual = (BONECOS[nome] || [0, 'curto', 'cru', '-']).slice(0, 5);
    visual[4] ||= '';
    // Mais ou menos dois em cada três saem sorrindo, sempre os mesmos.
    visual[5] = !BONECOS[nome] || [...nome].reduce((s, l) => s + l.codePointAt(0), 0) % 3 > 0;
    salvar(arquivoDe(nome), await pagina.evaluate((v) => fig.fazCabeca(v), visual));
  }
  if (corpos) {
    for (const pose of await pagina.evaluate(() => fig.poses)) {
      for (const camada of ['camisa', 'short', 'gola']) salvar(`corpo-${pose}-${camada}`, await pagina.evaluate((a) => fig.fazCorpo(...a), [4, pose, camada]));
      for (let tom = 0; tom <= 6; tom++) salvar(`corpo-${pose}-${tom}`, await pagina.evaluate((a) => fig.fazCorpo(...a), [tom, pose, 'pele']));
    }
  }
  await navegador.close();
  servidor.close();
})().catch((erro) => { console.error(erro); process.exit(1); });
