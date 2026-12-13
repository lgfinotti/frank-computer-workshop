# Mudanças nos arquivos do Akita

Cada ponto em que um arquivo do original (commit `d5f5f20`) foi tocado, com o motivo.
O portão (`tests/unit/docs.test.mjs`) falha se um arquivo do original mudar sem aparecer aqui
entre crases. O `README.md` nunca muda.

Para ver tudo o que mudou: `git diff d5f5f20 -- app.js board.js i18n.js lab-ui.js labs.js story-labs.js styles.css`.

Somando tudo: 7 arquivos. Nos de código, 36 linhas acrescentadas e 4 trocadas (três `import` e a
linha que monta o laboratório em `app.js`). Na tabela de traduções (`i18n.js`), 51 linhas novas
no fim. Na folha de estilo (`styles.css`), 53 linhas novas no fim. O `index.html` voltou a ser
exatamente o do Akita.

## Onde fica a parte nova (2026-12-13, decisão do Leandro)
Não há mais pasta à parte. Cada parte nova fica num arquivo da raiz, ao lado do arquivo do Akita
que faz a mesma coisa, e é escrita do jeito dele:

| Arquivo novo | Faz o papel de | O que tem |
|---|---|---|
| `moments.js` | `lessons.js` | falas, momentos, desafios, revisões, missões e reações, em pares [inglês, português] |
| `rounds.js` | `board.js` | a lógica das cenas, do desafio, da missão e o que o navegador guarda, sem página |
| `practice-ui.js` | `lab-ui.js` | o que as partes da página dividem: palavras, fala de personagem, botões, um momento |
| `practice-boards.js` | `story-labs.js` | os quadros pequenos (quatro luzes, ordens, tábuas, grade) e a bancada da missão |
| `practice.js` | `app.js` (a parte da lição) | a cena na página da lição, o desafio, a trava e as notas do Guia |

As palavras da página (botões, avisos) estão na tabela do `i18n.js` e passam pelo `t()` dele. As
cores e formas estão no fim do `styles.css`, com classes `practice-*`, no padrão das `bench-*` dele.

## `lab-ui.js` (2026-12-13)
- Nova função `report(root, state)`, de uma linha, ao lado de `bind`. O laboratório avisa
  o próprio estado com um evento `lab-state` no elemento do laboratório.
- Por quê: as rodadas e o "Desafio cumprido" precisam saber o que a máquina mostra
  (lâmpada acesa, caso testado) sem mexer no desenho nem nos botões do Akita.

## `labs.js` (2026-12-13)
- `import` ganhou `report`.
- No laboratório `power`, uma linha no fim de `update()`:
  `report(root, { closed, connected, lit: closed && connected })`.
- Por quê: a lição 1 confere "acendeu e depois apagou abrindo o circuito".
- No laboratório `binary` (lições «Bits» e «Códigos»), uma linha no fim de `update()`:
  `report(root, { pattern, number, asMessage })` (2026-12-13, capítulo 2).
- No laboratório `adder` («Encomendas»), uma linha no fim de `update()`:
  `report(root, { a, b, carry, sum })` (2026-12-13, capítulo 2).
- Por quê: os momentos do capítulo 2 leem o número, o padrão, o livro aberto e as caixas e
  soltas que o laboratório mostra.
- No laboratório `memory` («Armários»), uma linha no fim de `update()`:
  `report(root, { ram: [...ram], address, input })` (2026-12-13, capítulo 3).
- No laboratório `persistence` («Quando a energia cai»), uma linha no fim de `update()`:
  `report(root, { powered, working, saved })` (2026-12-13, capítulo 3).
- Por quê: os momentos do capítulo 3 leem o que está em cada armário, a porta escolhida, a
  RAM de trabalho e a cópia na flash.
- No laboratório das contas (`arithmeticLab`, lições «Busque, entenda, faça», «Pule ou volte» e «Desenhe com bits»), uma
  instrução de duas linhas no fim de `update()`: `report(root, { mode, second, pc, acc, out,
  phase, halted, last })`, em que `last` é a posição da última instrução no programa
  (2026-12-13, capítulo 4).
- Por quê: os momentos do capítulo 4 leem a fase, o próximo endereço, o acumulador e a saída,
  e o desafio dos saltos vê de qual endereço a máquina pulou.
- No laboratório de texto do Tico (`turtle`, lições «Digite o caminho», «Repita um padrão» e
  «Abra a máquina»), uma instrução de duas linhas no fim de `update()`: `report(root, { mode,
  source, x, y, heading, acc, pc, phase, halted, last, lit })`, em que `source` é o programa
  carregado e `lit` é quantas casas da tela estão acesas (2026-12-13, capítulo 5).
- Por quê: até aqui esse laboratório não avisava o próprio estado. Os momentos do capítulo 5
  leem onde o Tico parou, para onde o nariz aponta, quantas casas acenderam e o que mudou em
  cada passo de instrução (RAM ou tela).

