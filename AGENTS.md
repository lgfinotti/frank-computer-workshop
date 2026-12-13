# Regras para quem trabalha nesta cópia (pessoa ou IA)

Esta é a cópia do Leandro da Oficina do Computador, do Akita
(`akitaonrails/frank-computer-workshop`, commit `d5f5f20`). A cópia acrescenta prática
curta dentro da história para uma criança de 9 anos, sem mudar o jeito da Oficina.

## Antes de começar
1. Leia `docs/ESTADO.md` (onde parou) e `git log --oneline | head -20`.
2. Só o que a tarefa toca: `docs/HISTORIA.md` para texto novo, `docs/MUDANCAS_NO_ORIGINAL.md`
   antes de tocar num arquivo do Akita, `docs/TESTES.md` para rodar os testes.

## A essência que não se perde
- Uma máquina só, a Caixa-Luz, montada peça por peça. Toda rodada usa a peça daquele capítulo.
- História primeiro. As rodadas são momentos da cena, ditas pelo personagem da lição.
  A criança dá o palpite, testa no laboratório e vê o resultado na máquina, sem "certo" ou "errado".
- O nome técnico vem depois da situação do dia a dia. O último momento de uma lição pergunta
  sobre a ideia, nunca "Como se chama…?"; o nome vem na explicação (revisão de 13/12).
- Os botões de palpite aparecem numa ordem própria (`arranged`, em `rounds.js`), para a
  resposta não ficar sempre no primeiro. Escreva as opções em qualquer ordem.
- Sem nota, pontos, relógio ou coleção. A recompensa é a estação funcionando.
- Tudo em português e inglês.
- O repositório é público: nenhum nome das crianças da família nos arquivos. Escreva "a criança de
  9 anos", "as crianças".
- Pergunta para cada decisão nova: "isso parece parte da mesma oficina?"

## Como mexer no código
- Não há pasta à parte (Leandro, 13/12: "melhor fazer isso dentro da lógica dele"). A parte nova
  fica na raiz, cada arquivo ao lado do arquivo do Akita que faz a mesma coisa: `moments.js`
  (como `lessons.js`), `rounds.js` (como `board.js`), `practice-ui.js` (como `lab-ui.js`),
  `practice-boards.js` (como `story-labs.js`) e `practice.js` (a parte da página da lição).
  O som fica em `sound.js`; som novo só para algo da história que faz barulho, depois de um
  toque, nunca para "certo", "errado" ou prêmio (`docs/DECISOES.md`, 13/12).
  Palavras da página vão na tabela do `i18n.js`, com `t()`; estilo no fim do `styles.css`, com
  classes `practice-*` (como as `bench-*` dele). Mesmo estilo dele: módulos ES simples, sem
  pacotes, sem montagem, nomes em inglês, aspas simples, ponto e vírgula, comentários curtos.
- Nos arquivos do Akita entram só pontos de ligação pequenos. Cada um vai para
  `docs/MUDANCAS_NO_ORIGINAL.md` no mesmo commit, com o motivo. O portão confere.
- O `README.md` do Akita não muda. O site continua sem `package.json` na raiz.
- Os pacotes de teste ficam só em `tests/`.
- Como o novo se liga ao Akita: cada laboratório avisa o que mostra pelo evento `lab-state`
  (função `report` de `lab-ui.js`); `app.js` chama `mountPractice` ao abrir uma lição,
  `practiceWaits` no clique de «Marcar como concluída» e `extendGuide` ao desenhar o Guia.
  Cada elemento novo na página leva `data-practice`.
- A prática é chamada pela página do Akita; ela não vigia a página dele (nada de
  `MutationObserver` nem de escuta escondida). Regra da máquina mora no arquivo dele (por
  exemplo, `Board.stepCPUPhase`, ao lado do `stepCPU`), não copiada.
- Os ajudantes dos capítulos (`choice`, `line`, `lab`, `talk`, `number`, `signed`, `step`,
  `predict`) ficam no começo de `moments.js`. Comentários curtos, sobre o código; quem pediu e
  quando vai em `docs/`.
