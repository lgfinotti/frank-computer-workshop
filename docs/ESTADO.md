# Estado

Atualizado em 2026-12-13.

## Onde parou
- Branch `claude/oficina-capitulo-1`: testes do original, portão no GitHub, documentação e o
  capítulo 1 inteiro (momentos na cena, «Desafio cumprido», pontes, abertura, Missão de
  bancada 1, fecho e trava opcional no Guia). Vai para a `main` por PR; juntar é do Leandro.
- Branch `claude/oficina-capitulo-2`, feita em cima da do capítulo 1 (PR próprio, que aponta
  para a branch do capítulo 1 enquanto ela não estiver na `main`): o capítulo 2 («Envie um
  sinal»): revisão de abertura, momentos de «Bits», «Códigos» e «Encomendas», a quarta luz
  dentro de «Bits», desafios, pontes, Missão de bancada 2 e fecho.
- Branch `claude/oficina-capitulo-3`, feita em cima da do capítulo 2 (PR próprio, que aponta
  para a branch do capítulo 2): o capítulo 3 («Guarde uma mensagem»): revisão de abertura,
  momentos de «A bandeira fica no alto», «Armários» e «Quando a energia cai», desafios,
  pontes, Missão de bancada 3 e fecho.
- Próximo: os capítulos 4 e 5, um por vez.

## Escolhas do capítulo 3 (para o Leandro conferir)
- A Missão de bancada 3 usa a gaveta de memória da bancada do Akita (etapa 3: capturar o sinal
  na RAM, salvar na flash, restaurar da flash), com os nomes dos botões dele. A Caixa-Luz não
  tem ROM nem armários; a bandeira e os armários entram nas falas da missão, e a ROM fica só
  na lição «Quando a energia cai».
- O último passo da missão pede o 5 de volta sem mexer nas chaves: assim só a flash resolve
  (capturar de novo daria 2).
- Em «Quando a energia cai», cada momento só fecha quando a energia volta, não no estado em
  que a bancada já está.
- Na lição da tempestade, as falas usam a bancada, a gaveta e o cartão de partida (imagens do
  próprio Akita); o nome RAM, flash ou ROM só chega depois que a criança viu o que aconteceu.
  Ajustado depois da pergunta do Leandro sobre os termos entrarem de modo fluido. Os quadros
  do laboratório do Akita já trazem os rótulos, e ficam como estão.
- O fecho fala do número que voltou da flash, e não de um desenho, porque a missão guarda um
  número na Caixa-Luz.
- A revisão de abertura é de bits e soma, na Caixa-Luz com as três chaves.

## Escolhas do capítulo 2 (para o Leandro conferir)
- A lição-ponte «Uma quarta luz» (7b do plano) ficou dentro de «Bits», por decisão do Leandro
  (ver `DECISOES.md`): aparece depois do desafio de «Bits», num quadro próprio da Nori com
  quatro luzes (8, 4, 2 e 1). São 5 momentos com números de 8 a 15 e o desafio 9, 12 e 15.
  As 21 lições e a trilha do Akita ficam como estão. O caminho para «Códigos» só aparece no
  fim da quarta luz.
- No desafio de «Bits», depois do 5 e do 7, a página sorteia três números de 0 a 7 (sem o 5
  e o 7) e pede um de cada vez, na voz da Lumi.
- A revisão de abertura é na Caixa-Luz pequena, com as três regras do capítulo 1. Fica
  guardada como feita, como a missão.
- Na Missão de bancada 2, a Caixa-Luz mostra «Sinal: 101 = 5», do jeito da bancada do Akita.
- No somador, a criança vê primeiro as caixas e as soltas; os nomes vai-um e soma só chegam
  no último momento.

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
- Conteúdo novo: `expansion/` (`chapter1.js` a `chapter3.js` são os capítulos; `practice.js` desenha na página).
- Testes: `tests/` (ver `TESTES.md`).
- Regras: `AGENTS.md` (e `CLAUDE.md`, que aponta para ele).
