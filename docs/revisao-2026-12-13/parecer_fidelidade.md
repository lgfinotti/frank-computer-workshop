# Parecer: fidelidade ao Akita e correção técnica

Revisor: guardião da fidelidade e da correção técnica. Data: 13/12/2026.
Base: `trilha.md` inteira, `HISTORIA.md`, `DECISOES.md`, `plano.md`, `essencia.md` e o código do site
(`machine.js`, `board.js`, `labs.js`, `story-labs.js`, `i18n.js`, `workbench.js`, `expansion/*.js`).
Nada foi editado no repositório.

## Como conferi
- Refiz à mão as contas das respostas contra o código do Akita: o programa da contagem
  (`machine.js` `countdownProgram`), o da CPU (`arithmeticProgram(2, 3, true)`), o da Caixa-Luz
  (`board.js` `numberProgram`: LER [0], SOMAR 1, SAÍDA, PARE), o compilador do Tico
  (`compileTurtle`: AVANCE 1 vira 7 instruções; DIREITA vira 4) e o desenho da bancada
  (`starterProgram`: AVANCE SINAL · DIREITA 90 · AVANCE 2, começando na coluna 4, linha 4).
- Comparei cada nome de botão, quadro e peça citado nas falas com o que o laboratório mostra em
  português (`i18n.js`).

## O que está certo (e vale manter)
- Todas as respostas calculadas batem com a máquina do Akita: endereços da contagem (2, 1, 2, 5),
  fases (só a execução muda o acumulador), 2 + 3 = ●○● e 2 + 4 = ●●○ na janela, AVANCE 1 acende a
  casa no passo de instrução 7, rota até a coluna 6 linha 5, quadrado de 16 casas, AVANCE SINAL
  com 3 e com 5, A=4 B=2 C=1 na bancada, opcodes 00 CARREGAR · 01 SOMAR · 10 SAÍDA · 11 PARE.
- Os nomes de máquina seguem os do Akita em português: CARREGAR (põe um número), LER [0]
  (traz da RAM), GRAVAR, MARCAR, SE ZERO SALTE, Passo de fase / de instrução / de comando,
  «Pegar número da RAM», «Dar um pulso no relógio», «Capturar sinal na RAM».
- A física está correta: circuito aberto em qualquer ponto apaga; o braço do relé mexe sem a
  bateria da campainha; E = série, OU = paralelo; o NÃO precisa de energia; latch guarda enquanto
  tem energia; RAM some, flash fica, ROM vem pronta.
- «Atrás do zero» é honesto: a trilha é do Tico, e o Guia diz que a máquina não guarda negativos.
- «Caixas e soltas» e «vai-um» estão coerentes com o laboratório do Akita («Caixas com dois»,
  «Encomendas soltas», «VAI-UM», «SOMA»). Lumi, Tico e Nori agem como no original.

## Achados

### 1. «START» não existe na tela em português (PEQUENO E CLARO)
- Onde: cap. 3, «Quando a energia cai», `storage.rounds[2].set` e o resultado
  (`expansion/chapter3.js:162` e `:166`); `HISTORIA.md` ("a ROM mostra START").
- Problema: em português o quadro do Akita mostra **INICIAR** (`labs.js:139` usa `t('START')`,
  e `i18n.js:142` traduz START|INICIAR). A criança procura uma palavra que não está lá.
- Proposta: «Desligue e religue. Procure o INICIAR.» e «O INICIAR voltou. O cartão já vem pronto
  e não muda: isso é a ROM.» Em inglês fica START. Corrigir também a linha da `HISTORIA.md`.
- No mesmo arquivo de lore: o Akita chama o Tico de **«Tico, o jabuti»** (`i18n.js:34`); a
  `HISTORIA.md` e o `plano.md` dizem «a tartaruga». Só documentação (as falas já usam «o Tico»).

