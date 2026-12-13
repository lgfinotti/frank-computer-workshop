# Testes e portão

O site não tem pacotes nem montagem. Os testes ficam todos em `tests/`, com a lista de pacotes
deles (só o Playwright, para o navegador).

## Como rodar
Da pasta `tests/`:
- Primeira vez: `npm ci` e `npx playwright install chromium`.
- Sem navegador (rápido): `npm run unit`.
- No navegador: `npm run browser`.
- O portão inteiro: `npm run gate` (os dois).
- Regravar as "fotos" dos testes de unidade: `UPDATE_SNAPSHOTS=1 npm run unit`. Só com uma
  mudança combinada; nunca para fazer um teste do original passar.

## O que cada um confere
- `unit/original.test.mjs`: grava como o original funciona hoje (caracterização). As 21 lições
  e os textos nas duas línguas, os laboratórios e as peças da bancada, as traduções, o
  compilador do Tico (desenhos e erros), a máquina (soma e contagem fase por fase) e a
  montagem inteira da Caixa-Luz. As "fotos" ficam em `snapshots/original.json`. Em 13/12 a
  contagem de textos da tela foi de 260 para 264: o teste conta os textos de `t()` de todo
  arquivo da raiz, e a prática passou a morar na raiz (decisão do Leandro, `DECISOES.md`).
- `unit/docs.test.mjs`: os sete arquivos de documentação existem, o `ESTADO.md` tem data,
  nenhum arquivo do Akita sumiu, todo arquivo dele que mudou está em
  `MUDANCAS_NO_ORIGINAL.md`, o texto do `README.md` do Akita não mudou e o site segue sem pacotes.
- `browser/original.test.mjs`: abre o site do Akita (tirado do commit `d4f6671` com
  `git archive`) e esta cópia lado a lado, nas duas línguas, em computador e tablet, e exige
  que tudo o que o original mostra continue igual. As peças novas são marcadas com
  `data-practice` e ficam de fora da comparação. Também aperta cada botão de cada
  laboratório, marca lição como concluída, abre o Guia e monta a Caixa-Luz. Sem erro no
  console. Tira fotos das telas para `artifacts/` (não vão para o git).

- `unit/chapter1.test.mjs`: o capítulo 1 sem navegador. Lições na ordem, número de momentos,
  quem fala; toda fala nas duas línguas, traduzida e com até 20 palavras (os textos do Guia
  para adultos ficam fora do limite; as palavras de botões e avisos são lidas de
  `practice.js`, `practice-ui.js` e `practice-boards.js` e traduzidas pela tabela do
  `i18n.js`); só Lumi, Tico e Nori; cada resposta dos momentos bate
  com a tabela verdadeira do circuito; uma cena jogada inteira, com um palpite diferente que
  volta uma vez no fim; os desafios; os seis passos da missão resolvidos no `Board` do Akita;
  o que fica guardado no navegador. Desde as mudanças de UX (13/12): o momento travado (cinco
  mudanças diferentes no laboratório, a mesma repetida não conta) ganha «Pular este momento»,
  que manda o momento para o fim uma vez; «Já sei: quero o desafio» leva ao desafio; cada
  personagem tem três reações diferentes para cada caso.
- No navegador, os testes dos capítulos leem a abertura fala por fala (`readOpening`, em
  `helpers/browser.mjs`), conferem que a revisão espera a abertura, que o desafio só aparece
  depois dos momentos (ou do «Já sei»), que cumprir o desafio marca a lição na trilha sem
  apertar «Marcar como concluída» e que a missão leva à Caixa-Luz da criança (`#build`).
