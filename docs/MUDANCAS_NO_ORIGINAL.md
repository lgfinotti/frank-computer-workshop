# Mudanças nos arquivos do Akita

Cada ponto em que um arquivo do original (commit `d5f5f20`) foi tocado, com o motivo.
O portão (`tests/unit/docs.test.mjs`) falha se um arquivo do original mudar sem aparecer aqui
entre crases. O `README.md` nunca muda.

Para ver tudo o que mudou: `git diff d5f5f20 -- app.js lab-ui.js labs.js story-labs.js`.

Somando tudo: 4 arquivos, 15 linhas acrescentadas e 2 trocadas (só os `import`).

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

## `story-labs.js` (2026-12-13)
- `import` ganhou `report`.
- No `relay`, uma linha no fim de `update()`: `report(root, { signal, power })`.
- No `storyGate` (portas E, OU, NÃO e NÃO + E), uma linha no fim de `update()`:
  `report(root, { a, b, outcome, tested: [...tests.keys()] })`.
- Por quê: as lições 2 a 6 conferem os casos testados e o resultado de cada um.
- No `latch` («A bandeira fica no alto»), uma linha no fim de `update()`:
  `report(root, { up, pressed })` (2026-12-13, capítulo 3).
- Por quê: os momentos e o desafio seguem subir, soltar e baixar.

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
