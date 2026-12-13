# Decisões do Leandro

Cada decisão com a data e as palavras dele. A mais nova fica em cima.


## 2026-12-13: capítulo 1 com uma fala por vez
- O Luiz (9 anos) experimentou o app, ficou perdido com tanto texto, sem saber o que tinha que
  fazer, e se impacientou. Leandro: "O farol deve ser uma semente de uma tentativa de fazer o
  app mais visual, empolgante e intuitivo para as crianças."
- Proposta: no capítulo 1, cada fala aparece sozinha num balão com um botão grande; a
  abertura, os momentos e o desafio passam no mesmo lugar, logo acima do laboratório; um
  brilho marca a única coisa a fazer agora. Depois o Luiz testa, e só então os outros
  capítulos. Leandro: "Pode começar".
- O texto e a página do Akita ficam como estão; o 🔊 para ouvir a fala fica para depois.

## 2026-12-13: o farol do Akita leva às lições
- Depois do fork, o Akita pôs a aventura do farol como abertura do site; ela não mostrava a
  nossa história. Proposta: a parte n da aventura leva ao capítulo n das lições e, com a trava
  ligada, a parte seguinte espera os desafios do capítulo. Leandro: "Pode ligar".
- A aventura, as falas e a ordem das partes ficam como o Akita fez; só entra o convite para o
  capítulo, depois da fala que fecha cada parte.

## 2026-12-13: a trava começa ligada
- "Acho que deve ligar desde o começo." A trava das lições agora começa ligada; o adulto
  desliga no Guia para adultos. Antes o plano dizia "Desligada, que é o padrão".

## 2026-12-13: a cópia acompanha o Akita (commit `d4f6671`)
- O pedido (16:18): "Faça". O Akita publicou dois commits depois do `d5f5f20`
  (`af0fc4f`, a aventura do farol, e `d4f6671`, ajuste dos controles). Foram juntados na cópia;
  o único conflito foi em `i18n.js` (os dois lados só acrescentavam textos).
- O "original" de comparação passa a ser o `d4f6671`. Mudanças que vieram dele: a frase
  `quote` dos capítulos saiu, e a bancada abre numa cena com a caixa de ferramentas à parte.
  As fotos em `tests/snapshots/original.json` mudaram só por isso.

## 2026-12-13: o Akita pode ser contatado, e nomes de crianças podem aparecer
- O pedido (16:09): "Remova a regra, e tbm a de não falar nome da criança. Bobagem. Pode dar
  nome. Zero problemas." O Leandro vai falar com o Akita (issue, e talvez um PR) e quer
  perguntar se ele tem interesse no que foi feito.
- Saem do `AGENTS.md`: "O Akita não é contatado" e "nenhum nome das crianças nos arquivos".
  Fica: nada é enviado ao Akita sem o Leandro aprovar o texto.
- Isso substitui as linhas de 12 e 13/12 que diziam que o Akita não é contatado e que os
  nomes saíam dos arquivos.

## 2026-12-13: som na oficina
- O pedido (14:53): "Ah, o sistema original tem som? Acho que cabe pôr. Pesquise a respeito
  para ux e pedagogia infantil e adote conforme indicado".
- O original do Akita não tem som nenhum: nem arquivo de áudio, nem código que toque algo
  (busca no commit `d5f5f20`).
- O que a pesquisa indicou:
  1. Som que não faz parte do assunto atrapalha. Em duas experiências, música de fundo e
     efeitos sem relação com a lição pioraram o que os alunos lembraram e souberam usar; os
     autores pedem só sons "relevantes ao conteúdo da lição" (Moreno e Mayer, 2000,
     princípio da coerência).
  2. Em apps para crianças, som genérico a cada toque e festa a cada resposta contam contra
     o aprendizado; um som que só acompanha o que a criança fez, como o apito do Bedtime Math
     quando a resposta chega, conta a favor. Prêmio sem relação com a tarefa ensina a
     depender de prêmio ("How educational are “educational” apps for young children?", Journal
     of Children and Media, 2021, quatro pilares da aprendizagem).
  3. Som que começa sozinho e dura mais de 3 segundos precisa de botão para parar (WCAG 1.4.2).
     O navegador só deixa tocar depois de um toque da pessoa, e o botão de som deve dizer se
     está ligado (MDN, Web Audio).
- O que entrou: só as coisas da história que fazem barulho de verdade, sempre depois de um
  toque da criança. O braço do relé dá um clique; a campainha do cais toca (no relé e na porta
  OU, quando o caso tocaria a campainha); o sino do relógio dá um tique (no laboratório «O
  ritmo da máquina», no relógio da bancada e no da missão). Cada som dura menos de um segundo,
  baixinho, feito pelo próprio navegador, sem arquivo de som. Um botão com um alto-falante, ao
  lado de EN e PT-BR, liga e desliga, e a escolha fica guardada.