- `unit/chapter2.test.mjs`: o capítulo 2 sem navegador, no mesmo jeito do capítulo 1. As
  respostas dos momentos são conferidas contra todos os estados que os laboratórios de bits e
  do somador podem mostrar (e o livro de códigos do Akita). Os desafios: 7 sem o 5 antes não
  conta; os três números sorteados são diferentes, de 0 a 7, sem o 5 e o 7; 101 lido nos dois
  livros sem mudar luz; os quatro casos do somador. A revisão e a missão resolvidas no
  `Board` do Akita, com os sinais 5, 6, 7, 3 e 2. A quarta luz: cada momento só usa números
  de 8 a 15, as respostas batem com as quatro luzes, e o desafio pede 9, 12 e 15 nessa ordem.
- `unit/chapter3.test.mjs`: o capítulo 3 sem navegador. Os três laboratórios do Akita
  (bandeira, armários e bancada que desliga) são refeitos no teste botão por botão, e cada
  cena é jogada neles: as respostas são as que o laboratório mostra. Um momento de «Quando a
  energia cai» não fecha no estado inicial nem só com a energia desligada. Os desafios:
  baixar sem soltar antes não conta; olhar o armário 3 não vale pelo 1, e regravar o armário
  2 recomeça; sem a segunda edição não conta, e volta o desenho salvo. A revisão e a missão
  resolvidas no `Board` do Akita com a gaveta de memória; mandar 5 de novo não vale por
  trazer da flash.
- `unit/chapter4.test.mjs`: o capítulo 4 sem navegador. Os laboratórios do Akita (relógio,
  rota, livro de códigos e CPU) são refeitos com a própria máquina dele (`Machine`,
  `compileTurtle`, os programas de contagem e de soma), e cada cena é jogada neles. O nome
  técnico nunca aparece antes do momento que o mostra. A rota só fecha depois de Tico andar;
  o código só fecha com os bits enviados. «Ordens em palavras» jogada no quadro de ordens, e o
  desafio pede o palpite antes de rodar. Os desafios: segurar o contador desde o começo não
  vale; a rota precisa de três passos e uma virada; SOMAR antes de CARREGAR não vale; passo de
  instrução inteiro não mostra as fases; os dois saltos; os dois desenhos em ordem. A revisão
  nas quatro luzes e a missão resolvidas no `Board` do Akita, com cada palpite batendo.
  «Atrás do zero»: cada momento jogado nas tábuas, o nome «negativo» só no último, ir e voltar
  não vale por 3 passos para trás, o sinal − nos números, e a prova de que a máquina do Akita
  vai de 0 a 255 (por isso a trilha é do Tico). A pergunta fica no momento do SOMAR −1 (só
  ali) e é sobre o que é o número e o que a soma faz; a fala não conta antes o que ele faz; o
  palpite espera a criança escolher o caminho; quem sabe recebe o convite para as tábuas
  mesmo assim; só os caminhos oferecidos valem, nenhum é erro, e o caminho fica para aquele
  momento até recomeçar.
- `unit/gate.test.mjs`: confere o próprio portão. Um teste que sempre falha, pulado do jeito
  dos testes do navegador, tem que deixar o portão vermelho quando o navegador existe, e só
  ser pulado (com o motivo) quando não existe (ver `ACHADOS.md` 3).
- `browser/chapter1.test.mjs`: o capítulo 1 jogado como a criança joga, em português no
  computador: abertura, todos os momentos com os botões do próprio laboratório, cada desafio
  até o «Desafio cumprido», as pontes, a missão de bancada e o fecho; recarrega a página e
  confere que ficou guardado. Um palpite diferente mostra a dica do personagem (sem «certo»
  ou «errado») e o momento volta. A trava: ligada no Guia, a lição seguinte fica fechada e o
  «Marcar como concluída» espera o desafio. No tablet, nas duas línguas, nada passa da
  largura da tela. Sem erro no console. Depois de «Continuar», o foco do teclado vai para um
  palpite, não para «Recomeçar os momentos» (achado 13). Na lição «power», os testes leem a
  abertura antes (`readOpening`), porque no capítulo 1 os momentos esperam por ela.
