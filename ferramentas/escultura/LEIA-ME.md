# Rostos em escultura digital

Faz as cabeças que o jogo usa em `bonecos/` (frente, `-lado`, `-feliz` e `-costas`). O jogo só precisa das
imagens prontas. Para refazer: Python 3.13 com `bpy`, `numpy`, `scipy` e `pillow`, e o MakeHuman
(https://github.com/makehumancommunity/makehuman) na pasta `repo/`, ao lado destes arquivos.
A cabeça de base e os ajustes de forma do MakeHuman são CC0 (uso livre).

- `lista.json`: pele, cabelo, cor, barba e faixa de cada pessoa (igual a `bonecos.js`).
- `marcas.txt`: o que cada rosto tem de próprio (formato, queixo, bochecha, nariz, boca, orelhas...).
- `todos.py`: transforma isso em medidas. `EXTRA` guarda os ajustes feitos olhando a foto.
- `cabeca.py`: monta pele, olhos, cabelo e barba.
- `lote.py saida 0 1 36`: refaz só a pessoa 36 (sem número, faz todas; `0 4` faz um quarto).
- `costas.py saida 0 1 36`: faz a cabeça vista de trás, usada no lance livre.
- `cor.py saida ../../bonecos`: leva as cabeças prontas para o jogo e aproxima a cor do rosto da cor do corpo.
- `queixo.py ../../bonecos`: limpa o cabelo embaixo do queixo de Hortência e Magic Paula (uma vez, depois de `cor.py`).

Os rostos antigos estão no ramo `rostos-antigos`.

`pescoco.py` esfuma a ponta do pescoço das cabeças novas, para encaixar no corpo. Rode uma vez só depois de refazer as cabeças: repetir corta demais. Os corpos e as peças do esqueleto saem de `ferramentas/bonecos/gerar.js` (`corpos`, `pecas` e `costas`).
