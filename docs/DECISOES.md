# Decisões do Leandro

Cada decisão com a data e as palavras dele. A mais nova fica em cima.

## 2026-12-13: capítulo 4
- "A explicação dos termos, como ram, rom, etc entram na história de modo fluido? Siga para o
  capítulo 4". Os nomes RAM, flash e ROM foram reescritos no capítulo 3 para chegar depois da
  cena (PR 3). Capítulo 4 numa branch nova, `claude/oficina-capitulo-4`, em cima da do
  capítulo 3.
- Pergunta em aberto: o capítulo 4 sem mexer no original (lição-ponte dentro de «Oriente
  Tico», SOMAR -1 explicado) ou mexendo (ordem, SUBTRAIR 1, 4 bits). Feito sem mexer até a
  resposta.

## 2026-12-13: capítulo 3
- "Maravilha! Vamos ao capítulo 3, sempre seguindo o plano. Tá com ele em mãos?" Escolha:
  branch nova, `claude/oficina-capitulo-3`, em cima da do capítulo 2, com PR próprio.

## 2026-12-13: a quarta luz dentro de «Bits»
- Pergunta: a lição-ponte «Uma quarta luz» (7b do plano) entra como lição nova (22ª, mexendo
  no `lessons.js`, no `labs.js` e nos testes do original) ou dentro de «Bits»?
- Resposta: "Dentro de «Bits»". As 21 lições, a trilha e os testes do original ficam como estão.

## 2026-12-13: capítulo 2 antes de juntar o capítulo 1
- "Juntar ao main faço depois. Queria agora avançar para o capítulo 2, na mesma branch ou em
  nova, vc decide." Escolha: branch nova, `claude/oficina-capitulo-2`, em cima da do
  capítulo 1, com PR próprio.

## 2026-12-13: começar
- "Ok! Pode começar". Ordem combinada: testes do original e portão primeiro, depois os
  arquivos de documentação, depois o capítulo 1 como piloto, numa branch com PR.

## 2026-12-13: documentar tudo
- "Legal! Importante manter documentação de tudo tbm, bem lembrado".
  Daí os sete arquivos (`docs/` e `AGENTS.md`/`CLAUDE.md`) e o teste que confere que
  existem.

## 2026-12-13: testes, portões e mexer o mínimo
- "Quero que existam testes/portões, regressão, sei lá, pesquise aselhores práticas para um
  projeto desse, para evitar acúmulo/retorno de bugs. Tbm temos que mexer o mínimo possível
  no código, mantendo a modularidade original, o tipo de escrita, cuidado, etc".
  Daí os testes de caracterização, o portão no GitHub e a pasta `expansion/`.

## 2026-12-12 e 13: o plano e a essência (conversa de revisão do projeto)
- "não quero descaracterizar o projeto do Akita… manter fidelidade".
- "Não, não vou perturbar ele. Tô trabalhando na minha cópia. E adorei o projeto que vc
  escreveu. Apenas ressaltei que não quero perder a essencia". O Akita não é contatado.
- "podemos expandir a história… sem ferir o lore original". Ver `HISTORIA.md`.
- Os nomes técnicos ficam (porta E, relé, RAM…), com rodadas leves e divertidas.
- O plano aprovado é o documento "Plano de rodadas e travas para a Oficina do Computador".
