# Parecer de UX: interação e fluxo (crianças de 9 a 11 anos)

Data: 13/12/2026. Leitura do código em `/home/claude/frank-computer-workshop` (sem navegador).
Nada do repositório foi alterado.

Como ler o "grau" de cada achado:
- **visto no código**: o código faz isso, li a linha.
- **simulado**: rodei a lógica do app (`expansion/rounds.js` + dados do capítulo) com `node`, sem tela.
- **estimado**: conta feita a partir do CSS e dos desenhos; precisa ser medido num navegador.

## Como a tela fica hoje (resumo)

Numa lição, de cima para baixo (`app.js:147-167` e `expansion/practice.js:137-141`):
1. "← De volta à sua máquina", número da lição, título, fala do personagem, introdução.
2. (Só na 1ª lição do capítulo) "Antes de começar": a cena de abertura e, do cap. 2 em diante, a revisão com botões (`practice.js:122-130`).
3. **Quadro "Na estação"**: o momento (pergunta, botões de palpite, resultado, «Seguir») e, logo abaixo, o desafio (`practice.js:137-141`).
4. **O laboratório do Akita** (desenho + botões). Em 7 laboratórios os botões ficam *embaixo* do desenho: power, relay, bits, codes, memory, storage, clock (`labs.js:347-359`, sem `controlsFirst`).
5. Partes extras (quarta luz, tábuas do Tico) e a Missão de bancada aparecem *depois* do laboratório (`practice.js:149-150`, `244-246`).
6. "Marcar como concluída" e "Próxima lição" (`app.js:163-167`).
7. O quadro amarelo «Experimente» do Akita: à direita no computador; **embaixo de tudo** em tablet em pé e celular (`styles.css:148-151`, `164-165`).

O ciclo de um momento é bom e claro: a pergunta vem na voz do personagem, «Seu palpite», a caixa tracejada diz o que montar ("…Agora teste no laboratório aqui embaixo."), e a reação nunca diz certo/errado (`text.js:64-69`). O que trava a criança é sobretudo **onde as coisas aparecem na tela** e **o desafio que se mistura com os momentos**.

---

## Achados, do mais importante ao menos

### 1. O resultado aparece longe de onde a criança clicou (sobe-e-desce a cada momento) — GRANDE
- **Onde:** todas as lições; pior nas 7 com botões embaixo do desenho (lições 1, 2, bits, codes, memory, storage, clock). `practice.js:183-194` (o resultado é redesenhado no quadro de cima, sem rolar nem mover o foco); `practice.js:104` («Seguir» fica no quadro de cima).
- **O que a criança vive:** lê a pergunta, palpita, desce até os botões do laboratório, aperta. A reação do personagem e o «Seguir» aparecem **acima** do laboratório, possivelmente fora da tela. Ela fica olhando o desenho, sem saber que precisa subir. Com 4 a 5 momentos por lição, são 8 a 10 subidas e descidas.
- **Grau:** estimado. Conta: cabeçalho da lição ~300 px + quadro do momento ~200 px + laboratório ~370 px (desenho 530×190 em `drawings.js:4-5`, palco com mínimo de 200 px em `styles.css:77`, faixa de botões) = ~870 px. Notebook de 900 px de altura ou iPad deitado (~740 px úteis) não mostram tudo junto. Na 1ª lição do capítulo, a abertura e a revisão somam mais ~200 a 400 px em cima. O iPad em pé dos testes (820×1180, `tests/helpers/browser.mjs:36`) provavelmente cabe.
- **Proposta:** quando o momento muda de fase por causa do laboratório, trazer o quadro do momento para a vista só se ele estiver fora dela (`scrollIntoView({ block: 'nearest' })`, sem animação se o aparelho pedir menos movimento). Uma linha em `practice.js` perto da 191. O mesmo para as tábuas do Tico e a quarta luz quando abrem (hoje `practice.js:203` e `491` focam com `preventScroll: true`, ou seja, o foco vai para baixo e a tela não se mexe).
- **Antes de mexer:** medir com um teste de navegador em 1280×800 e 1180×820: o `.x-moment` e os `.lab .controls` ficam os dois na tela? Hoje nenhum teste confere isso.