- O que ficou de fora, de propósito: som para palpite que bateu ou deu diferente (a oficina não
  diz "certo" nem "errado"), som de festa no «Desafio cumprido» ou na missão (seria prêmio),
  música de fundo e som em todo botão.
- O som começa ligado: é curto e sempre segue um toque, e quem precisa de silêncio (sala de
  aula, irmãos dormindo) desliga no alto-falante.
- Consequência nos testes do original: a foto da contagem de textos da tela foi de 264 para
  265, por causa do nome do botão de som («Sons da oficina»), que tem tradução.

## 2026-12-13: as sete mudanças da revisão de UX
- O pedido (13:57, sobre a lista de sete mudanças da equipe de UX): "Dito isso, aprovo tudo".
- Como ficou cada uma:
  1. O desafio aparece no fim da cena, depois dos momentos. Quem já cumpriu o desafio, ou o faz
     de novo, encontra o desafio aberto. Para a criança que já sabe (regra do Leandro de não
     obrigar a repetir), o primeiro momento tem «Já sei: quero o desafio».
  2. Quando o laboratório mostra o resultado, a página rola até a fala, devagar (de uma vez
     para quem pediu menos movimento no aparelho). O mesmo quando o desafio abre ou se cumpre.
  3. Depois de cinco mudanças no laboratório que não montam o caso pedido, o personagem dá a
     dica da lição e aparece «Pular este momento». O momento pulado volta uma vez no fim, como
     um palpite que deu diferente; pulado de novo, fica para trás.
  4. No fim da missão de cada capítulo, um botão leva à Caixa-Luz da criança: «Encaixe a peça
     na sua Caixa-Luz →». As missões continuam na página da lição, numa Caixa-Luz pequena (o
     `Board` do Akita, só na memória). Não foram para a bancada salva porque ali a criança
     encaixa as peças em ordem, e a missão apagaria a máquina dela.
  5. Cumprir o desafio pela primeira vez marca a lição na trilha (pelo botão do próprio Akita;
     ver `MUDANCAS_NO_ORIGINAL.md`, `app.js`). Cada personagem tem três jeitos de reagir quando
     o palpite bate e três quando dá diferente, um por vez.
  6. A abertura de cada capítulo mostra uma fala por vez, com «Continuar». A revisão de abertura
     aparece depois da última fala. Lida uma vez, a abertura volta inteira nas visitas seguintes.
  7. O arquivo da prática dividido em partes: feito na mudança para a estrutura do Akita.

## 2026-12-13: a parte nova dentro da estrutura do Akita
- O pedido (13:57): "É, acho que criar um bloco de expansão acaba, no fim das contas, não
  sendo fiel ao código original. Eu pedi o mínimo de mudanças possível e seguir as regras e
  estilo de programação, só isso. Criar uma expansão é adição de código do mesmo jeito, e não
  tem problema adicionar código, mas melhor fazer isso dentro da lógica dele. Dito isso,
  aprovo tudo". Sobre o plano de reorganização (14:04): "Pode reorganizar sim".
- O que mudou: a pasta `expansion/` saiu. Falas e momentos foram para `moments.js` (escrito
  como o `lessons.js`), a lógica para `rounds.js` (como o `board.js`), a página para
  `practice.js`, `practice-ui.js` e `practice-boards.js` (como `app.js`, `lab-ui.js` e
  `story-labs.js`), as palavras de botões e avisos para a tabela do `i18n.js` e o estilo para
  o fim do `styles.css`. O `index.html` voltou a ser igual ao do Akita. Mapa em
  `MUDANCAS_NO_ORIGINAL.md`.
- Consequências nos testes do original, por causa desta decisão: a foto da contagem de textos
  da tela foi de 260 para 264 (o teste do Akita conta os textos de `t()` em todo arquivo da
  raiz, e a prática agora mora na raiz; todos têm tradução), e a marca das peças novas no
  teste do navegador mudou de nome (`data-expansion` virou `data-practice`).
- Uma palavra visível mudou: o botão de andar na grade do Tico usa a palavra do Akita,
  «Avançar», em vez de «Avance».
- Ainda sobre os nomes de duas crianças nos pareceres do PR 7 (14:05): "Deixar como está".
  Os nomes saíram dos arquivos; o histórico do GitHub fica como está.

## 2026-12-13: código fiel ao Akita e revisão de UX para crianças
- O pedido: "Ótimo! Uma observação: o código original pode ser modificado sim, mas o minimo
  necessário e sempre fiel a estrutura e lógica originais. Como vc está fazendo essas adições
  e modificações sem alterar o código? Enfim, mesmo essas adições tem que respeitar a lógica e
  estrutura, modo de programar originais. Está tudo assim? Dito isso: chame agora uma equipe
  de UX, voltada para crianças e peça uma auditoria e proposta."
