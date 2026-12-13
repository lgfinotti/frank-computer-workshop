# Estado

Atualizado em 2026-12-13.

## Onde parou
- Branch `claude/oficina-capitulo-1`: testes do original, portão no GitHub, documentação e o
  capítulo 1 inteiro (momentos na cena, «Desafio cumprido», pontes, abertura, Missão de
  bancada 1, fecho e trava opcional no Guia). Vai para a `main` por PR; juntar é do Leandro.
- Próximo, depois que o Leandro olhar o capítulo 1 com o Luiz: os outros capítulos, um por vez.

## Escolhas do capítulo 1 (para o Leandro conferir)
- Os textos novos ficam em pares [inglês, português] dentro de `expansion/`, como no
  `lessons.js`, em vez de entrar na lista de traduções do Akita (`i18n.js` fica intacto).
- Na primeira lição, os momentos usam as duas aberturas que o laboratório já tem
  (interruptor e bateria).
- Palpite diferente do que a máquina mostrou: o momento volta uma vez, no fim da cena. É o
  «situação parecida» do plano, feito com a mesma situação.
- A trava só vale depois de lição com desafio conferido. Por isso «Bits», a lição depois de
  «Regras», também espera o desafio de «Regras».
- A missão de bancada usa uma Caixa-Luz própria, já com lâmpada e chaves, e não mexe na
  bancada de verdade da criança.
- As fotos das telas são para olhar; não se comparam pixel a pixel (ver `TESTES.md`).
- O Guia e o estilo novo entram por `expansion/practice.js`, sem mexer no `index.html` nem no
  Guia do Akita.

## Aberto
- Os testes do navegador só rodam no GitHub (ver `ACHADOS.md` 2).
- Proteger a `main` (aceitar junção só com o portão verde) é ajuste do Leandro no GitHub.

## Onde fica cada coisa
- Conteúdo novo: `expansion/` (`chapter1.js` é o capítulo 1; `practice.js` desenha na página).
- Testes: `tests/` (ver `TESTES.md`).
- Regras: `AGENTS.md` (e `CLAUDE.md`, que aponta para ele).
