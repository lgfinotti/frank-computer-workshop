# Estado

Atualizado em 2026-12-13.

## Onde parou
- 13/12, 18h30: branch `claude/oficina-uma-fala` (PR próprio para a `main`): o capítulo 1 diz
  uma fala por vez, num balão logo acima do laboratório, e um brilho marca o que fazer agora
  (ver `DECISOES.md`). Os outros capítulos não mudaram. Próximo passo: o Luiz testar; com o
  sim do Leandro, levar para os capítulos 2 a 5.
- 13/12, 17h50: tudo na `main` (PR 18, que inclui a trava ligada do PR 17) e publicado no
  GitHub Pages. A aventura do farol do Akita leva a cada capítulo das lições; a trava começa
  ligada. As branches `claude/oficina-farol` e `claude/oficina-trava-ligada` já estão na `main`
  e podem ser apagadas no GitHub (daqui a nuvem não apaga branch).
- 13/12: as mudanças do Akita (`af0fc4f`, `d4f6671`) foram juntadas na branch `claude/oficina-atualizar`
  (PR em cima do 13); 101 testes unitários e 39 de navegador passam.
- Nada foi juntado na `main` ainda (conferido em 13/12, 16h40). Os PRs 1 a 14 estão abertos,
  um em cima do outro. O PR 15 leva tudo de uma vez para a `main`, a partir da branch
  `claude/oficina-atualizar`, que já contém os PRs 1 a 14 e as mudanças do Akita: juntar só o
  15, com "Create a merge commit", e fechar os outros (o PR 12 fica superado pelo 15).
  Conferido em 13/12: as mudanças do Akita entraram sem conflito; nos 4 arquivos mexidos pelos
  dois lados (`board.js`, `i18n.js`, `index.html`, `workbench.js`) as linhas dele e as nossas
  ficaram iguais às de cada lado. Os PRs 1 a 7 trazem os testes do original, o portão no GitHub, a
  documentação, os capítulos 1 a 5 inteiros, o treino de qualquer etapa passada e a revisão
  da equipe de pedagogia e roteiro.
- Branch `claude/oficina-ux` (PR 8, aponta para a branch da revisão): os ajustes pequenos da
  revisão de UX para crianças e do código contra o jeito do Akita.
- Branch `claude/oficina-estrutura`, feita em cima da do PR 8 (PR próprio): a parte nova sai
  da pasta à parte e entra na estrutura do Akita (decisão do Leandro, 13/12; ver
  `DECISOES.md` e o mapa em `MUDANCAS_NO_ORIGINAL.md`). Só muda de lugar: o que a criança vê
  é o mesmo, menos a palavra «Avançar» no botão da grade do Tico, que é a do Akita.
- Branch `claude/oficina-ux-sete`, feita em cima da do PR 9 (PR próprio): as sete mudanças de
  UX que o Leandro aprovou (ver `DECISOES.md`). Uma linha de `app.js` a mais: o desafio
  cumprido aperta o «Marcar como concluída» do Akita.
- Branch `claude/oficina-som`, feita em cima da do PR 10 (PR próprio): som na oficina
  (pedido do Leandro, 13/12; pesquisa e escolhas em `DECISOES.md`). Clique do relé, campainha
  e tique do relógio, e um botão de som no topo.
- Branch `claude/oficina-publicar`: publica as duas versões no GitHub Pages, a com prática na
  raiz e a original do Akita em `/original/` (ver `PUBLICACAO.md`).
- Próximo: o que o Leandro pedir.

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
  foi para o `Board` (achado 12), os ajudantes dos capítulos foram para o topo de `moments.js`,
  duas cores fora da paleta trocadas por cores do `styles.css` e comentários com nomes e datas
  encurtados. O leitor de programas do capítulo 5 continua próprio, agora com o nome
  `spelled`: o compilador do Akita desdobra o REPITA, e o desafio precisa ver o programa
  como foi digitado.
- As outras sete foram aprovadas (13/12) e estão na branch `claude/oficina-ux-sete`. A quarta
  ficou diferente do proposto: a missão não vai para a bancada salva da criança (apagaria a
  máquina dela); no fim de cada capítulo um botão leva até lá.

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
- As falas novas ficam em pares [inglês, português] em `moments.js`, como no `lessons.js`;
  as palavras de botões e avisos entram na tabela do `i18n.js` do Akita.
- Na primeira lição, os momentos usam as duas aberturas que o laboratório já tem
  (interruptor e bateria).
- Palpite diferente do que a máquina mostrou: o momento volta uma vez, no fim da cena. É o
  «situação parecida» do plano, feito com a mesma situação.
- A trava só vale depois de lição com desafio conferido. Por isso «Bits», a lição depois de
  «Regras», também espera o desafio de «Regras».
- A missão de bancada usa uma Caixa-Luz própria, já com lâmpada e chaves, e não mexe na
  bancada de verdade da criança (o Leandro aprovou levá-la para a bancada de verdade; vem
  com as mudanças de UX).
- As fotos das telas são para olhar; não se comparam pixel a pixel (ver `TESTES.md`).
- O Guia do Akita chama `extendGuide` de `practice.js`; o estilo novo fica no fim do
  `styles.css`. O `index.html` é o do Akita.

## Aberto
- Os testes do navegador só rodam no GitHub (ver `ACHADOS.md` 2).
- Ligar o Pages (Settings → Pages → Source: GitHub Actions), depois de juntar o PR 12.
- Proteger a `main` (aceitar junção só com o portão verde) é ajuste do Leandro no GitHub.

## Onde fica cada coisa
- Conteúdo novo: `moments.js` (um bloco por capítulo), `rounds.js` (a lógica dos momentos),
  `practice.js`, `practice-ui.js` e `practice-boards.js` (desenham na página), palavras no
  `i18n.js` e estilo no fim do `styles.css`. Som: `sound.js` (três sons e o botão de ligar).
- Testes: `tests/` (ver `TESTES.md`).
- Regras: `AGENTS.md` (e `CLAUDE.md`, que aponta para ele).
