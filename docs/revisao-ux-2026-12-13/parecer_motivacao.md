# Parecer de motivação e ritmo: Oficina do Computador (cópia do Leandro)

Revisão de UX com crianças de 9 a 11 anos, 13/12/2026. Li `trilha.md` inteira, `AGENTS.md`,
`docs/HISTORIA.md`, `docs/DECISOES.md`, `docs/ESTADO.md`, `plano.md`, os três pareceres da revisão
anterior e o código que monta a tela: `expansion/practice.js`, `text.js`, `rounds.js`,
`expansion.css`, e do Akita `app.js` e `workbench.js` (só leitura). Nada foi editado.

**Grau das afirmações:** tudo aqui vem da leitura do texto e do código (arquivo:linha citado).
Tentei medir no navegador onde o momento e o laboratório ficam na tela; a ferramenta não deixou.
Então o que digo sobre rolagem e tela é **estimado**, para conferir no tablet com a criança de 9 anos.
Nenhuma afirmação vem de ver uma criança usando.

## Em poucas palavras
A trilha respeita bem as escolhas do pai: não há ponto nem relógio, e o personagem comenta o
que viu. O que mais pesa na motivação não é o que falta de "jogo", e sim três coisas:
1. a Caixa-Luz que cresce de verdade (a bancada do Akita) nunca é visitada pela trilha;
2. um momento pode ficar parado sem saída, e é aí que uma criança de 9 anos desiste;
3. as vitórias passam rápido: um selo pequeno e a ponte já fala do próximo problema.

## O que já funciona (não mexer)
- Personagens com jeito próprio: Lumi aposta, Tico vai devagar, Nori confere (`text.js:65-69`).
- Humor pequeno e bom: «Tico foi lanchar», «Vou ficar tonto!», «ops!», «Tico, prepara esse nariz!».
- Variedade cresce a partir do capítulo 4: quadro de ordens, tábuas, grade, missão com palpite.
- Autonomia já existe: trilha livre (trava desligada), «Recomeçar os momentos», «Fazer de novo»,
  desvio opcional, `fork.skip` no capítulo 5.
- O "sem certo/errado" funciona nos momentos: «Bem como você apostou!» e «Hum, não foi o que a
  gente apostou.» deixam claro o que aconteceu, sem humilhar.

## Achados, do mais importante ao menos

### 1. A Caixa-Luz de verdade cresce em outra página, e a trilha não leva até ela (GRANDE)
- **Onde:** o Akita tem a bancada (`workbench.js:7-40`, página `#build`): cinco encaixes com
  desenho, arrastar a peça, animação de encaixe (`styles.css:343`), «Peça testada», «Máquina
  pronta!». As missões da cópia usam outra Caixa-Luz, nova e separada (`practice.js:497-500`,
  `missionBoard`), só com botões e texto. Os fechos dizem «a Caixa-Luz ganhou lâmpada e painel
  de chaves» (trilha, fecho do cap. 1), mas nada encaixa a peça na Caixa-Luz da criança.
- **Visto pela criança:** a recompensa combinada é "a estação funcionando", mas o lugar onde ela
  vê a máquina crescer fica escondido. Ela pode terminar a trilha com a bancada vazia.
- **Proposta:** no fim de cada fecho de capítulo, um botão «Encaixar a peça na sua Caixa-Luz →»
  que abre `#build`. É o próprio jeito do Akita de premiar, sem nada novo de pontuação.
  (Versão mínima: só o link. O link «Painel de chaves →» já existe no quadro "Experimente" do
  Akita, mas fica pequeno e longe da hora da vitória.)

### 2. Momento que trava sem saída (GRANDE; uma parte PEQUENA no item 13)
- **Onde:** o momento espera o laboratório chegar exatamente ao estado pedido
  (`rounds.js:141-144`). Ex.: «O ritmo da máquina», 2º momento: só fecha com 3 pulsos, valor 2
  e Segurar desligado (`chapter4.js:36-41`); um pulso a mais e nunca fecha sem reiniciar. «Pule
  ou volte», 1º momento: só no endereço 1 com a contagem em 3 (`chapter4.js:427-431`); quem
  passa do ponto fica esperando. Na fase de teste não aparece dica nenhuma (`practice.js:93-95`).
