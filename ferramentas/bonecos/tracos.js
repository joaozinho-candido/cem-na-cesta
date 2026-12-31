'use strict';
// Traços do rosto de cada pessoa, só para gerar as imagens. 1 é o normal.
// larg: largura | mand: mandíbula | queixo | nw: nariz largo | nl: nariz comprido | labio | olho
// sob: sobrancelha | ang: sobrancelha inclinada | ruga | bochecha | testa | iris: cor do olho
// expr: serio, sorri ou bravo. Quem não está aqui ganha traços sorteados pelo nome, sempre os mesmos.
const mulher = { larg: 0.9, mand: 0.74, queixo: 0.94, nw: 0.88, fem: 1, ruga: 0, bochecha: 0.95, olho: 1.14, expr: 'sorri', sob: 0.65, ang: -0.03, cilios: 1, corLabio: '#c0605a' };
const TRACOS = {
  'LeBron James': { larg: 1.02, mand: 1.08, nw: 1.35, labio: 1.15, testa: 1.03, expr: 'serio', ang: -0.02, sob: 1.05, ruga: 0.8 },
  'Stephen Curry': { larg: 0.95, mand: 0.88, queixo: 0.9, nw: 1.05, expr: 'sorri', sob: 0.95, iris: '#6a4a24' },
  'Nikola Jokić': { larg: 1.06, mand: 1.12, nw: 1.12, nl: 1.15, labio: 0.72, expr: 'serio', sob: 0.9, bochecha: 1.1, iris: '#5a6a60' },
  'Joel Embiid': { larg: 1.03, mand: 1.05, nw: 1.45, labio: 1.35, expr: 'bravo', ang: 0.1, sob: 1.2 },
  'Michael Jordan': { larg: 0.97, mand: 0.95, nw: 1.3, labio: 1.1, expr: 'sorri', sob: 0.8, ruga: 0.7 },
  'Kevin Durant': { larg: 0.92, mand: 0.88, queixo: 1.06, nw: 1.25, labio: 1.15, expr: 'serio', sob: 0.8 },
  'James Harden': { larg: 1.04, mand: 1.08, nw: 1.25, labio: 1.1, expr: 'serio', sob: 1.1 },
  'Kyrie Irving': { larg: 0.98, mand: 0.92, nw: 1.2, expr: 'sorri', sob: 1.15 },
  'Luka Dončić': { larg: 1.05, mand: 1.02, nw: 1.05, labio: 0.85, bochecha: 1.12, expr: 'sorri', sob: 0.95 },
  'Shai Gilgeous-Alexander': { larg: 0.93, mand: 0.88, queixo: 1.04, nw: 1.15, labio: 1.1, expr: 'serio', bochecha: 1.08 },
  'Giannis Antetokounmpo': { larg: 0.96, mand: 0.98, queixo: 1.08, nw: 1.35, nl: 1.08, labio: 1.2, expr: 'bravo', ang: 0.06 },
  'Victor Wembanyama': { larg: 0.9, mand: 0.86, queixo: 1.1, nw: 1.1, nl: 1.12, labio: 1.05, expr: 'serio' },
  'Anthony Davis': { larg: 0.97, mand: 0.95, nw: 1.3, labio: 1.15, expr: 'serio', sob: 1.6, ang: 0.04 },
  'Kawhi Leonard': { larg: 0.98, mand: 1.0, nw: 1.3, labio: 1.05, expr: 'serio', sob: 0.95 },
  'Jayson Tatum': { larg: 0.95, mand: 0.9, nw: 1.15, labio: 1.1, expr: 'serio' },
  'Anthony Edwards': { larg: 0.98, mand: 0.96, nw: 1.3, labio: 1.15, expr: 'sorri' },
  'Kobe Bryant': { larg: 0.95, mand: 0.9, nw: 1.2, labio: 1.05, expr: 'bravo', ang: 0.05 },
  "Shaquille O'Neal": { larg: 1.1, mand: 1.14, nw: 1.45, labio: 1.2, bochecha: 1.12, expr: 'sorri' },
  'Magic Johnson': { larg: 1.03, mand: 1.0, nw: 1.3, labio: 1.1, bochecha: 1.12, expr: 'sorri', sob: 0.85 },
  'Larry Bird': { larg: 0.96, mand: 0.95, queixo: 1.08, nw: 0.95, nl: 1.2, labio: 0.7, expr: 'serio', sob: 0.7, iris: '#5b7f93' },
  'Oscar Schmidt': { larg: 0.98, mand: 1.0, queixo: 1.05, nw: 1.0, nl: 1.15, labio: 0.8, expr: 'sorri', sob: 1.15 },
  'Dirk Nowitzki': { larg: 0.95, mand: 0.96, queixo: 1.06, nw: 0.98, nl: 1.18, labio: 0.75, expr: 'serio', sob: 0.8, iris: '#5b7f93' },
  'Tim Duncan': { larg: 0.95, mand: 0.92, queixo: 1.06, nw: 1.2, olho: 1.12, expr: 'serio' },
  'Dennis Rodman': { larg: 0.95, mand: 0.9, nw: 1.2, labio: 1.1, bochecha: 1.1, expr: 'bravo', ang: 0.08 },
  'Charles Barkley': { larg: 1.1, mand: 1.12, nw: 1.35, bochecha: 1.12, expr: 'bravo', ang: 0.05 },
  'Yao Ming': { larg: 1.04, mand: 1.06, queixo: 1.08, nw: 1.1, olho: 0.9, expr: 'sorri', sob: 0.95 },
  'Manu Ginóbili': { larg: 0.95, mand: 0.94, nw: 1.1, nl: 1.28, labio: 0.8, expr: 'serio', sob: 1.1 },
  'Zion Williamson': { larg: 1.08, mand: 1.1, nw: 1.4, labio: 1.2, bochecha: 1.12, expr: 'sorri' },
  Hortência: mulher,
  'Magic Paula': { ...mulher, larg: 0.93, nw: 0.95, corLabio: '#b5564f' },
  'Janeth Arcain': { ...mulher, nw: 1.08, labio: 1.08, corLabio: '#8a3f3a' },
  'Diana Taurasi': { ...mulher, mand: 0.82, nl: 1.08, expr: 'serio', sob: 0.8 },
  'Lisa Leslie': { ...mulher, nw: 1.05, labio: 1.12, corLabio: '#7d2f30' },
};