### 2. A missão 1 diz «luz do caminho», mas a Caixa-Luz faz a luz noturna (PEQUENO E CLARO)
- Onde: cap. 1, `mission.intro[0]` (`expansion/chapter1.js:286`).
- Problema: a bancada do Akita só tem três regras: «as duas», «uma basta» e «quando A está
  desligada» (`board.js`, `rules`). Esta última é a luz noturna (NÃO). A luz do caminho é NÃO + E,
  e a Caixa-Luz não tem essa regra. Os passos da missão usam mesmo a luz noturna.
- Proposta: «Na Caixa-Luz, a lâmpada faz o papel do portão, da campainha e da luz noturna.»
  (EN: «…the gate, the bell and the night light.»)

### 3. «SOMAR −1 é um passo para trás, até depois do zero» sugere uma máquina que não existe (PEQUENO E CLARO)
- Onde: cap. 4, «Atrás do zero», `branch.detour.back[0]` (`expansion/chapter4.js:407`).
- Problema: a fala volta à contagem da **estação** dizendo que o SOMAR −1 vai "até depois do
  zero". Na máquina do Akita a contagem para no zero (SE ZERO, SALTE 5), e se passasse do zero o
  acumulador daria a volta: `ADD` faz `modulo(acc + value, 256)`, então 0 + (−1) = 255
  (`machine.js`). A criança pode sair achando que o acumulador mostraria −1.
- Proposta (fala): «Então SOMAR −1 é um passo para trás. A contagem da estação para no zero.»
  (EN: «So ADD −1 is one step back. The station’s count stops at zero.»)
- Proposta (Guia, frase a acrescentar ao fim de `branch.detour.guide`): «Na máquina, somar −1 dá
  o mesmo que somar 255 em 8 bits: de 5 vira 4, mas de 0 viraria 255. Por isso o programa testa o
  zero antes de descer. Computadores de verdade guardam negativos assim (complemento de dois).»

### 4. Os momentos do relógio mandam «tocar o sino», mas o botão diz «Dar um pulso» (PEQUENO E CLARO)
- Onde: cap. 4, «O ritmo da máquina», `clock.rounds[0..2].set` (`expansion/chapter4.js:33`, `:38`, `:43`).
- Problema: no laboratório os botões são «Dar um pulso», «Segurar contador» e «Reiniciar», e o
  quadro se chama «Pulsos do relógio» (`i18n.js:264-266`). A instrução fala de um botão que a
  criança não acha. E como «pulso» já está escrito no botão, o «nome depois da cena» do
  último momento não é surpresa nenhuma.
- Proposta: manter o sino na fala (é do Akita) e usar o botão na instrução:
  «Reinicie e dê dois pulsos (cada pulso é um toque do sino).»
  «Reinicie. Dê um pulso, ligue Segurar contador, dê outro pulso, desligue Segurar e dê mais um.»
  «Reinicie, ligue Segurar contador e dê três pulsos.»
  No último momento, a pergunta pode ficar só no relógio (já está assim) e o `guide` deixar de
  prometer que «pulso» é nome novo.

### 5. Bandeira: botões com outro nome, e «trava» onde o Akita diz «latch» (PEQUENO E CLARO)
- Onde: cap. 3, «A bandeira fica no alto», `latch.rounds[0]` e `[2]` (`expansion/chapter3.js:26`, `:35`)
  e `latch.rounds[3].explain` (`:43`); também `clock.rounds[3]` usa «A trava» como distrator.
- Problema: os botões do Akita são «Erguer bandeira», «Soltar botão», «Baixar bandeira»
  (`i18n.js:114-116`); as falas dizem «subir» e «baixar» entre aspas, como se fossem botões. E o
  laboratório e o Guia em português dizem **latch** («Realimentação do latch energizado»,
  «Um latch pode manter seu estado…»); a expansão ensina só «trava». A criança e o adulto ficam
  com dois nomes para a mesma peça.
- Proposta: «Nori aperta «Erguer bandeira» e continua segurando.» / «Nori aperta «Baixar
  bandeira» e depois solta.» Explicação: «Uma trava, que os engenheiros chamam de latch. Ela guarda
  um bit enquanto tem energia.» (16 palavras.)