- `browser/compact.test.mjs`: o capítulo 1 com uma fala por vez, numa tela de notebook
  (1024x768). A abertura vem dentro do painel, uma fala de cada vez, e os momentos esperam
  por ela; lida, ela sai e não volta ao recarregar. Só brilha o que fazer agora: o botão da
  fala, os palpites, o laboratório na vez dele, o «Continuar». O palpite e o primeiro botão
  do laboratório cabem juntos na tela. Pedindo menos movimento, o brilho fica parado. O
  capítulo 2 continua com a caixa de abertura de antes.
- `browser/adventure.test.mjs`: a aventura do farol leva às lições. Com a trava ligada, depois
  de acender o farol (parte 1) aparece «Treine o capítulo 1 nas lições», que abre a lição
  «power», e o «Próximo capítulo» espera os desafios do capítulo 1; com eles cumpridos, a
  aventura segue para a parte 2. Com a trava desligada, o convite aparece e a parte 2 abre na
  hora, como no original.
- `browser/lock.test.mjs`: a trava começa ligada na primeira visita (a lição seguinte fica
  fechada) e, desligada no Guia, continua desligada depois de recarregar. Os outros testes de
  navegador começam com a trava desligada (`freshPage`), a não ser que peçam `lock: 'on'`.
- `browser/chapter2.test.mjs`: o capítulo 2 jogado em português: revisão de abertura, todos
  os momentos com os botões do laboratório, a quarta luz da Nori depois do desafio de «Bits», os desafios (os números sorteados são lidos da
  página, como a criança lê), as pontes, a missão e o fecho, e o que fica guardado depois de
  recarregar. Um palpite diferente mostra o número que as luzes fazem e a dica da Lumi. No
  tablet, nas duas línguas, nada passa da largura da tela.
- `browser/chapter3.test.mjs`: o capítulo 3 jogado em português, com os botões dos próprios
  laboratórios: revisão, momentos, desafios, pontes, a missão (a RAM mostra 5) e o fecho, e o
  que fica guardado depois de recarregar. O momento da bandeira espera soltar o botão, e um
  palpite diferente volta no fim. No tablet, nas duas línguas, nada passa da largura da tela.
- `browser/train-again.test.mjs`: treinar de novo. «Recomeçar os momentos» só depois do
  primeiro momento e volta ao momento 1; o desafio cumprido feito de novo, com o sinal no
  quadro do desafio à vista o tempo todo; as tábuas do Tico abertas de novo; o desafio de
  «Ordens em palavras» de novo, direto no palpite; a Missão de bancada 4 desde o primeiro
  passo. Em todos, a lista do que foi cumprido continua igual.
- `browser/chapter4.test.mjs`: o capítulo 4 jogado em português: revisão nas quatro luzes,
  momentos com os botões dos laboratórios do Akita, «Ordens em palavras» depois do desafio da
  rota (o botão de rodar espera o palpite), «Atrás do zero» no SOMAR −1 de «Pule ou volte»
  (a criança diz «Ainda não», a contagem espera as tábuas e segue depois), desafios, pontes, a missão (o «Mostrar» espera o
  palpite em cada passo) e o fecho, e o que fica guardado depois de recarregar. Um momento do
  código não fecha só mudando bits. Quem diz «Sei, sim» recebe o convite e pode ir «Direto
  para a contagem» sem as tábuas; se errar a contagem, as tábuas abrem e o «Próximo» espera por elas. No tablet, nas duas línguas, nada
  passa da largura da tela.

- `unit/chapter5.test.mjs`: o capítulo 5 sem navegador. Lições na ordem (5, 5 e 4 momentos),
  revisão de 3, missão de 6 com palpite; textos nas duas línguas e até 20 palavras; só Lumi,
  Tico e Nori; o mesmo programa em português ou inglês; cada lição jogada até o fim numa
  cópia da mesa de texto do Akita; programa e laço só depois da cena; os três desafios; a
  pergunta do REPITA («Sei, sim» pode ir direto ao desafio); a revisão no quadradinho; a
  missão na Caixa-Luz do Akita, contando comandos inteiros de desenho; o projeto livre.