- O que mudou por causa disso: onde a expansão vigiava a página do Akita, agora o código dele
  chama a expansão (1 linha no `index.html`, 4 no `app.js`), e o passo de fase da CPU virou
  método do `Board` (8 linhas em `board.js`). Detalhes em `MUDANCAS_NO_ORIGINAL.md`.
- Pareceres em `docs/revisao-ux-2026-12-13/`. Os ajustes pequenos entraram direto; as sete
  mudanças grandes esperam a resposta dele (lista em `ESTADO.md`).

## 2026-12-13: revisão da equipe (pedagogia, roteiro e fidelidade ao Akita)
- O pedido: "Agora vamos chamar uma equipe pedagógica e roteiristas infantis para rever toda a
  história e dinâmica pedagogica. O objetivo é deixar a história coerente, fluida e bem
  amarrada e ter uma boa cadência e ritmo nos exercícios, podendo a equipe criar novas etapas e
  exercícios ou dinâmicas, além de alterações na história, se isso for um ganho indiscutível
  para o aprendizado deles. Sempre atento a regra de manter a estrutura de códigos como o Akita
  montou, mudar o mínimo necessário, se manter fiel ao espírito e história originais,
  documentar, testar".
- Três leituras da trilha inteira (texto do Akita mais a expansão): pedagogia, roteiro infantil
  e fidelidade ao Akita. Os pareceres ficam em `docs/revisao-2026-12-13/`. As correções
  pequenas e claras entraram direto; as quatro grandes foram para ele.
- As quatro grandes, com a resposta dele: "Faça o que a equipe achar recomendado, podendo até
  explorar novas opções."
  1. O último momento de dez lições perguntava "Como se chama…?" com duas opções absurdas.
     Agora pergunta sobre a ideia, e o nome vem na explicação.
  2. O caminho de volta do Tico aparece no fecho dos capítulos 1, 2 e 3 (o Akita põe o
     caminho de volta como objetivo da trilha; nada diz de onde ele volta).
  3. «Ordens em palavras» fica como está no plano aprovado, com cinco momentos e o desafio. A
     equipe viu peso e repetição, mas as duas coisas já se resolvem: o nome «programa» passa a
     ser dado uma vez só (no capítulo 5 a criança lembra), e o Guia marca a pausa (item 4).
  4. O Guia do capítulo 4 marca dois bons lugares para parar no dia: depois de «Ordens em
     palavras» e depois do desafio de «Pule ou volte».
  - Opção nova, achada na conferência: em 32 das 41 perguntas a resposta era o primeiro
    botão. Os botões agora aparecem numa ordem fixa própria de cada pergunta (sobram 9 de 41
    com a resposta em primeiro, menos que o acaso). Ver `ACHADOS.md` 6.

## 2026-12-13: capítulo 5
- "Vamos ao capítulo 5". Numa branch nova, `claude/oficina-capitulo-5`, em cima da do treino
  (PR 5), pelo plano, sem mexer na ordem nem nas lições do Akita.
- Aplicado o que ele pediu nos capítulos anteriores: os nomes (programa, laço) chegam depois
  da cena; quem já entende um conceito pode seguir sem ser obrigado a repetir; os botões de
  treinar de novo valem também aqui.
- Só o REPITA é conceito que a criança pode já conhecer de fora (a escola, outro jogo). Por
  isso «Repita um padrão» começa com a Lumi e o Tico achando cansativo digitar a mesma ordem
  quatro vezes, e o Tico pergunta se a criança já sabe fazer o computador repetir ordens.
  «Ainda não» segue os momentos. «Sei, sim» ganha o convite do Tico para experimentar o REPITA
  com eles mesmo assim, ou ir direto ao desafio do quadrado. Os outros conceitos do capítulo
  (onde o Tico para, o que muda em cada passo de instrução) são da máquina do Akita, e só se
  aprendem jogando.
- Projeto livre 21b do plano: a criança desenha a primeira letra do nome e um adulto confirma
  no Guia para adultos («Vi a letra»), sem nota nem ponto. Fica depois do fecho da missão.

## 2026-12-13: a etapa dos negativos vai para a hora do SOMAR −1, e a criança escolhe
- Pergunta do Leandro: "Bom, mas está coerente com a história? Ficou natural ou forçado? E
  caso a criança já entenda o conceito? O que faz mais sentido, sair tratando de número
  negativo antes da necessidade dele ou esperar aparecer isso, e aí entrar na história a
  etapa de explicação, para quem não entende como funciona?"
- Resposta: coerente, mas forçada (vinha depois da contagem, como um "e se eu continuar?", e
  era obrigatória para todos). A necessidade de verdade aparece na própria contagem, onde o
  programa do Akita tem SOMAR −1.