// Traços marcantes que valem por cima do sorteio.
const AJUSTES = {
  'Larry Taylor': { expr: 'serio', labio: 1.1 }, 'Fúlvio de Assis': { expr: 'sorri', larg: 0.92, mand: 0.9, nl: 1.1 }, 'Dontrell Brite': { expr: 'serio' },
  'Franco Balbi': { expr: 'serio', sob: 1.2 }, Valtinho: { expr: 'sorri', larg: 1.04 }, 'Ricardo Fischer': { expr: 'sorri', nl: 1.12 }, Nezinho: { expr: 'sorri', olho: 1.08 },
  Elinho: { expr: 'serio', larg: 0.94 }, 'Davi Rossetto': { expr: 'serio', mand: 1.04 }, 'Alexey Borges': { expr: 'serio', sob: 1.2 }, 'Henrique Coelho': { expr: 'sorri', sob: 1.2 },
  'Felipe Ruivo': { expr: 'serio', larg: 1.02 }, 'Cauê Verzola': { expr: 'serio', nw: 1.15, nl: 1.12 }, 'Marcelinho Machado': { expr: 'sorri', nl: 1.14, larg: 0.93, iris: '#6f8a86' },
  'Vítor Benite': { expr: 'sorri', larg: 0.93, sob: 1.25 }, 'Elyjah Clark': { expr: 'sorri' }, 'Anthony Harris': { expr: 'serio', labio: 1.2 }, 'Corderro Bennett': { expr: 'serio' },
  'Duda Machado': { expr: 'sorri', nl: 1.12, larg: 0.95 }, 'Reynan Gabriel': { expr: 'serio', ang: 0.06, sob: 1.2 }, Gemadinha: { expr: 'serio', sob: 1.2 }, 'Didi Louzada': { expr: 'serio', labio: 1.2 },
  'Gui Deodato': { expr: 'sorri' }, 'Danilo Fuzaro': { expr: 'serio' }, Betinho: { expr: 'serio', iris: '#6f7f70', larg: 0.94 }, 'Gui Abreu': { expr: 'sorri', sob: 1.15 }, 'Derick Machado': { expr: 'sorri', larg: 1.04 },
  'Yuri Neptune': { expr: 'sorri', sob: 1.2 }, 'Lucas Dias': { expr: 'serio' }, 'Tyrone Curnell': { expr: 'sorri', larg: 1.06 }, 'Rafael Mineiro': { expr: 'serio', larg: 0.93, nl: 1.12 },
  'Lucas Siewert': { expr: 'serio', iris: '#5b7f93' }, 'David Nesbitt': { expr: 'serio' }, 'Jeremy Hollowell': { expr: 'serio' }, 'Rafael Paulichi': { expr: 'sorri', sob: 1.25 }, 'Wesley Castro': { expr: 'serio', sob: 1.25, larg: 1.05 },
  'Rafael Rachel': { expr: 'serio', sob: 1.2 }, 'Léo Cravero': { expr: 'sorri' }, 'Lucas Mariano': { expr: 'bravo', ang: 0.03, sob: 1.2 }, Andrezão: { expr: 'serio', sob: 1.3 }, 'Paulo Scheuer': { expr: 'serio', larg: 0.92, sob: 1.15 },
  'Dikembe André': { expr: 'serio' }, 'Luis Santos': { expr: 'sorri' }, Maique: { expr: 'sorri', larg: 1.06 }, 'Matheus Bonfim': { expr: 'sorri', nl: 1.12, larg: 0.93 }, 'Ubiratan Maciel': { expr: 'serio', nl: 1.15, larg: 0.93, ruga: 0.8 },
};

function tracosDe(nome, tom, barba) {
  if (TRACOS[nome]) return TRACOS[nome];
  if (!tom) return { expr: 'serio', ruga: 0 };
  let s = [...nome].reduce((n, l) => (n * 31 + l.codePointAt(0)) % 2147483647, 7);
  const entre = (a, b) => { s = (s * 16807) % 2147483647; return a + (b - a) * (s / 2147483647); };
  entre(0, 1);
  const cara = entre(0, 1);
  return {
    larg: entre(0.92, 1.07), mand: entre(0.86, 1.08), queixo: entre(0.92, 1.08), nw: entre(0.98, 1.12) + tom * 0.035, nl: entre(0.92, 1.14),
    labio: entre(0.75, 0.95) + tom * 0.05, olho: entre(0.94, 1.08), sob: entre(0.8, 1.2), ang: entre(-0.03, 0.05), ruga: barba === '-' ? 0.2 : entre(0.3, 0.8),
    bochecha: entre(0.94, 1.1), expr: cara < 0.5 ? 'sorri' : cara < 0.85 ? 'serio' : 'bravo',
    ...AJUSTES[nome],
  };
}
module.exports = { tracosDe };
