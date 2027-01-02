# Cem na Cesta 🏀

Leilão de basquete em tempo real. Cada pessoa tem 100 NBAzitos para montar um
quinteto. Ganha quem somar a maior nota.

## Colocar na internet (Render, grátis)

1. Crie uma conta em https://github.com e um repositório novo.
2. No repositório, clique em **Add file > Upload files** e envie todos os
   arquivos desta pasta, **menos** a pasta `node_modules`.
3. Crie uma conta em https://render.com, de preferência entrando com o GitHub.
4. No Render, clique em **New > Blueprint** e escolha o repositório. Ele lê o
   arquivo `render.yaml` e já preenche tudo. Confirme.
5. Espere alguns minutos. O Render mostra o endereço do jogo. É só abrir e
   mandar para os amigos.

**Bom saber sobre o plano grátis**

- Depois de uns 15 minutos sem ninguém, o jogo "dorme". A primeira pessoa que
  abrir espera cerca de 1 minuto até ele acordar.
- As salas ficam só na memória. Se o servidor reiniciar, elas somem e é
  preciso criar outra.

## Testar no seu computador

1. Instale o Node.js (versão 20 a 24) em https://nodejs.org
2. Abra o terminal dentro desta pasta e rode `npm install` e depois `npm start`.
3. Abra http://localhost:3000

Para testar com duas pessoas no mesmo computador, abra a segunda em uma
**janela anônima**. Em abas comuns, o jogo entende que é a mesma pessoa.

## Regras

- Na sala, cada pessoa escolhe um time da NBA ou do Brasil e joga com o escudo
  e o uniforme dele. Dois participantes não podem usar o mesmo time.
- O elenco tem armador, ala-armador, ala, ala-pivô e pivô.
- Os lances são de +1, +5, +10, **Tudo** (o máximo que você pode, com confirmação) ou
  outro valor digitado. Quem passa não volta naquele jogador.
- No computador também dá para usar o teclado: 1, 2 e 3 para os lances, T para tudo e
  P para passar.
- Você sempre guarda 1 NBAzito para cada vaga que ainda vai faltar.
- Três jogadores por partida são misteriosos. Quando o martelo bate,
  todos veem quem era, mesmo que ninguém tenha comprado.
- Quem termina com vaga vazia recebe a sobra de menor nota, por 1 NBAzito. Assim
  não vale a pena passar em tudo.
- Depois do leilão vêm 3 rodadas de trocas, cada uma com 3 jogadores que não
  apareceram, os três ao mesmo tempo. Quem leva pode deixar o jogador no banco,
  como **sexto homem**, ou escolher quem sai. As moedas pagas pelo que saiu não voltam. Quem não quiser trocar passa.
- No empate de notas, ganha quem guardou mais NBAzitos.
- O dono da sala pode esconder as notas. Elas só aparecem no fim da partida.
- Os times seguem o modo: NBA só com times da NBA, NBB só com clubes, Lendas com todos.
- Quem cai tem 12 segundos para voltar. Depois um bot joga no lugar até a
  pessoa abrir o link de novo.

## Sexto homem

- Joga no 2º e no 4º quarto, no lugar do titular de menor nota da posição dele, e entra nas
  estatísticas. Quanto maior a nota dele, mais força o time ganha (`NOTA_DO_BANCO`, no `campeonato.js`).
- Entre as trocas e antes dos jogos, dá para trocar o sexto homem com um titular da mesma posição.
- Quem não contratar ninguém recebe, de graça, a sobra de menor nota.

## Partida online

- Na tela inicial, **Jogar online** junta quem estiver esperando no mesmo modo, até 4 pessoas.
- Na sala com amigos, todos tocam em **Estou pronto** (dá para cancelar), e só então o dono pode começar o leilão.
- Na partida online, ela começa quando todos tocam em **Estou pronto**, e os bots completam os 4 times.
  Depois do primeiro pronto, os outros têm 60 segundos, para uma pessoa parada não travar a sala.
- São sempre ritmo rápido e mata-mata. Os números ficam no começo do `server.js`.

## Duas posições