### 6. Missão 3: «gaveta de memória: RAM e flash» logo depois de «a gaveta é a flash» (PEQUENO E CLARO)
- Onde: cap. 3, `mission.intro[0]` (`expansion/chapter3.js:231`).
- Problema: o próprio Akita usa «gaveta» para duas coisas: no laboratório «a bancada é a RAM, a
  gaveta é a memória flash»; na bancada, o grupo de botões se chama «Gaveta de memória» e tem RAM
  e flash. A expansão junta as duas no pior momento: a criança acabou de aprender gaveta = flash e
  ouve que a gaveta tem RAM. (O mesmo vale para «bancada»: é a mesa da Caixa-Luz, a «missão de
  bancada» e a RAM do laboratório.) Também na tela da missão a flash aparece como «Sinal salvo».
- Proposta: «A Caixa-Luz ganhou memória: uma RAM de trabalho, que esquece, e uma cópia em flash,
  que fica.» Os botões continuam com os nomes do Akita. No `storage.hint`, trocar «A bancada
  esquece…» por «A bancada do desenho esquece…», para separar da bancada da Caixa-Luz.

### 7. Missão 4: «Qual fase vem agora?» tem duas leituras (PEQUENO E CLARO)
- Onde: cap. 4, `mission.steps[1].predict.ask` (`expansion/chapter4.js:624`).
- Problema: a fala diz «Já peguei a ordem!» (a busca terminou). A resposta conferida é a fase
  **seguinte** (Decodificação; o inglês diz "next"), mas «vem agora» pode ser lido como «a que
  está acontecendo» (Busca). Palpite certo pode virar "a máquina fez outra coisa".
- Proposta: «Qual é a próxima fase?»

### 8. Missão 4: um pulso = uma instrução inteira, ao lado de um botão de fase que a bancada do Akita não tem (PEQUENO E CLARO)
- Onde: cap. 4, `mission.steps[1].hint` e `mission.steps[3]` (`expansion/chapter4.js:633`);
  `expansion/practice.js:505` (botão «Passo de fase» acrescentado na bancada da missão).
- Problema: na Caixa-Luz do Akita, o relógio avança uma instrução inteira (o Guia dele diz isso,
  `i18n.js:380`); é um modelo didático legítimo. Mas a missão põe, lado a lado, «Passo de fase» e
  «Dar um pulso no relógio», e a frase «O botão do relógio faz uma instrução inteira» soa como
  regra geral. No computador real cada fase gasta pulsos; a criança pode concluir que o relógio
  não tem a ver com as fases. O botão de fase também não existe na bancada do Akita (é da
  expansão, emprestado dos laboratórios de CPU); isso deveria estar em `MUDANCAS_NO_ORIGINAL.md`.
- Proposta: «Nesta Caixa-Luz, um pulso do relógio faz a ordem inteira: as três fases.» e, no
  passo 1, «Use o passo de fase: ele mostra uma fase de cada vez, em câmera lenta.» Registrar o
  botão acrescentado na documentação.

### 9. «Repetição» no cap. 4, «laço» no cap. 5, e a pergunta do REPITA ignora a contagem (PEQUENO E CLARO)
- Onde: cap. 4, `branch.rounds[4].explain` (`expansion/chapter4.js:477`); cap. 5,
  `repeat.rounds[0].fork` e `repeat.rounds[4].explain` (`expansion/chapter5.js:125-176`).
- Problema: a criança já fez o computador repetir na contagem regressiva (cap. 4). O Akita
  amarra as duas coisas no Guia de «Repita um padrão»: «Esta linguagem expande REPITA quando
  carrega o programa. Já a contagem regressiva anterior repete por meio de um teste e de saltos…
  São dois níveis diferentes». A expansão pergunta «Você já sabe fazer o computador repetir
  ordens?» como se fosse novidade, e dá o nome «laço» só ao REPITA. Tecnicamente, na máquina do
  Akita o REPITA não volta: ele é copiado quatro vezes ao carregar; o laço "de verdade", com
  salto, é a contagem.
