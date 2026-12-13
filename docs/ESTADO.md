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
- Branch `claude/oficina-capitulo-4`, feita em cima da do capítulo 3 (PR próprio, que aponta
  para a branch do capítulo 3): o capítulo 4 («Acorde o computador»): revisão de abertura nas
  quatro luzes, momentos de «O ritmo da máquina», «Oriente Tico», «O código da máquina»,
  «Busque, entenda, faça», «Pule ou volte» e «Desenhe com bits», a lição-ponte «Ordens em
  palavras» dentro de «Oriente Tico», a etapa «Atrás do zero» (números negativos) dentro de
  «Pule ou volte», desafios, pontes, Missão de bancada 4 e fecho.
- Branch `claude/oficina-treino`, feita em cima da do capítulo 4 (PR próprio, que aponta
  para a branch do capítulo 4): treinar de novo qualquer etapa passada, com botões em cada
  lição (escolha do Leandro, 13/12). «Recomeçar os momentos» aparece assim que um momento
  ficou para trás; o desafio cumprido, o das partes depois da lição, a missão e a revisão da
  Caixa-Luz ganham «Fazer de novo»; «Pule ou volte» ganha «Abrir «Atrás do zero»» depois do
  desafio. Nada do que foi cumprido é desmarcado, e não há nota, ponto ou coleção.
- Branch `claude/oficina-capitulo-5`, feita em cima da do treino (PR próprio, que aponta para
  a branch do treino): o capítulo 5 («Desenhe o caminho de volta»): revisão de abertura no
  quadradinho do Tico, momentos de «Digite o caminho», «Repita um padrão» e «Abra a máquina»,
  desafios, pontes, Missão de bancada 5 (a Caixa-Luz fica completa), fecho e o projeto livre
  21b. É o último capítulo do plano.
- Branch `claude/oficina-revisao`, feita em cima da do capítulo 5 (PR próprio, que aponta
  para a branch do capítulo 5): a revisão da equipe de pedagogia, roteiro e fidelidade ao
  Akita, nos capítulos 1 a 5 (ver «Escolhas da revisão» abaixo e `DECISOES.md`).
- Branch `claude/oficina-ux`, feita em cima da revisão (PR próprio, que aponta para a branch
  da revisão): a revisão de UX para crianças e do código contra o jeito do Akita (ver
  «Escolhas da revisão de UX» abaixo). Sete mudanças grandes esperam a decisão do Leandro.

## Escolhas da revisão de UX (para o Leandro conferir)
- Os pareceres: `docs/revisao-ux-2026-12-13/` (código, interação, leitura e visual,
  motivação). A equipe leu o código e o texto; as fotos das telas do GitHub não baixam na
  nuvem.
- Entrou direto (pequeno): letra das falas e da tarefa em 16, botões da prática com 44 px de
  altura e letra 15, o palpite numa etiqueta lilás («Seu palpite: …»), «Seguir» virou
  «Continuar», os recados à criança em letra de texto, «Recomeçar os momentos» mais fácil de
  tocar, ● e ○ nas chaves da Caixa-Luz da missão, um traço entre os grupos de botões da
  missão, tábuas do Tico menores no celular, e o foco que caía em «Recomeçar» (achado 13).
- No código: as três "espiadas" viraram chamadas do Akita (achado 14), o passo de fase da CPU
  foi para o `Board` (achado 12), os ajudantes dos capítulos foram para `expansion/shapes.js`,
  duas cores fora da paleta trocadas por cores do `styles.css` e comentários com nomes e datas
  encurtados. O leitor de programas do capítulo 5 continua próprio, agora com o nome
  `spelled`: o compilador do Akita desdobra o REPITA, e o desafio precisa ver o programa
  como foi digitado.
- Esperam o Leandro: desafio só no fim da cena; o resultado rolando para a vista; saída para o
  momento travado; encaixar a peça na Caixa-Luz de verdade no fim de cada capítulo; o
  «Desafio cumprido» marcando a lição e três reações por personagem; a abertura uma fala por
  vez; dividir `practice.js` em partes, como o Akita separa os arquivos dele.

## Escolhas da revisão (para o Leandro conferir)
- Os pareceres: `docs/revisao-2026-12-13/`. Só texto e ordem dos botões mudaram; nenhum
  arquivo do Akita.
- Linha do tempo: no capítulo 1, o dia passa antes da luz noturna; no 2, quem está longe é o
  Tico, e quem fala da estação é a Lumi ou a Nori; no 3, a tempestade vem chegando na lição e
  só cai na missão.
- Nomes dos botões como estão na tela do Akita: INICIAR, «Dar um pulso», «Erguer bandeira»,
  «Soltar botão», «Baixar bandeira», «Capturar sinal na RAM» e os da missão 5.
- Perguntas com duas respostas ou com a resposta na fala foram trocadas: 10 é dois (não dez),
  a página nova do livro de códigos (a criança acha o padrão livre), o contador com Segurar
  (resposta 0), o quadrado torto (lado 4), a maior luz que cabe no 12.