### 2. O desafio aparece no meio dos momentos — GRANDE
- **Onde:** `practice.js:183-194` confere o desafio a cada mudança do laboratório, desde o primeiro momento; `practice.js:259-261` mostra o pedido do desafio desde a abertura da lição.
- **O que a criança vive (simulado com `node`):**
  - Lição 1 (power): o desafio do Akita é "acenda e depois apague". Os momentos 2 e 3 fazem exatamente isso. No **momento 3 de 4** surgem «Desafio cumprido», a ponte da história e o botão «Para a próxima lição», embaixo de um momento que ainda não acabou. A criança pode sair sem fazer o momento 4.
  - Lição 2 (relay): no **momento 2 de 4** aparece a pergunta do desafio embaixo do resultado do momento: duas perguntas abertas ao mesmo tempo.
  - bits e pixels: o pedido do desafio ("Mande 5. Depois acenda só mais uma luz para mandar 7.") fica visível desde o início, junto com a tarefa do momento ("Acenda a luz do 4 e a do 2"). Dois comandos diferentes para o mesmo laboratório.
- **Proposta:** o quadro do desafio só aparece (e só começa a contar) quando a cena terminou ("Esses foram todos os momentos…") ou quando a criança pulou pelo caminho do `fork.skip`. Muda a regra de quando o desafio vale: decisão do pai. Alternativa menor: só esconder o quadro do desafio até o fim da cena, deixando a contagem como está.
- **Prova:** um script de 15 linhas que importa `Scene` e `Challenge` de `expansion/rounds.js` e `chapter1.js`, e joga os quatro casos de cada momento: em power o desafio fica "cumprido" no momento 3; em relay fica "alcançado" no momento 2. Vale virar um teste em `tests/unit/`.

### 3. "Desafio cumprido" não marca a lição na trilha — GRANDE
- **Onde:** `practice.js:170-172` (o botão «Para a próxima lição» da ponte) e `app.js:164`, `183-189` («Marcar como concluída», um link pequeno no pé da lição).
- **O que a criança vive:** cumpre o desafio, lê a ponte, aperta «Para a próxima lição». Nunca passa pelo «Marcar como concluída». A trilha à esquerda continua com "0 de N lições concluídas" e sem ✓, mesmo depois de um capítulo inteiro. O único sinal de progresso do Akita fica parado.
- **Proposta:** o plano diz que a criança marca, como no original (`plano.md:26`, `67`). Mantendo isso, duas saídas: (a) pôr o «Marcar como concluída» também no quadro do desafio cumprido, ao lado de «Para a próxima lição»; ou (b) o «Para a próxima lição» marca a lição ao sair. O pai escolhe; as duas mudam o fluxo.

### 4. Recarregar a página volta os momentos ao começo — GRANDE
- **Onde:** `practice.js:25` e `132`: a posição nos momentos fica só na memória da página; só o desafio cumprido é gravado (`store.js`).
- **O que a criança vive:** no tablet, trocar de aplicativo costuma recarregar a aba. Ela volta no "Momento 1 de 5" da lição em que estava no 4. Se o desafio já estava cumprido, aparece "Momento 1" em cima e "Desafio cumprido" embaixo, o que confunde.
- **Proposta:** gravar em que momento cada lição parou, do mesmo jeito que o desafio é gravado. Trocar de idioma e ir e voltar de lição já guardam (visto no código: `remember` em `practice.js:34-37`).

### 5. Quando ela empaca no laboratório, não há ajuda — GRANDE
- **Onde:** `practice.js:93-95` (fase "teste": só a tarefa). A dica do personagem (`data.hint`) só aparece *depois* de um resultado diferente do palpite (`practice.js:100`).
- **O que a criança vive:** se não consegue montar o caso pedido (mais provável nos laboratórios de CPU, contagem e texto dos capítulos 4 e 5), nada acontece e não há botão de ajuda nem de pular. A única dica sob demanda é o «Ver uma dica» do quadro amarelo, que é do desafio do Akita, não do momento.
- **Proposta:** na fase de teste, um link «Ver uma dica» / «Show a hint» (as mesmas palavras do Akita) que mostra a dica que já existe na lição. Não dá a resposta e não conta nada.