- Proposta (explicação do último momento): «Um laço. A contagem da estação também era um laço,
  feito com saltos.» (13 palavras.) Fala do Tico no `fork`: «Lembra da contagem, que voltava ao
  endereço 1? Dá para repetir sem digitar tudo de novo?» E no `repeat.guide`, uma frase: «O
  REPITA é desdobrado quando o programa carrega; a contagem do cap. 4 repete com saltos durante a
  execução (como diz o Guia do Akita).»

### 10. O cap. 5 dá de novo o nome «programa», que o cap. 4 já deu (PEQUENO E CLARO)
- Onde: cap. 5, `turtle.rounds[4]` (`expansion/chapter5.js:79`); o mesmo nome em cap. 4,
  `route.extra.rounds[4]` («Ordens em palavras»).
- Problema: o "nome depois da cena" acontece duas vezes para a mesma palavra; o segundo não
  ensina nada. E o ponto técnico da lição do Akita fica sem momento: «A máquina transforma suas
  palavras em instruções». Isso também resolve a fala do cap. 4 «a máquina da estação só lê
  luzes» (`chapter4.js:159`), que no cap. 5 parece desmentida quando a máquina "lê" AVANCE.
- Proposta para `turtle.rounds[4]`: say «Você escreveu palavras. Lá dentro, a CPU só entende
  bits.» ask «O que a máquina faz com AVANCE 2?» choices «Traduz em instruções da CPU» (certa) /
  «Lê a palavra como está» / «Acende a tela direto». explain «Traduz. Cada palavra vira várias
  instruções, e a CPU cumpre uma por uma.» E no cap. 4: «Por dentro, a máquina da estação só
  entende luzes acesas e apagadas.»

### 11. «Cada passo do caminho é uma instrução», mas no fim AVANCE 1 são 7 instruções (PEQUENO E CLARO)
- Onde: cap. 4, `route.rounds[3]` (`expansion/chapter4.js:191`); cap. 5, `capstone`.
- Problema: no «Oriente Tico» o próprio Akita diz «uma instrução de cada vez», e a expansão fixa
  o nome ali. No «Abra a máquina» a criança descobre que um comando vira 7 instruções (resposta
  do desafio). Nenhuma fala ajuda a reconciliar os dois sentidos.
- Proposta: no resultado do desafio do capstone ou no `capstone.guide`: «Um comando do Tico,
  como AVANCE 1, vira 7 instruções da CPU. No caminho do cap. 4, cada botão já escondia várias.»
  (No `route.rounds[3].explain`, opcional: «Uma instrução: uma ordem de cada vez, na ordem.»)

### 12. Página nova do livro: a resposta está na própria pergunta (PEQUENO E CLARO)
- Onde: cap. 2, `codes.rounds[3]` (`expansion/chapter2.js:191-192`).
- Problema: a fala diz «100 quer dizer «chegou visita»» e pergunta qual padrão mandar. Só exige
  copiar. As três opções (100, 001, 110) estão livres no livro, então nem a ideia de "livro
  combinado" é posta à prova.
- Proposta: say «Vamos pôr uma página nova: «chegou visita». Precisa de um padrão que o livro
  ainda não usa.» ask «Qual destes está livre?» choices 100 (certa) / 101 / 111. explain «100.
  O 101 e o 111 já têm recado. Os dois lados precisam anotar a página nova.»

### 13. «Ele vira o sinal ao contrário»: quem é «ele»? (PEQUENO E CLARO)
- Onde: cap. 1, `invert.rounds[2].explain` (`expansion/chapter1.js:208`).
- Proposta: «O circuito vira o sinal ao contrário: entra 1, sai 0. Entra 0, sai 1.»

### 14. Tempestade fora de ordem e um «soltar» que não cabe na bancada (PEQUENO E CLARO)
- Onde: cap. 3, `review.intro[0]` («Antes da tempestade…», `chapter3.js:209`), `storage.bridge[0]`
  («A tempestade está chegando…», `:197`) e `mission.steps[1].say` (`:237`).