## `story-labs.js` (2026-12-13)
- `import` ganhou `report`.
- No `relay`, uma linha no fim de `update()`: `report(root, { signal, power })`.
- No `storyGate` (portas E, OU, NÃO e NÃO + E), uma linha no fim de `update()`:
  `report(root, { a, b, outcome, tested: [...tests.keys()] })`.
- Por quê: as lições 2 a 6 conferem os casos testados e o resultado de cada um.
- No `latch` («A bandeira fica no alto»), uma linha no fim de `update()`:
  `report(root, { up, pressed })` (2026-12-13, capítulo 3).
- Por quê: os momentos e o desafio seguem subir, soltar e baixar.
- `import` de `machine.js` ganhou `HEADING` (o lugar da RAM em que o Tico guarda para onde
  o nariz aponta), 2026-12-13, capítulo 4.
- No `clock` («O ritmo da máquina»): `report(root, { ticks, value, hold })`.
- No `routeLab` («Oriente Tico»): `report(root, { plan, next, x, y, heading })`.
- No `instructionLab` («O código da máquina»): `report(root, { bits, acc, out, last })`, em que
  `last` é a última ordem cumprida e o número dela.
- Por quê: os momentos do capítulo 4 leem os pulsos, a posição e o nariz do Tico e a ordem
  que a máquina acabou de cumprir.

## `app.js` (2026-12-13)
- Um `import` de `practice.js` (`extendGuide`, `mountPractice`, `practiceWaits`); até 13/12 o
  caminho era `expansion/practice.js`.
- Em `renderLesson`, a linha que monta o laboratório passou a ser
  `cleanup = mountPractice(lesson, challenge, entry) ? null : lab.mount(...)`.
- Por quê: é o único ponto em que a prática entra na página da lição. Ela vem antes do
  laboratório para ouvir o primeiro estado que ele avisa. Quando a trava fecha a lição, a
  prática devolve `true` e o laboratório nem é montado (antes ele era montado e escondido).
- No clique de «Marcar como concluída», uma linha no começo:
  `if (!done.has(item.id) && practiceWaits(item.id)) return;`. Com a trava ligada, marcar
  espera o desafio; desmarcar nunca espera.
- Em `renderLesson`, duas linhas antes dela (mudança 5 da revisão de UX, 13/12): um comentário e
  `const markDone = () => done.has(item.id) || lesson.querySelector('#mark-complete').click();`,
  passado como quarto argumento de `mountPractice`. Quando a criança cumpre o desafio pela
  primeira vez, a prática aperta o «Marcar como concluída» do próprio Akita, e a lição fica
  marcada na trilha pelo caminho dele (mesma chave, mesmo `renderTrail`). Desmarcar continua
  sendo só à mão.
- No fim das duas saídas de `renderGuide`: `extendGuide(guideContent, active?.id);`. A chave
  da trava e as notas das rodadas entram no Guia.
- Por quê (revisão de código de 13/12, `docs/ACHADOS.md` 14): antes, a prática vigiava a página
  do Akita (um `MutationObserver` no Guia e uma escuta escondida que segurava o clique de
  «Marcar como concluída»). Chamar a prática destes três pontos é mais fiel ao jeito dele, que
  liga tudo por chamadas diretas.

## `i18n.js` (2026-12-13)
- 51 linhas novas no fim da tabela `English|Português`: as palavras da prática na página
  (botões, avisos, títulos, «Desafio cumprido», a trava do Guia). Nenhuma linha dele mudou.
  As três últimas (13/12, mudanças de UX): «Já sei: quero o desafio», «Pular este momento» e
  «Encaixe a peça na sua Caixa-Luz →».
- As palavras que o Akita já tinha não se repetem: «Lamp rule», «dark» e «Forward» usam a
  tradução dele (por isso o botão «Avance» da grade do Tico virou «Avançar», a palavra dele).
- Por quê: o Leandro pediu a parte nova dentro da lógica do Akita (13/12). Antes as palavras
  ficavam num arquivo à parte, com um jeito próprio de traduzir.

## `styles.css` (2026-12-13)
- 53 linhas novas no fim, com o comentário «The practice of this copy». Nenhuma regra dele mudou.
- Por quê: antes ficavam numa folha à parte (`expansion/expansion.css`), ligada no `index.html`.
  No fim da dele, o resultado na tela é o mesmo, e o `index.html` voltou a ser o original.

## `board.js` (2026-12-13)
- Novo método `stepCPUPhase()`, logo depois de `stepCPU()`, com 8 linhas no mesmo formato:
  anda uma fase da CPU e, quando a fase volta a Buscar, conta a instrução, mostra a saída de
  `OUT` e chama `check()`, como o pulso inteiro dele faz.
- Por quê: a missão do capítulo 4 anda fase por fase. A regra morava fora da bancada, em
  `rounds.js`, e não contava a instrução nem conferia a peça (`docs/ACHADOS.md` 12).