- **Visto pela criança:** "fiz o que pediu e nada acontece". Sem dica, sem botão. Para a criança de 9 anos
  (9), é o lugar mais provável de largar. «Recomeçar os momentos» volta tudo para o 1º momento.
- **Proposta:** depois de algumas mexidas no laboratório sem chegar ao caso, mostrar a dica da
  lição (`data.hint`, que já existe) e um botão discreto «Pular este momento», que o põe na fila
  para o fim, como já acontece com um palpite diferente (`rounds.js:146-152`).

### 3. Vitória sem festa: pontes que já viram a página (PEQUENO)
- **Onde:** depois de «✓ Desafio cumprido» vem a ponte (`practice.js:170-172`). Várias começam
  direto no problema seguinte, sem ninguém comemorar o que a criança acabou de fazer.
- **Visto pela criança:** o esforço maior da lição termina com um selo de 12 px e "agora outro
  problema". A festa, sem ponto, é o personagem notar o que funcionou.
- **Proposta:** uma fala no começo destas pontes (fala nova, primeira da lista):
  - «Bits», `chapter2.js:85`, Lumi: PT «Pisquei, e o Tico entendeu cada número. Funciona!» /
    EN "I blinked, and Tico understood every number. It works!"
  - «Encomendas», `chapter2.js:272`, Lumi: PT «Caixas e soltas, tudo contado. Nenhuma encomenda
    perdida!» / EN "Crates and loose ones, all counted. Not one parcel lost!"
  - «Armários», `chapter3.js:125`, Lumi: PT «Achei! O recado ficou no armário 2, bem onde eu
    guardei.» / EN "Found it! The message stayed in locker 2, right where I put it."
  - «Quando a energia cai», `chapter3.js:197`, Tico: PT «Ufa! O desenho que eu salvei voltou da
    gaveta.» / EN "Phew! The drawing I saved came back from the drawer."
  - «Busque, entenda, faça», `chapter4.js:349`, Tico: PT «Peguei, entendi, fiz. Agora sei em que
    fase o número muda!» / EN "Fetched, understood, done. Now I know which phase changes the number!"
  - «Digite o caminho», `chapter5.js:94`, Tico: PT «Parei bem onde você digitou. Gosto de seguir
    suas ordens!» / EN "I stopped right where you typed. I like following your orders!"
- Nenhum teste fixa a primeira fala destas pontes (só `branch.bridge[0]`, ver item 9).

### 4. A mesma reação umas 150 vezes (GRANDE, pequeno no código)
- **Onde:** cada personagem tem uma frase só para "bateu" e uma para "deu diferente"
  (`text.js:65-69`), usada em 116 momentos e nas missões com palpite (`practice.js:102`, `:544`).
- **Visto pela criança:** no capítulo 2 «Bem como você apostou!» já virou ruído; a de 11 anos
  pula a leitura. O personagem perde a graça bem onde deveria comemorar.
- **Proposta:** três falas por caso, alternando pelo número do momento (mexe em duas linhas de
  `practice.js`). Falas novas, na voz de cada um, sem "certo/errado":
  - Lumi, bateu: PT «Ganhou a aposta!» / EN "You won the bet!"; PT «Eu sabia que você sabia!» /
    EN "I knew you knew!"
  - Lumi, diferente: PT «Ué! A máquina pensou diferente.» / EN "Huh! The machine thought differently."
  - Tico, bateu: PT «Devagar e certinho, como você disse.» / EN "Slow and steady, just as you said."
  - Tico, diferente: PT «Hmm… vamos olhar com calma o que aconteceu.» / EN "Hmm… let's look calmly at what happened."
  - Nori, bateu: PT «Conferi duas vezes: bateu!» / EN "Checked twice: it matches!"
  - Nori, diferente: PT «Anotado. A máquina fez outra coisa, olha só.» / EN "Noted. The machine did something else, look."

### 5. Capítulo 1 repetitivo para a de 11 anos, e o atalho está escondido (GRANDE)
- **Onde:** cinco lições seguidas de "quatro casos + nome". Perguntas iguais 4 vezes: «A lâmpada
  acende?», «O portão abre?», «A campainha toca?», «O caminho acende?», «O braço do relé se
  move? A campainha toca?» (contagem na trilha). O pedido do desafio quase repete o último
  momento (ex.: «Quantas chaves precisam…» e logo depois «Qual deles abre o portão?»).
