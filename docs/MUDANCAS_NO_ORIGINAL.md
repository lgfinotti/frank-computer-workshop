# Mudanças nos arquivos do Akita

Cada ponto em que um arquivo do original (commit `d5f5f20`) foi tocado, com o motivo.
O portão (`tests/unit/docs.test.mjs`) falha se um arquivo do original mudar sem aparecer aqui
entre crases. O `README.md` nunca muda.

Para ver tudo o que mudou: `git diff d5f5f20 -- app.js lab-ui.js labs.js story-labs.js`.

Somando tudo: 4 arquivos, 20 linhas acrescentadas e 3 trocadas (só os `import`).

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
- Um `import` de `mountPractice` (de `expansion/practice.js`).
- Uma linha em `renderLesson`, logo antes de montar o laboratório:
  `mountPractice(lesson, challenge, entry);`
- Por quê: é o único ponto em que a prática entra na página da lição. Ela vem antes do
  laboratório para ouvir o primeiro estado que ele avisa.
- O que ficou de fora de propósito: o Guia para adultos não foi tocado. A chave da trava e
  as notas das rodadas entram no Guia pelo próprio `expansion/practice.js`, que observa
  quando o Guia é desenhado. A folha de estilo nova também é ligada por ele, sem mexer no
  `index.html`.