- Decisão: "Mude sim, mas acho que a criança pode acertar por engano. Seria interessante um
  breve diálogo rolando uma estranheza sobre somar um número com sinal de menos, na linguagem
  que criança e tende e pensa. E a partir daí ela escolhe se já viu esse conceito e o entende
  ou se não."
- Ajuste, no mesmo dia: "Conhece o sinal não, se sabe somar um número negativo, se entende o
  que é um número negativo.... E isso tem que ser colocado de modo natural nesse diálogo, e na
  linguagem da criança, e incentivando ela a trabalhar o conceito mesmo assim, ainda que não
  obrigatório. E temos que pensar a possibilidade de permitir ela treinar essa e QQ outra
  etapa passada, em QQ momento da trilha."
- Feito: no terceiro momento de «Pule ou volte», antes do palpite, a Lumi estranha ("Ué!
  Somar não deixa o número maior?") e o Tico pergunta se o −1 é igual ao 1. A Lumi pergunta:
  "Você já sabe o que é um número com tracinho na frente, e o que acontece quando soma ele?"
  (a palavra «negativo» continua só no fim das tábuas, como os outros nomes). «Ainda não sei»
  abre as tábuas do Tico antes da contagem. «Sei, sim» ganha o convite do Tico: "Quer andar
  comigo nas tábuas do cais mesmo assim? É rapidinho, e você confere." Quem vai direto e erra
  a contagem recebe as tábuas como ajuda antes de o momento voltar. A fala do momento não diz
  mais o que o SOMAR −1 faz antes de a criança ver. As tábuas ficaram sem desafio próprio (só
  os 5 momentos), para a volta à contagem ser curta.
- Treinar de novo: entre botões em cada lição e uma página de treino, o Leandro escolheu
  "Botões em cada lição". Feito na branch `claude/oficina-treino` (ver `ESTADO.md`).

## 2026-12-13: capítulo 4 sem mexer no original, com uma etapa de números negativos
- "Prefiro a opção 1, mas acho que cabe uma etapa que trabalhe o conceito de números
  negativos. Faça uma boa pesquisa sobre como explicar esse conceito, pedagogicamente
  validado, para crianças na faixa etária algo, e adicione de modo fluido na história, sem
  ferir o lote e o espírito."
- Feito: «Atrás do zero», dentro de «Pule ou volte», depois do desafio (como a quarta luz).
  O que a pesquisa indicou e como entrou:
  - Crianças de 6 a 10 anos já raciocinam sobre negativos, sobretudo pela ordem (contar para
    trás, reta numérica) [Bofferding 2014; Bishop, Lamb, Philipp e outros, San Diego State].
  - A reta como caminho funcionou melhor que fichas que se anulam no 5º e 6º ano
    [Nurnberger-Haag 2015, citado na análise de 2026]. Por isso: tábuas numeradas de −5 a 5 e o
    Tico andando.
  - Marcar o zero como ponto de referência deixa as estimativas mais certas [Young e Booth
    2015]. Por isso: a tábua do zero tem borda forte.
  - Erros comuns: largar o sinal (dizer 3 em vez de −3) e achar −5 maior que −1 [ERIC
    EJ1442205; Young e Booth 2015]. Por isso: o 3 aparece como opção ao lado do −3, e um
    momento compara −5 e −1.
  - Atravessar o zero em duas partes (do 2 ao zero, depois atrás do zero) e começar por
    situações conhecidas, como o termômetro [resumo da Think Academy; planos da Nova Escola,
    7º ano, EF07MA03]. Por isso: o desafio pede 5 passos do 2 ao −3, e o termômetro aparece
    antes do nome.
  - O nome «números negativos» só chega no último momento, como os outros termos.
- A máquina do Akita não guarda negativos (o acumulador vai de 0 a 255). A etapa não diz que
  ela guarda: a trilha é do Tico. O Guia explica isso aos adultos.
- Fontes: [Bofferding 2014, JRME](https://nctm.org/Publications/journal-for-research-in-mathematics-education/2014/Vol45/Issue2/Negative-Integer-Understanding_-Characterizing-First-Graders_-Mental-Models),
  [Bishop e outros](https://sci.sdsu.edu/crmse/projectz/documents/students-integer-reasoning.pdf),
  [Young e Booth 2015](https://jnc.psychopen.eu/index.php/jnc/article/download/5677/5677.html?inline=1),
  [análise de uma progressão do 5º ao 7º ano](https://arxiv.org/pdf/2611.02294),
  [Think Academy](https://www.thethinkacademy.com/blog/edubriefs-can-fourth-graders-understand-negative-numbers/),
  [Nova Escola, reta numerada](https://novaescola.org.br/planos-de-aula/fundamental/7ano/matematica/trabalhando-com-a-reta-numerada/1717).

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