- Capítulo novo: um bloco `chapterN` em `moments.js`, no formato do `chapter1`, posto na
  lista `chapters` do fim do arquivo, com os testes dele em `tests/unit/` e `tests/browser/`.
  O `chapter2` mostra as partes opcionais: um momento pode ler o laboratório do seu jeito
  (`read`) e dizer o que viu (`results`); um desafio pode sortear (`setup`) e mudar o pedido
  (`prompt`, `target`); a revisão de abertura (`review`) e a missão dizem que botões da
  Caixa-Luz pequena aparecem (`controls`); uma lição pode ter uma parte depois do desafio, com
  quadro de luzes próprio (`extra`, a quarta luz de «Bits»). O `chapter3` acrescenta a
  gaveta de memória do Akita na Caixa-Luz pequena (`controls: [..., 'memory']`, com
  `start: { installed: 3, tested: 3 }`) e um momento que só fecha depois de a criança mexer
  no laboratório (`needsTest`). O `chapter4` acrescenta: um quadro de ordens na parte
  `extra` (`board: 'orders'`, cada momento com seu `program`), a revisão de abertura nas
  quatro luzes (`review.board: 'lights'`), um desafio cuja resposta depende do caso
  (`answer` como função) e que pede mais de um caso (`again`), a CPU na Caixa-Luz pequena
  (`controls: [..., 'cpu']`) e passos de missão que pedem o palpite antes (`predict`). E as
  tábuas do Tico (`board: 'path'`, com `planks` e um `start` por momento), na etapa «Atrás do
  zero», que é um desvio (`detour` da lição, com `back` como fala de volta): um momento com
  `fork` primeiro pergunta o caminho (`Scene.take`; um `invite` faz uma segunda pergunta
  depois de uma das respostas), e os caminhos de `opens` abrem o desvio.
  O `chapter5` acrescenta: momentos que leem o programa digitado no laboratório de texto
  do Akita (`spelled` traduz AVANCE, DIREITA, REPITA… para as palavras dele); um `fork` com
  `skip`, cujos caminhos vão direto ao desafio (quem já sabe repetir ordens); a revisão no
  quadradinho do Tico (`review.board: 'grid'`); a tela de desenho do Akita na Caixa-Luz
  pequena (`controls: [..., 'drawing']`, com `start: { installed: 5, tested: 4 }`); e o
  projeto livre (`free`), que um adulto confirma no Guia (`data-practice-release`).
- Treinar de novo (`practice.js` e `practice-boards.js`): «Recomeçar os momentos» (`data-practice-restart`) depois do
  primeiro momento; «Fazer de novo» (`data-practice-redo` no desafio e nas partes, `data-practice-board="redo"`
  na missão e na revisão da Caixa-Luz) cria um desafio ou missão novos sem tirar nada do que
  ficou guardado; «Abrir» o desvio (`data-practice-open-detour`). O que foi cumprido nunca é desmarcado.

## Testes e portão
- O portão é `cd tests && npm run gate` (no GitHub roda a cada envio, ver `.github/workflows/portao.yml`).
- Os testes do original (`tests/unit/original.test.mjs`, `tests/browser/original.test.mjs`)
  nunca mudam para caber uma mudança nova. Se precisar, é decisão do Leandro, anotada com
  data em `docs/DECISOES.md`.
- Todo bug vira primeiro um teste que falha; depois a correção. Vai para `docs/ACHADOS.md`.
- Teste do navegador que falha e passa sozinho também vira achado.

## Documentação
- Mudou algo descrito em `docs/`, `AGENTS.md` ou `CLAUDE.md`: atualize no mesmo commit.
- `docs/ESTADO.md` diz só o que vale hoje, com a linha "Atualizado em AAAA-MM-DD".
- Decisão do Leandro entra em `docs/DECISOES.md` no mesmo dia, com as palavras dele.
- Português simples e direto.

## Git
- Trabalhe numa branch e abra PR. Juntar no `main` é do Leandro.
- Commits pequenos, em português.
- O Akita não é contatado: o Leandro trabalha só na cópia dele.