- **Visto pela criança:** a criança de 11 anos entende a porta E no 2º caso e faz mais seis cliques
  iguais. Primeira impressão do curso = tédio. O atalho existe: o desafio aparece assim que o
  laboratório chega ao estado pedido, mesmo no meio dos momentos (`practice.js:183-194`), mas
  nada na tela conta isso.
- **Proposta:** no 1º momento das lições do capítulo 1, um botão «Já sei, quero o desafio» com o
  `skip` que o capítulo 5 já usa (`rounds.js:127-128`). Segue a decisão do pai: "quem já
  entende um conceito pode seguir sem ser obrigado a repetir" (`DECISOES.md`, capítulo 5).

### 6. Errar no desafio ou na missão: o personagem fica mudo (GRANDE, uma linha)
- **Onde:** no desafio, um botão diferente só acrescenta a dica no fim da mesma fala
  (`practice.js:263-264`); na missão, «Pronto, conferir» fora do caso faz o mesmo (`:556`).
- **Visto pela criança:** a tela quase não muda; ela não sabe se o clique pegou. Aqui o "sem
  certo/errado" vira insegurança, porque não há o comentário que existe nos momentos.
- **Proposta:** pôr antes da dica a reação "diferente" do personagem, a mesma de `text.js`.

### 7. O resultado aparece onde a criança não está olhando (PEQUENO; estimado)
- **Onde:** o momento fica acima do laboratório (`practice.js:137`). Ao mexer no laboratório,
  o resultado é desenhado lá em cima sem rolar a tela (`practice.js:190-193`).
- **Visto pela criança (estimado, conferir no tablet):** ela monta o caso, nada muda à vista, e
  continua mexendo.
- **Proposta:** `text.js:10` `testIt`: PT «Agora teste no laboratório aqui embaixo. O que a máquina
  fizer aparece aqui em cima.» / EN "Now test it in the lab below. What the machine does shows up here."
  Se o tablet confirmar, a versão GRANDE é rolar até o resultado quando ele chega.

### 8. Personagem falando "momentos da cena" (PEQUENO)
- **Onde:** `text.js:15` `allDone`, dito pelo personagem (`practice.js:75`): «Esses foram todos os
  momentos da cena. O desafio está esperando.» Palavra de quem montou o curso, não do Tico.
- **Proposta:** PT «Vimos tudo! Agora o desafio é com você.» / EN "We've seen it all! Now the
  challenge is yours."

### 9. Capítulo 4 longo: a pausa só está no Guia do adulto (PEQUENO)
- **Onde:** o Guia marca duas paradas (`DECISOES.md`, item 4; `route.extra.guide`,
  `branch.guide`). A criança não vê.
- **Visto pela criança:** "Ordens em palavras" + "O código da máquina" + "Busque" + "Pule ou
  volte" com tábuas seguidos cansam a criança de 9 anos; parar sem um fecho parece desistir.
- **Proposta:** a pausa na voz deles, como convite (decisão continua com o adulto):
  - `chapter4.js:162` (ponte de «Ordens em palavras»), fala nova no começo, Lumi: PT «Ufa, quanta
    ordem! Se quiser, a gente descansa aqui e continua amanhã.» / EN "Phew, so many orders! If you
    like, we rest here and go on tomorrow."
  - `chapter4.js:498` (ponte de «Pule ou volte»), fala nova **no fim** (o teste em
    `tests/unit/chapter4.test.mjs:564` fixa a primeira), Tico: PT «Até jabuti descansa. A gente
    descobre agora ou amanhã?» / EN "Even a turtle rests. Shall we find out now, or tomorrow?"

### 10. O grande final tem duas falas (PEQUENO)
- **Onde:** fecho do capítulo 5, `chapter5.js:388-391`: Lumi e Tico, e acabou. É o fim da trilha
  inteira, e ninguém fala da criança.
- **Proposta:** terceira fala, Nori: PT «Cinco peças, uma de cada vez. E você estava em todas.» /
  EN "Five parts, one at a time. And you were there for every one."