Quem está em `LISTA_DUPLAS`, no `jogadores.js`, joga em duas posições. No leilão, dá
para trocar a posição dele: toque no jogador, e os lugares possíveis ficam verdes; depois,
toque no lugar. Arrastar também funciona. Vale nas trocas e antes
dos jogos, inclusive com o sexto homem. Se um novo jogador só couber mudando
alguém de lugar, o jogo faz a mudança sozinho.

## Táticas e campeonato

- No finalzinho de jogo empatado, a quadra mostra os lances em câmera lenta. Quantos lances
  contam está em `LANCES_LENTOS`, no `campeonato.js`. A cena da última bola só
  aparece se o jogo estiver empatado: ou ela cai e dá a vitória, ou vai para o desempate.
- Cada jogador tem dois estilos (chute de três, passe, velocidade, garrafão, defesa).
  Eles estão em `LISTA_ESTILOS`, no `jogadores.js`, e também são opinião do jogo.
- Cada pessoa escolhe a tática na sala e pode trocar depois do leilão e durante os
  jogos. Quanto mais jogadores combinam, mais forte o time. Cada tática vence outra.
- Além do estilo de jogo, cada pessoa escolhe uma formação no ataque (3 abertos e 2 dentro,
  5 abertos, três no garrafão, small ball) e uma na defesa (individual, zona 2-3, zona 1-3-1).
  Elas mudam a força, o jeito de jogar e o lugar dos bonecos na quadra. Os números estão em
  `ATAQUES` e `DEFESAS`, no `campeonato.js`.
- O dono escolhe o formato: pontos corridos (ida e volta), pontos corridos com
  mata-mata (passam quatro) ou só mata-mata. A final é sempre melhor de 7.
- Com duas pessoas, o campeonato é direto a final melhor de 7.
- As estatísticas (pontos, assistências, rebotes, cestas de 3, roubos e tocos) aparecem durante os jogos e na tela final.
- Os bonecos têm esqueleto: braços e pernas dobram nas juntas (`POSES` e `GESTOS`, no `index.html`).
- Às vezes a cesta vem de falta: quem sofreu a falta cobra os lances livres (`CHANCE_DE_FALTA`, no `campeonato.js`).
- Quando a falta é no seu time, você cobra: toque na tela ou aperte espaço. Verde é cesta, amarelo
  é aro e vermelho é air ball. São no máximo 2 faltas por jogo (`COBRANCAS_POR_JOGO`), com 3,5
  segundos por arremesso (`MIRA_MS`); depois disso, o jogador cobra sozinho.
- O tamanho do verde e a velocidade do marcador vêm do aproveitamento de lances livres na vida real,
  que fica em `lances.js`. Para quem não tem número publicado, o jogo estima pela nota.
- Mangas, joelheiras e tênis coloridos de alguns craques ficam na lista `ACESSORIOS`, no `index.html`.
- O telão em cima da quadra mostra o placar e o cronômetro do quarto. O tempo de cada lance fica em `RELOGIO` e
  `RELOGIO_FINAL`, no `campeonato.js`. Ele é só visual: não muda o resultado.
- Empate na semifinal ou na final é decidido nos lances livres: três cobranças para cada time, com os
  melhores cobradores, e depois uma para cada lado até alguém abrir vantagem, com o verde cada vez
  menor. Nos outros jogos, o empate vai para a prorrogação.
- Cada jogo da rodada tem o seu relógio: a cobrança só para a quadra de quem está cobrando.
  Quem acaba antes espera os outros jogos terminarem.
- No leilão, a carta fica dourada para nota 90 ou mais, com uma entrada especial. No Lendas, todas são douradas.
  LeBron, Curry e Embiid são dourados com qualquer nota (`SEMPRE_DOURADOS`, no `craques.js`).
- Todo jogador tem um lance de craque animado, tirado dos estilos dele: bola de três, enterrada, toco, passe, roubo ou arremesso.
  Os dourados têm apresentação e comemoração; com nota 85 ou mais, jogada e comemoração; os outros, só a jogada.
  Por jogo, aparecem até dois de dourados e um dos outros.