- «Atrás do zero»: as tábuas vêm antes da regra; o termômetro é o do congelador (−18); a
  volta diz que a contagem da estação para no zero; o Guia explica, para adultos, por que a
  máquina testa o zero (somar −1 em 8 bits).
- «Desenhe com bits»: o 2 + 4 fica só para o desafio; um momento de conversa lembra que o
  quarto quadradinho vale 8, como a quarta luz da Nori.
- Missão 4 com opções em palavras e o armário 0 da RAM apresentado.
- Falas na primeira pessoa quando o personagem fala de si.
- As quatro mudanças grandes e a ordem própria dos botões: ver `DECISOES.md`.

## Escolhas do capítulo 5 (para o Leandro conferir)
- O laboratório de texto do Akita não avisava o estado. Uma instrução de duas linhas em
  `labs.js` resolve (ver `MUDANCAS_NO_ORIGINAL.md`).
- Os momentos leem o programa que a criança digitou, em português ou inglês (AVANCE e
  FORWARD valem o mesmo). Cada momento só fecha quando o programa roda; digitar não basta.
- «Repita um padrão» pergunta antes se a criança já sabe fazer o computador repetir ordens
  (ver `DECISOES.md`). Quem diz que sabe pode ir direto ao desafio.
- O desafio de «Repita um padrão» pede um quadrado com REPITA e depois um maior mudando só o
  tamanho do lado; o de «Abra a máquina» pede o AVANCE 1 uma instrução por vez até a casa
  acender (o sétimo passo).
- A revisão de abertura é num quadradinho de 5 por 5, com o Tico e três botões (Avance, Vire
  à direita, Vire à esquerda): a criança diz antes para onde o nariz vai apontar.
- A Missão de bancada 5 usa a tela de desenho da bancada do Akita (a etapa 5 dele), com o
  desenho inicial dele (AVANCE SINAL, DIREITA 90, AVANCE 2). Cada passo pede o palpite antes.
  No fim, a Caixa-Luz está completa.
- O projeto livre 21b aparece depois do fecho e espera um adulto. O Guia para adultos de
  «Abra a máquina» tem o botão «Vi a letra». Nada é corrigido nem pontuado.

## Escolhas do capítulo 4 (para o Leandro conferir)
- O plano pede três mudanças na trilha do Akita (rota antes do relógio, lição-ponte 14b,
  SUBTRAIR 1 no lugar de SOMAR -1 e 4 bits no acumulador). O Leandro escolheu não mexer no
  original (ver `DECISOES.md`): a lição-ponte «Ordens em palavras» fica dentro de «Oriente
  Tico», depois do desafio dele, e a ordem e as instruções do Akita ficam como estão.
- A etapa «Atrás do zero» (pedido do Leandro, fora do plano) abre dentro de «Pule ou volte»,
  na hora em que a contagem encontra o SOMAR −1 do Akita. Antes do palpite, a Lumi e o Tico
  estranham "somar com menos", e a criança diz se já sabe o que é um número com tracinho na
  frente e o que acontece quando soma. «Ainda não sei» abre as tábuas numeradas do cais, de −5
  a 5 (5 momentos, sem desafio próprio), e depois a contagem segue. «Sei, sim» ganha o convite
  do Tico para andar nas tábuas mesmo assim; quem vai direto e erra a contagem recebe as
  tábuas como ajuda. A
  pesquisa e o porquê de cada escolha estão em `DECISOES.md`. A máquina do Akita não guarda
  negativos, e a etapa não diz que guarda.
- O SOMAR −1 do Akita fica como está. A fala do momento só mostra a ordem; o que ela fez
  aparece depois de a criança ver: «SOMAR −1 tirou 1».
- «Ordens em palavras» tem quadro próprio da Nori: uma lista de ordens (CARREGAR, SOMAR,
  SAÍDA) que a criança cumpre uma por vez, com o acumulador e a saída à vista. No desafio, o
  botão de cumprir espera o palpite: primeiro pensar, depois rodar.
- «O código da máquina» só fecha um momento quando os bits que estão nas luzes foram enviados.
  Mudar um bit depois não conta.
- O desafio de «Desenhe com bits» pede dois casos, 2 + 3 e depois 2 + 4: a criança escolhe o
  desenho da janela antes de SAÍDA.
- A Missão de bancada 4 usa a CPU da bancada do Akita (pegar número da RAM, pulso do relógio)
  e um botão novo, «Passo de fase», que só existe na Caixa-Luz pequena da missão
  (`stepCPUPhase` no `Board` do Akita, ao lado do pulso dele, uma fase por vez). Cada passo pede o palpite antes do «Mostrar».
- A revisão de abertura usa as quatro luzes da Nori (13, 0110) e o endereço de um armário.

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
- Conteúdo novo: `expansion/` (`chapter1.js` a `chapter5.js` são os capítulos; `practice.js` desenha na página).
- Testes: `tests/` (ver `TESTES.md`).
- Regras: `AGENTS.md` (e `CLAUDE.md`, que aponta para ele).