### 6. Os momentos ficam iguais e a criança não percebe que mudou — PEQUENO
- **Onde:** lições 1 e 2: as quatro perguntas são idênticas ("A lâmpada acende?" ×4; "O braço do relé se move? A campainha toca?" ×4; `chapter1.js:22-38`, `75-90`). Depois de «Seguir», o quadro é redesenhado quase igual (`practice.js:91-92`), e o contador "Momento 2 de 4" está em letra de 10 px (`expansion.css:12`).
- **Proposta (CSS, só no quadro dos momentos):**
  ```css
  .x-practice > .x-moment .x-line { animation: x-in .3s ease-out; }
  @keyframes x-in { from { opacity: .2; translate: 0 6px; } }
  @media (prefers-reduced-motion: reduce) { .x-practice > .x-moment .x-line { animation: none; } }
  ```
  A fala "chega" a cada momento novo. Só o quadro "Na estação": a missão redesenha a cada botão e piscaria à toa.

### 7. Letra pequena para quem tem 9 anos — PEQUENO
- **Onde:** fala dos personagens 14 px (`expansion.css:10`), botões de palpite 13 px (`styles.css:47`), tarefa 14 px (`expansion.css:16`). O `CLAUDE.md` do projeto pede "letras grandes".
- **Proposta (CSS só da expansão):**
  ```css
  .x-line p { font-size: 16px; }
  .x-choices .button { font-size: 15px; min-height: 44px; }
  .x-task { font-size: 15px; }
  ```
  44 px é o mínimo de toque recomendado para tablet. O texto e o laboratório do Akita ficam como estão.

### 8. «Seguir» soa como "seguir no Instagram" — PEQUENO
- **Onde:** `text.js:12`, o botão principal de cada momento.
- **Proposta:** `next: ['Next', 'Continuar']`. Para essa idade, "Seguir" é o botão das redes sociais; "Continuar" diz o que faz.

### 9. "O desafio está esperando", mas onde? — PEQUENO
- **Onde:** `text.js:15`. Em tablet em pé e celular, o quadro amarelo «Experimente» fica embaixo de tudo (`styles.css:150`, `165`). Nas lições cujo desafio é "só laboratório" (power, latch, route, instructions, branch) o quadro "Na estação" fica vazio até o fim, e o que fazer só está no quadro amarelo. No caminho "Direto ao desafio" do capítulo 5 (`fork.skip`), a frase "Esses foram todos os momentos" nem é verdade: ela pulou.
- **Proposta:**
  `allDone: ['That’s the end of this scene. The challenge is in the yellow “Try this” box.', 'A cena acabou por aqui. O desafio está no quadro amarelo «Experimente».']`
  ("Try this" / «Experimente» são os títulos do quadro do Akita, `i18n.js:30`.) Os testes que procuram o texto antigo mudam junto, e não são testes do original.

### 10. A Missão de bancada não é anunciada — PEQUENO
- **Onde:** na última lição de cada capítulo, `nextLink` devolve vazio (`practice.js:253-256`), então a ponte termina sem botão e sem dizer para onde ir. A missão está embaixo do laboratório. Em bits a ponte já diz "Está logo abaixo." (`chapter2.js:86`), e funciona.
- **Proposta:** uma fala a mais no fim da `bridge` de rules, adder, storage, pixels e capstone:
  `line('Nori', 'The workbench mission is just below the lab.', 'A missão de bancada está logo abaixo do laboratório.')`

### 11. "Você palpitou" — PEQUENO
- **Onde:** `text.js:11`. "Palpitou" é pouco natural para criança, e o rótulo acima dos botões já é «Seu palpite».
- **Proposta:** `guessed: ['Your guess: {choice}', 'Seu palpite: {choice}']`.

### 12. «Recomeçar os momentos» fica colado no contador e é fácil de tocar sem querer — PEQUENO
- **Onde:** `practice.js:81-82`: o link fica dentro da linha "MOMENTO 2 DE 4", herda a letra mono em maiúsculas e não tem espaço. Um toque apaga o lugar na cena sem perguntar (o desafio cumprido fica).
- **Proposta (CSS):**
  ```css
  .x-count .text-button { margin-left: 14px; text-transform: none; letter-spacing: 0; font-family: var(--body); }
  ```
  E, para não ter dois nomes para quase a mesma coisa: `restart: ['Start the moments over', 'Recomeçar os momentos']` (igual a `restartNow`, `text.js:16` e `18`).