- Na quadra, cada jogada é encenada de um jeito: bandeja, enterrada, ponte aérea, passo para trás, passe, toco, roubo e rebote.
- Antes do primeiro jogo da final, os dois quintetos são apresentados um a um (`APRESENTACAO_MS`, no `campeonato.js`).
  Para pular, todas as pessoas da sala precisam tocar em **Pular apresentação**.
- O escudo no centro da quadra é o do time da casa. O mando troca no returno e a cada jogo da final.
- No último quarto, os jogadores suam, respiram fundo e apoiam as mãos nos joelhos. É só visual: não muda a força.
- Para não esquentar o celular, ele desenha 30 quadros por segundo (60 nos lances de craque), e a quadra fora da tela quase para (`ritmo`, no `index.html`).
- Braços e mãos são modelados em 3D (`bonecos/pecas-*`), a camisa acompanha o ombro e a bola fica na palma da mão.
- Cada boneco tem a altura e o corpo do jogador de verdade. Quem ninguém compra no leilão ou nas trocas fica triste.
- Antes do resultado final tem a premiação: garçom, rei dos rebotes, melhor defensor, mão quente (cestas de 3), cestinha e MVP. Cada prêmio tem o seu troféu (`TROFEUS`, no `index.html`).
- O dono muda a velocidade dos jogos: 1x, 2x ou 4x.

## O que tem em cada arquivo

| Arquivo | Para que serve |
| --- | --- |
| `bonecos.js` | Aparência de cada bonequinho (pele, corte e detalhes do cabelo, barba, faixa). Mudou? É preciso refazer as imagens. |
| `medidas.js` | Altura e peso de cada jogador. Mudam só o corpo do boneco, não a força no jogo. |
| `bonecos/` | Imagens prontas dos bonequinhos. |
| `ferramentas/escultura/` | Refaz cabeças, cabelos, barbas, braços e mãos. O jogo não usa. |
| `ferramentas/bonecos/` | Refaz as imagens dos bonequinhos. Os traços do rosto ficam em `tracos.js`. O jogo não usa. |
| `campeonato.js` | Táticas, formatos e jogos depois do leilão. |
| `craques.js` | Lance, comemoração e frase de cada jogador. |
| `lances.js` | Aproveitamento de lances livres de cada jogador na vida real, em %. |
| `jogadores.js` | Nomes, times, notas e cores dos uniformes. É o que você mais deve querer mudar. |
| `jogo.js` | Regras do leilão e bots |
| `server.js` | Salas e conexão |
| `index.html` | A tela |
| `render.yaml` | Configuração do Render |

Os arquivos `package.json` e `package-lock.json` dizem ao Node.js o que instalar.

## Sobre os escudos

Por enquanto, o jogo mostra os escudos originais, que ficam na pasta `escudos/`. Eles são
marcas registradas dos clubes: use só para jogar entre amigos.

**Antes da versão final:** em `index.html`, troque `ESCUDOS_ORIGINAIS = true` por `false` e
apague a pasta `escudos/`. O jogo passa a usar os escudos próprios, já prontos.

Os uniformes são desenhos do jogo. As cores ficam no fim do
arquivo `jogadores.js`.

## Sobre as listas

No modo NBA, as notas são as do **NBA 2K27** com as atualizações da temporada,
conferidas no [2kratings](https://www.2kratings.com/current-teams) em 31/12/2026. No NBB e no Lendas, são **opinião do jogo**. Os times foram conferidos em 30/12/2026 e
mudam com as trocas: para atualizar, edite a linha do jogador em
`jogadores.js`, no formato `Nome | time | nota`. Mantenha de 12 a 18 por posição.

## Fotos dos jogadores

As fotos ficam na pasta `fotos/` e vêm da Wikimedia Commons, com licença livre.
O arquivo `fotos/fotos.json` guarda o autor e a licença de cada uma, e a página
`/creditos` do jogo mostra essa lista. Não apague os créditos: a licença exige.

Quem não tem foto livre aparece com a camisa do clube. Para pôr uma foto, salve
um arquivo `.webp` em pé (360 x 450) na pasta e acrescente a pessoa em `fotos.json`,
com o nome igual ao de `jogadores.js`.

## Inspiração

Inspirado no [100 pra cada](https://100pracada.thefenomeno.com/), o leilão de futebol do thefenomeno.