- Problema: a revisão anuncia a tempestade antes de alguém falar nela (o céu fecha só depois dos
  armários); e depois de três quedas de energia na lição, a ponte diz que a tempestade "está
  chegando". Na missão, «depois que a gente soltar» não descreve a Caixa-Luz: as chaves ficam
  onde estão, ninguém segura nada.
- Proposta: revisão «Antes das bandeiras, vamos ver se a Caixa-Luz ainda manda números.»;
  ponte «Aquela foi só a primeira. A tempestade grande vem aí: vamos proteger o número da
  Caixa-Luz.»; missão «Igual à minha bandeira, o 5 tem que ficar guardado, mesmo quando as chaves
  mudarem.»

### 15. Mínimo necessário: «Ordens em palavras» pesa e repete o que vem a seguir (GRANDE)
- Onde: cap. 4, `route.extra` (5 momentos + desafio).
- Problema: a parte inventa um passo entre «Oriente Tico» e «O código da máquina» que o Akita não
  tem. Seu conteúdo (CARREGAR 2, SOMAR 1, SAÍDA; acumulador) reaparece logo em seguida em «O código
  da máquina» (CARREGAR 2, SOMAR 1, acumulador 3) e em «Busque, entenda, faça» (CARREGAR 2, SOMAR 3).
  Dá o nome «programa», que o cap. 5 dá de novo (achado 10). É a parte mais pesada da expansão
  sem nova ideia técnica.
- Proposta: decisão do pai entre (a) manter; (b) reduzir para 3 momentos (CARREGAR, SOMAR, o nome
  programa) e tirar o desafio próprio; (c) tirar e deixar o «Busque, entenda, faça» introduzir o
  acumulador, como faz o Akita.

## Notas menores (não entram nos 15)
- Cap. 5: as falas dizem «nariz para a direita / para baixo»; o quadro do laboratório diz
  «Direção: Leste / Sul» (`labs.js`, `i18n.js:181`). Vale uma vez «nariz para a direita (o quadro
  diz Leste)» em `turtle.rounds[0]`.
- Missão 5, `mission.steps[2].hint` («não uma instrução»): a bancada da missão só tem o botão de
  comando; a dica cita um botão que não aparece. Pode ficar «Um comando de cada vez.»
- Projeto livre 21b: no laboratório de «Abra a máquina» o Tico só anda em linha reta, vira 90°,
  sempre risca e dá a volta nas bordas. Letras com diagonal (A, M, N, V…) saem em degraus. Uma
  linha no Guia evita frustração: «Só retas e curvas de 90°: letras com diagonal saem em degraus.»
- O desafio de «Conte as encomendas» e a missão 2 escrevem «10» para 1 + 1; está correto e o
  distrator «Porque 1 + 1 é dez» trabalha o equívoco. Vale o explain dizer uma vez «10 se lê
  um-zero: uma caixa e nenhuma solta, que são 2.»
- O `SOMAR -1` na tela do laboratório usa hífen comum; as falas usam o sinal «−». Visualmente
  próximos; sem ação.
- `stepCPUPhase` (`expansion/rounds.js:154`) não chama `board.check()` nem `save()`. Na bancada da
  missão (em memória) não faz diferença; se um dia for usado na bancada de verdade, a fase não
  fica salva.

## Visão geral
A expansão está tecnicamente sólida: todas as respostas conferidas pelo app batem com a máquina
do Akita, e a física e a aritmética estão corretas. Os problemas são de nome (botões e quadros que
a criança não encontra, como INICIAR, «Dar um pulso», «Erguer bandeira», «latch») e de dois
pontos onde a fala pode plantar uma ideia errada (SOMAR −1 "depois do zero" na estação; pulso =
instrução como regra geral). Quase tudo se corrige trocando uma frase; só a «Ordens em palavras»
pede decisão do pai.