### 13. "Pronto, conferir" que não passa quase não muda a tela — GRANDE (pequeno)
- **Onde:** Missão de bancada, `practice.js:556` e `rounds.js:190-193`. Se o pedido não foi cumprido, a dica é acrescentada no fim da fala, acima do quadro; o foco volta para o mesmo botão. Na segunda tentativa errada, nada muda.
- **Proposta:** um começo fixo e gentil antes da dica, por exemplo «Ainda não.» / «Not yet.», e o foco na fala. Sem "errado". O mesmo vale para a pergunta do desafio (`practice.js:264`).

### 14. O caminho do pai no Guia — PEQUENO e GRANDE
- **O que funciona:** o Guia abre por um botão claro no topo (`index.html:23-26`); a trava fica no fim, com explicação (`practice.js:656-658`); com a trava, a lição bloqueada mostra 🔒 e um botão «Ir para «…»» (`practice.js:114-116`); «Marcar como concluída» espera o desafio, com aviso (`practice.js:236-242`).
- **PEQUENO 1:** ligar a trava não fecha a lição já aberta; vale ao abrir a próxima (visto no código). Acrescentar ao `lockNote` (`text.js:53-54`): EN "…When you switch it on, it applies from the next lesson you open." / PT "…Ao ligar, vale a partir da próxima lição aberta."
- **PEQUENO 2:** no Projeto livre, "Esperando um adulto olhar." não diz ao adulto onde confirmar, e o botão «Vi a letra» só aparece se o Guia for aberto *nessa* lição (`practice.js:649`, `655`). Novo `waiting` (`chapter5.js:402`): EN "Waiting for a grown-up to look. Grown-up: confirm it in the Grown-up guide, at the top of the page." / PT "Esperando um adulto olhar. Adulto: confirme no «Guia para adultos», no alto da página."
- **GRANDE (decisão do pai):** a criança também abre o Guia; pode desligar a trava e apertar «Vi a letra» sozinha. Se isso importar, uma proteção leve (por exemplo, segurar o botão 2 segundos). Se a família confia, deixar como está.

### 15. O total de momentos cresce quando o palpite difere — anotar, não mexer agora
- **Onde:** `rounds.js:76-81`: o momento volta no fim e o contador passa de "Momento 2 de 5" para "Momento 2 de 6" (teste `chapter1.test.mjs`, "a guess that differs…"). Para algumas crianças, a linha de chegada que se afasta parece castigo. "Essa volta daqui a pouco." ajuda. Observar no uso real antes de mudar.

### Ritmo (o que vi, sem proposta separada)
- Capítulo 1: 27 momentos em 6 lições, todos com a mesma forma, e só 4 de conversa. As lições 1 e 2 têm 8 momentos de laboratório seguidos, sem nenhuma conversa (contado com `node` a partir dos `chapterN.js`). O que quebra a repetição são as pontes, o desafio e a missão no fim. Os achados 2 e 6 já ajudam. Se o pai quiser mais, a pedagogia pode trocar uma pergunta repetida por uma conversa.
- bits é a lição mais longa: 5 momentos + desafio com 5 números + quarta luz com 5 momentos + 3 números (~18 ações). Cabe numa visita de 20 a 30 minutos, mas vale ver se a criança de 9 anos chega cansada à quarta luz.
- A revisão de abertura (cap. 2 a 5) fica acima do título da lição e não é obrigatória; a criança pode ir direto ao momento 1. Isso me parece bom.

---

## As 3 propostas que mais recomendo

1. **Achado 2 — o desafio só aparece quando a cena termina.** É a confusão mais séria: na lição 1 o "Desafio cumprido" com «Para a próxima lição» surge no momento 3 de 4, e na lição 2 duas perguntas ficam abertas juntas. Simulado. GRANDE.
2. **Achado 1 — trazer o resultado para a vista.** Uma linha de código tira o sobe-e-desce de cada momento nos laboratórios com botões embaixo. Medir antes num teste de navegador em 1280×800 e 1180×820. GRANDE.
3. **Os PEQUENOS de texto e letra, juntos (achados 7, 8, 9, 10, 11):** letra de 16 px na fala, «Continuar» no lugar de «Seguir», "o desafio está no quadro amarelo «Experimente»" e "a missão está logo abaixo do laboratório". Sem risco, nas duas línguas, e mudam muito a clareza para quem tem 9 anos.