- `unit/fidelity.test.mjs`: a revisão de código de 13/12 e a decisão do Leandro de pôr a
  parte nova dentro da estrutura do Akita. Não há pasta à parte; o `index.html` não liga
  nada da prática (só ganhou o botão de som, 13/12); o
  estilo da prática fica no fim do `styles.css`; as palavras da página estão na tabela do
  `i18n.js`. O Guia e «Marcar como concluída» chamam a prática, sem `MutationObserver` nem
  escuta escondida; o passo de fase da CPU mora no `Board` do Akita.
- `unit/sound.test.mjs`: o som (13/12, `DECISOES.md`). Sem alto-falante nada quebra; os três
  sons são o clique do relé, a campainha e o tique, cada um curto e baixo; o som começa
  ligado, desliga e a escolha fica guardada; só os laboratórios do relé, da porta OU e do
  relógio, a bancada e o relógio da missão tocam algo, e nenhum arquivo da prática toca
  (nada de som para certo, errado ou prêmio); o botão está no topo do Akita, traduzido.
  Em 13/12 a contagem de textos da tela do teste do original foi de 264 para 265 (o nome do
  botão de som).
- `browser/sound.test.mjs`: com um alto-falante de mentira que só conta as notas. No relé,
  apertar o botão do cais dá o clique e a campainha, soltar só o clique, a bateria sozinha
  nada; com o som desligado, nada; a escolha continua depois de recarregar; o sino do
  relógio dá um tique; na porta OU a campainha só toca no caso em que tocaria.
- `unit/review.test.mjs`: a revisão da equipe (13/12). A resposta não fica sempre no primeiro
  botão (no máximo metade, e a ordem é a mesma a cada visita); nenhuma pergunta pede o nome
  antes de dá-lo, e o último momento das dez lições dá o nome na explicação; os fechos dos
  capítulos 1 a 3 falam do caminho de volta; o Guia do capítulo 4 marca as duas pausas.
- `browser/chapter5.test.mjs`: o capítulo 5 jogado em português, digitando os programas no
  laboratório do Akita: revisão, momentos, desafios, pontes, a missão, o fecho e o projeto
  livre confirmado no Guia, que fica guardado depois de recarregar. Quem já sabe repetir
  ordens vai direto ao desafio. Um momento não fecha só digitando. Os botões de treinar de
  novo no capítulo 5. No tablet, nas duas línguas, nada passa da largura da tela.

## No GitHub
`.github/workflows/portao.yml` roda `npm run unit` e `npm run browser` a cada envio e guarda
as fotos das telas como anexo da execução ("telas"). Lá, um navegador que falta faz o teste
falhar (`REQUIRE_BROWSER=1`).
Quando um teste falha lá, o `helpers/github-reporter.mjs` escreve a falha como aviso da
execução (aparece na aba do commit e no PR, com arquivo e linha).
O GitHub avisa que as ações `checkout@v4`, `setup-node@v4` e `upload-artifact@v4` usam um
Node antigo. Por ora é só aviso; trocar de versão quando o aviso virar erro.

## Tempos medidos
- `npm run unit`: cerca de 0,3 s com o capítulo 1 (13/12/2026, nuvem).
- `npm run browser`: cerca de 44 s no GitHub (13/12/2026, commit `608b3ad`); a execução inteira, com a instalação do navegador, cerca de 1,5 min.

## Ainda não feito, e por quê
- Comparar as fotos pixel a pixel com fotos aprovadas: as letras mudam de uma máquina para
  outra, então a foto aprovada num lugar falha no outro. Por ora a comparação é do conteúdo
  (texto, botões e rótulos), e as fotos ficam para olhar.