### 11. Projeto livre: a letra não fica no mapa (GRANDE)
- **Onde:** `free.lines` («deixe sua marca no mapa dela») e `free.confirmed` (`chapter5.js:393`).
  A letra é desenhada no laboratório de «Abra a máquina» e não é guardada em lugar nenhum da
  estação; só o "visto" do adulto fica.
- **Visto pela criança:** volta no dia seguinte para ver a marca e não acha. Criação que some.
- **Proposta:** fazer a letra na tela de desenho da bancada do Akita, onde o programa digitado
  fica guardado (Guia do Akita: "Parts, saved flash, and the typed program stay", `app.js:93`).
  Assim a assinatura fica na Caixa-Luz dela de verdade (casa com o item 1).

### 12. "Quanto falta" quase invisível, e o total que cresce (PEQUENO)
- **Onde:** «Momento 2 de 5» em 10 px (`expansion.css:12`, `.x-count`); depois de um palpite
  diferente o total passa a 6 (`practice.js:82` usa o tamanho da fila), com «Essa volta daqui a
  pouco.» (`text.js:13`). O selo «✓ Desafio cumprido» aparece sem nenhum movimento.
- **Proposta (CSS local):** `.x-count` de 10 px para 12 px; `.x-done { animation: snap-part .52s ease-out; }`,
  a mesma animação de encaixe do Akita (`styles.css:344`); o Akita já desliga animação para
  quem pede menos movimento (`styles.css:173`). Atenção: o selo é redesenhado quando os momentos
  andam, então pode pular de novo; aceitável. Texto opcional para `again`: PT «Essa volta no fim,
  para a gente olhar de novo.» / EN "That one comes back at the end, for another look." Se
  mudar, trocar a frase antiga nos 5 testes de navegador que a procuram (`grep "Essa volta" tests/browser`).

### 13. Missão final com cinco ações num passo só (PEQUENO)
- **Onde:** missão 5, passo 6 (`chapter5.js:368-370`): «Mande 4, guarde, rode a CPU, carregue o
  desenho e execute um comando de desenho.» A dica não diz a ordem dos botões.
- **Proposta:** dica nova, com os nomes dos botões da tela: PT «Só a A, Capturar, Pegar da RAM,
  pulsos no relógio, Carregar com a saída, um comando.» / EN "A alone, Capture, Load from RAM,
  clock taps, Load from CPU output, one command."

### 14. «Desafio cumprido» não marca a lição na trilha (GRANDE, decisão do pai)
- **Onde:** o selo é guardado à parte (`store.js:2`); a barra «X de 21 lições concluídas» do
  Akita só anda com «Marcar como concluída» (`app.js:81-82`, `:180-188`).
- **Visto pela criança:** cumpriu o desafio e a barra não mexeu; o botão fica pequeno lá embaixo.
- **Proposta:** ou o desafio cumprido marca a lição sozinho, ou a ponte ganha uma linha «Agora
  dá para marcar a lição lá embaixo». O plano deixou a marcação com a criança; por isso é dele.

### 15. Menor
- A Missão de bancada aparece desde o começo da última lição (`practice.js:244-246`), antes do
  desafio. Uma criança apressada pode fazê-la primeiro. Só observar no teste.
- Nori tem menos humor que Lumi e Tico; o item 4 já ajuda.

## O que medir no teste com as crianças
- Onde ficou parado num momento sem chegar ao caso (item 2) e quantas vezes mexeu antes.
- Se olhou para cima depois de testar (item 7).
- Se leu as reações no capítulo 2 ou passou direto (item 4).
- Se a de 11 anos achou o desafio antes de acabar os momentos (item 5).
- Se foi à bancada do Akita por conta própria (item 1).

## As 3 propostas que mais recomendo
1. **Levar a criança à Caixa-Luz de verdade no fim de cada capítulo** (item 1, GRANDE, um link):
   usa o prêmio que o Akita já fez e a história promete. Junto, guardar a letra do projeto livre
   lá (item 11).
2. **Dar saída ao momento travado** (item 2, GRANDE): dica depois de algumas mexidas e «Pular
   este momento». É o ponto mais provável de desistência da criança de 9 anos.
3. **Comemorar na voz deles** (itens 3, 4 e 10): as seis falas novas no começo das pontes e a fala
   final da Nori são só texto, sem risco; a alternância das reações pede duas linhas de código.
