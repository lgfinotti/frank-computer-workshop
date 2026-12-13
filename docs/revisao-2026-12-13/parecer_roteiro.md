# Parecer de roteiro: Oficina do Computador (cópia do Leandro)

Revisão feita por um roteirista infantil (8 a 11 anos), em 13/12/2026, lendo `trilha.md` inteira,
`HISTORIA.md`, `essencia.md`, `plano.md`, `DECISOES.md`, `README_AKITA.md` e, para conferir
o que a trilha não mostra, os textos de resultado dentro de `expansion/chapter*.js`, os
botões em `expansion/text.js` e os rótulos da bancada do Akita em `i18n.js` (só leitura).

Nada foi editado no repositório. Todas as falas propostas têm até 20 palavras e mantêm só
Lumi, Tico e Nori falando.

## Visão geral em uma página

A expansão está boa e no espírito do Akita. O que mais funciona:
- usa o próprio lore como motor: o mal-entendido do 101 («Eu contei cinco e trouxe cinco
  lanternas…») vira a ponte para «Códigos»; a tempestade de «Quando a energia cai» vira a
  missão do capítulo 3; a bandeira da Nori volta na missão («Igual à minha bandeira…»);
- cada personagem tem uma reação própria ao resultado (Lumi aposta, Tico vai devagar, Nori
  confere), e isso dá voz sem dizer «certo/errado»;
- os fechos de capítulo 3→4 e 4→5 encadeiam bem («A estação lembra» → «mas não faz nada
  sozinha»; «quero que esse número diga ao Tico quanto andar» → capítulo 5);
- o diálogo da estranheza do SOMAR −1 («Ué! Somar não deixa o número maior?») é natural e
  bem na voz da criança.

O que mais precisa de conserto é **coerência de cena** (onde o Tico está no capítulo 2; noite e
dia no capítulo 1; quando a tempestade chega no capítulo 3) e **voz** (em uns 28 momentos o
personagem fala de si mesmo na terceira pessoa, embaixo do próprio rosto). Quase tudo se
resolve trocando o texto de falas, sem mexer em código nem na história do Akita.

A única mudança de história que proponho é pequena: **plantar o "caminho de volta" desde o
capítulo 1** (hoje ele só aparece no capítulo 5). O próprio Akita põe isso como objetivo na
página inicial ("termine com um programa que desenha o caminho de volta", `i18n.js` linha 10;
trilha "Desenhe o caminho de volta", `lessons.js` linha 6). Fica para a decisão do Leandro.

## Achados, do mais importante ao menos importante

### 1. Capítulo 2: o Tico está longe ou na estação? (coerência) — PEQUENO E CLARO
A abertura manda o Tico para longe ("Vou sair para fazer entregas, longe da estação"; "Ele não
me ouve mais"). Logo depois ele fala na revisão como se estivesse ali, anuncia que "chegaram 9
encomendas" (como ele sabe, se está longe?), pede lanternas na missão e, na última etapa,
"a Lumi e eu trazemos 1 encomenda cada" logo depois de a Nori dizer "O Tico está longe".
O vaivém é bom e já existe no Akita (ele vem ao cais com cinco lanternas por engano em
«Códigos»; em «Conte as encomendas» ele traz encomendas). Só falta deixar as idas e voltas
claras:

| Onde | Hoje | Proposta |
|---|---|---|
| ch2 `review.steps[1]` | (Tico) A minha campainha toca de qualquer lado. | **(Lumi)** A campainha do Tico toca de qualquer lado. |
| ch2 `bits.bridge[0]` | (Tico) Chegaram 9 encomendas! Três luzes só vão até 7. | **(Lumi)** Chegaram 9 encomendas para o Tico! Mas três luzes só vão até 7. |
| ch2 `adder.bridge[0]` | (Nori) O Tico está longe e precisa de números e recados. Vamos mandar pela Caixa-Luz. | (Nori) O Tico vai sair de novo para entregas. Vamos mandar números e recados pela Caixa-Luz. |
| ch2 `mission.steps[2]` | (Tico) Preciso de 6 lanternas aqui. | **(Lumi)** Lá longe, o Tico vai precisar de 6 lanternas. |
| ch2 `mission.steps[5]` | (Tico) Última: a Lumi e eu trazemos 1 encomenda cada. | **(Nori)** Última: a Lumi e uma visita trazem 1 encomenda cada. |
| ch2 `closing[0]` | (Tico) Chegou tudo certinho: números e recados! | (Tico) Voltei! Chegou tudo certinho lá longe: números e recados! |

O "Voltei!" também resolve a entrada do capítulo 3, em que o Tico já está na estação
querendo a bandeira.

### 2. Capítulo 1: é noite, depois o sol se põe, depois é noite, manhã e noite de novo — PEQUENO E CLARO
A abertura diz "Noite no cais". Três lições depois, a Lumi diz "Olha, o sol está indo embora".
Na missão, "Chegou a noite" → "Vamos conferir a manhã também" → "o portão fecha para a noite".
A criança atenta percebe o salto.

- ch1 `invert.bridge[0]` (Lumi): «O dia passou rapidinho. O sol já está indo embora: quando
  escurecer, quem acende a luz?» (16 palavras)
- ch1 `mission.steps[4]` (Nori): «E amanhã cedo? Vamos conferir se a luz noturna apaga sozinha.»
  (11) — continua pedindo a mesma tarefa (A ligado, lâmpada apaga), sem voltar a ser dia na cena.

### 3. Capítulo 3: a tempestade chega antes de ser anunciada — PEQUENO E CLARO
- A revisão de abertura diz "Antes da tempestade…" quando ninguém ainda sabe de tempestade (ela
  só é anunciada na ponte de «Os armários»). Estraga a surpresa.
- Em «Quando a energia cai», os momentos contam a tempestade como já acontecida ("Aí a
  tempestade corta a energia"; "Um dia a tempestade volta"; "depois da tempestade"), mas a
  ponte seguinte diz "A tempestade está chegando à estação" e a missão a traz de verdade. O texto
  do Akita nessa lição diz "Uma tempestade está chegando", ou seja, ela ainda não veio: os
  momentos devem ser um **treino** antes dela.

| Onde | Proposta |
|---|---|
| ch3 `review.intro[0]` (Nori) | Antes de guardar sinais, vamos ver se a Caixa-Luz ainda manda números. (12) |
| ch3 `storage.rounds[0].say` (Tico) | Vou treinar antes da tempestade. Desenho na bancada e corto a energia. (12) |
| ch3 `storage.rounds[1].say` (Tico) | Agora guardo uma cópia na gaveta e só depois corto a energia. (12) |
| ch3 `storage.rounds[3].say` (Tico) | Ouviu esse trovão? A tempestade de verdade está chegando. (9) |
| ch3 `storage.challenge.ask` | Você carregou a cópia depois de religar. Qual desenho voltou? (10) |

A ponte (`storage.bridge[0]`) e a missão ficam como estão: agora a tempestade chega uma vez só,
na missão. Ganha tensão.

### 4. Personagem falando de si na terceira pessoa (voz) — PEQUENO E CLARO (muitas linhas)
Cada momento aparece com o rosto e o nome de quem fala (`practice.js`, função `speech`). Em uns
28 momentos o personagem fala dele mesmo como se fosse outro: embaixo do rosto da Nori, "Nori
aperta «subir»"; embaixo do Tico, "O Tico desenha na bancada". Em outras lições (portão,
códigos, encomendas, capítulo 5) eles falam na primeira pessoa. Fica parecendo narrador de
manual, e a voz muda de uma lição para outra.

Lista completa e a proposta (primeira pessoa, mesmo conteúdo):

| Onde | Proposta |
|---|---|
| ch3 `latch.rounds[0]` (Nori) | Apertei «subir» e continuo segurando o botão. |
| ch3 `latch.rounds[1]` (Nori) | Preciso das patas livres. Pronto, soltei o botão. |
| ch3 `latch.rounds[2]` (Nori) | A entrega acabou. Aperto «baixar» e solto. |
| ch3 `memory.rounds[0]` (Lumi) | Vou guardar um recado no armário 2: o bit 1. |
| ch3 `memory.rounds[1]` (Lumi) | Agora gravo 0 no armário 3. |
| ch3 `memory.rounds[3]` (Lumi) | Também gravo 1 no armário 0. |
| ch3 `storage.rounds[0..1]` (Tico) | ver achado 3 |
| ch4 `review.rounds[0]` (Lumi) | Preciso mandar 13 para o Tico, lá longe. (hoje: "para a estação", mas a Lumi está na estação) |
| ch4 `clock.rounds[0]` (Lumi) | Toco o sino duas vezes para a equipe. |
| ch4 `clock.rounds[2]` (Lumi) | ver achado 14 |
| ch4 `route.rounds[0]` (Tico) | Começo com o nariz para a direita. A única ordem é «Virar à direita». |
| ch4 `route.rounds[1]` (Tico) | Da saída, viro à esquerda duas vezes. |
| ch4 `route.rounds[2]` (Tico) | A marca está na coluna 6. Eu começo na coluna 4. |
| ch4 `route.rounds[3]` (Tico) | Eu sigo um botão do caminho de cada vez, na ordem. |
| ch4 `route.extra.rounds[0]` (Nori) | Escrevo ordens para a máquina, uma por linha. |
| ch4 `route.extra.rounds[4].explain` (Nori) | Um programa. Agora vou escrever essas ordens com luzes acesas e apagadas. |
| ch4 `instructions.rounds[0]` (Nori) | Leio no caderno de ordens: CARREGAR 2. |
| ch4 `instructions.rounds[2]` (Nori) | O acumulador tem 3. Eu envio 01 10. |
| ch4 `instructions.rounds[3]` (Nori) | Quero o número na janela. |
| ch4 `cpu.rounds[0]` (Tico) | Fui à lista: «Já peguei a ordem!» |
| ch4 `cpu.rounds[2]` (Tico) | Agora eu cumpro a ordem. |
| ch4 `branch.detour.rounds[0]` (Tico) | Cada tábua do cais tem um número. SOMAR −1 é um passo para trás. Estou no 2. |
| ch4 `branch.detour.rounds[1]` (Tico) | Agora estou no −1. |
| ch4 `branch.detour.rounds[2]` (Tico) | Estou no −4 e quero chegar ao −2. |
| ch4 `branch.detour.rounds[3]` (Tico) | Quanto mais para trás eu ando, menor o número da tábua. |
| ch4 `pixels.rounds[0]` (Tico) | Vou rodar 2 + 3 até o fim. |
| ch4 `pixels.rounds[1]` (Tico) | Agora rodo 2 + 4. |
| ch4 `pixels.rounds[2]` (Tico) | Rodo 2 + 3 e paro logo depois de SOMAR. |

As perguntas em negrito (`ask`) que dizem "ele" (por exemplo "Ele dá 3 passos para trás. Onde
ele para?" nas tábuas) passam para "eu": «Dou 3 passos para trás. Onde eu paro?». Vale o mesmo
para o inglês. Sugestão de teste: um aviso no teste de conteúdo quando a fala de um momento
contém o nome de quem fala.

### 5. O "caminho de volta" só aparece no capítulo 5 (arco) — GRANDE (decisão do Leandro)
O fecho final é forte ("Meu caminho de volta está na tela. A estação pode reabrir!"), mas não foi
plantado: nos capítulos 1 a 3 ninguém fala do caminho de volta do Tico, e a criança não sente
que cada peça aproxima esse momento. O próprio Akita põe o caminho de volta como objetivo na
página inicial e no título da trilha, então lembrar dele não inventa nada; a proposta não diz
para onde ele leva nem de onde o Tico volta (o original é silencioso, e continua assim).

Uma fala a mais nos fechos 1 a 3 (o 4 já tem o gancho da Nori):
- ch1 `closing[2]` (Tico): «Com luz, eu acho o cais. Um dia, quem sabe, acho também o meu
  caminho de volta.» (16)
- ch2 `closing[2]` (Lumi): «Os sinais chegam longe. Será que um dia mostram o caminho de volta
  do Tico?» (14)
- ch3 `closing[2]` (Tico): «Uma estação que lembra… Será que ela vai lembrar o meu caminho de
  volta?» (13)

Custo: três falas novas (PT e EN), o teste de tamanho e de personagens já cobre.

### 6. "Gaveta" quer dizer flash na lição e RAM + flash na missão — PEQUENO E CLARO
O Akita escreve em «Quando a energia cai»: "A bancada é a RAM. A gaveta é a memória flash."
Mas a peça da bancada dele se chama "Gaveta de memória" e mostra a RAM. A missão 3 herda isso:
"A Caixa-Luz agora tem uma gaveta de memória: RAM e flash" e "O botão da gaveta que captura o
sinal põe o número na RAM". Uma criança que acabou de aprender "gaveta = flash" tropeça.
A fala da expansão pode desfazer o nó sem tocar no Akita:
- ch3 `mission.intro[0]` (Nori): «A peça nova se chama gaveta de memória. Dentro dela: a RAM,
  que esquece, e a flash, que guarda.» (19)
- dicas com o nome exato dos botões da bancada (`i18n.js` 356 a 358):
  `steps[1].hint` «Aperte «Capturar sinal na RAM».»; `steps[3].hint` «Use «Salvar RAM na
  memória flash».»; `steps[5].hint` «A RAM esvaziou. A flash guardou o 5: use «Restaurar da flash
  para a RAM».»

### 7. «Repita um padrão»: o mapa já tem REPITA antes de alguém inventar, e a mesma ideia é dita 4 vezes — PEQUENO E CLARO
- A ponte diz "os quatro lados têm as mesmas duas ordens" (escritas quatro vezes, como no texto
  do Akita), mas o primeiro momento diz "Meu mapa diz REPITA 4 [ … ]". Contradição.
- "Deve ter um jeito mais curto!" (ponte do Tico), "Tem que ter um jeito mais rápido!" (fala do
  Akita), "Que trabalheira para digitar!" (Lumi) e "Será que dá para dizer uma vez só" (Tico):
  quatro vezes a mesma descoberta em sequência. A fala do Akita deve ser a dona da ideia.

Propostas:
- ch5 `turtle.bridge[1]` (Tico): «Ando, viro, ando, viro… Quatro vezes a mesma coisa. Vou ficar
  tonto!» (12)
- ch5 `repeat.rounds[0].say` (Lumi): «Com o REPITA, meu mapa cabe numa linha: REPITA 4 [ AVANCE 4
  DIREITA 90 ].» (14)
- o diálogo de bifurcação (`fork.lines`) fica como está.

### 8. A Caixa-Luz aparece com nome só no fim do capítulo 1 — PEQUENO E CLARO
A primeira menção é na ponte de «Duas regras juntas» ("A Caixa-Luz precisa de tudo junto"). A
criança que entra pelas lições, sem ter aberto a bancada, não sabe o que é. A abertura já tem a
cena certa (a Nori acha bateria e lâmpada na bancada):
- ch1 `opening[1]` (Nori): «Achei uma bateria e uma lâmpada na bancada. É o começo de uma
  Caixa-Luz!» (14)

### 9. Dois rótulos de tela que não combinam com a cena — PEQUENO E CLARO
- `ui.show` "Mostrar à visita" aparece em todas as missões. Só a do capítulo 1 tem visita; no 2 o
  Tico está longe, no 3 é a tempestade, no 4 e no 5 é a máquina. Proposta: «Pronto, conferir» /
  "Done, check it".
- `ui.bridge` "Enquanto isso, na estação" abre as pontes, mas a ponte conta o que vem *depois*
  da lição, não algo simultâneo. Proposta: «Logo depois, na estação» / "Right after, at the
  station".

### 10. «Um livro de códigos»: a resposta está dentro da pergunta — PEQUENO E CLARO
`codes.rounds[3]` diz "100 quer dizer «chegou visita»" e pergunta "Que padrão eu mando?". Não há
o que pensar. O Guia do Akita pede para a criança inventar um código; dá para ela pelo menos
escolher um padrão **livre** no livro (101 e 011 ela acabou de ler nos momentos anteriores):
- say (Tico): «Falta uma página no nosso livro: «chegou visita». Precisa de um padrão ainda
  livre.» (14)
- ask: «Qual destes ainda está livre no livro da estação?»
- opções: 100 · 101 · 011 (resposta continua 100; a explicação fica igual).
Muda duas opções e o texto; a página «100 = chegou visita» continua sendo proposta do Tico.

### 11. «Ordens em palavras»: "acumulador" entra sem apresentação — PEQUENO E CLARO
O momento 1 pergunta "que número a máquina guarda?" e o momento 2 já diz "quanto tem no
acumulador?", sem ninguém dizer o que é. É a regra "situação primeiro, nome depois" quebrada.
- ch4 `route.extra.rounds[1].say` (Nori): «A máquina guarda o número num cantinho chamado
  acumulador. Agora vem SOMAR 1.» (13)

### 12. Missão 4: "LER [0]" aparece sem explicação — PEQUENO E CLARO
A missão pede para prever a primeira ordem da CPU com opções "LER [0] / SOMAR 1 / SAÍDA". "LER"
e "[0]" nunca apareceram antes. Dá para amarrar com os armários do capítulo 3:
- ch4 `mission.intro[0]` (Nori): «A CPU da Caixa-Luz lê o número do armário 0 da RAM, soma 1 e
  mostra na janela.» (18)

### 13. Volta das tábuas: frase confusa e tom de livro — PEQUENO E CLARO
- `branch.detour.back[0]` (Tico) "Então SOMAR −1 é um passo para trás, até depois do zero" —
  "até depois do zero" confunde (o título é "Atrás do zero") e não liga à pergunta que ficou
  aberta ("quanto vale a contagem depois da primeira volta?"). Proposta: «Então SOMAR −1 é um
  passo para trás. E a contagem, que estava no 3?» (14) — a criança volta com a pergunta na mão.
- `branch.detour.back[1]` (Lumi) "Voltemos à contagem da estação!" soa formal. Proposta: «Vamos
  voltar à contagem da estação!»
- `branch.detour.rounds[4].say` "Num termômetro, numa noite muito fria, também aparece −2": no
  Rio, criança quase nunca vê temperatura negativa no ar. Proposta mais próxima: «O
  termômetro do congelador também mostra números assim, como −18.» (10)

### 14. Faltam pequenos momentos de humor do meio para o fim — PEQUENO E CLARO
O capítulo 1 tem "Tico foi lanchar", e funciona. Do capítulo 3 em diante quase não há graça, e
o capítulo 4 é o mais longo. O lore já dá duas piadas prontas:
- a Lumi se adianta (fala do Akita no relógio: "Vou tentar não me adiantar"):
  ch4 `clock.rounds[2].say` (Lumi): «Ops, me adiantei! Liguei Segurar e já toquei três vezes.»
  (10) — a pergunta e a resposta (3 toques) ficam iguais;
- o "foi lanchar" vira piada que volta: ch1 `either.rounds[3].say` (Tico): «O cais está vazio.
  Até eu fui lanchar.» (8)

### 15. Duas aberturas que soam como sumário — PEQUENO E CLARO
- ch5 `opening[2]` (Nori) "Então vamos digitar, repetir e abrir a máquina para olhar por dentro"
  é o índice do capítulo na boca da Nori. Proposta: «Então eu cuido do teclado. Tico, prepara
  esse nariz!» (9)
- ch2 `opening[0]` (Tico) "Vou sair para fazer entregas, longe da estação" não se liga ao fecho
  do capítulo 1. Proposta: «Com o cais aceso, já posso fazer entregas bem longe. Até mais!» (12)

## Observações menores (não entram nos 15)
- ch5 `turtle.rounds[4]` pergunta "Como se chama uma lista de ordens…?" como se "programa" fosse
  novo, mas o nome já foi dado em «Ordens em palavras» (cap. 4). Como lembrança funciona; só a
  fala pode reconhecer: «Igual ao caderno da Nori: você escreveu ordens, e eu segui uma por linha.»
- ch3 `storage.rounds[2]` "um cartão de partida que ninguém escreveu hoje": o "hoje" estranha.
  Alternativa: «…um cartão de partida que ninguém da estação escreveu.»
- ch4 `branch.bridge[1]` (Lumi) "Na janela, com quadradinhos de luz!" responde a pergunta do
  Tico antes da lição. Alternativa com mais curiosidade: «Tem uma janela cheia de
  quadradinhos. Será que eles acendem?»
- ch4 e ch5 `mission.steps[0]` "A estação manda 4 (2) para a Caixa-Luz": a Caixa-Luz está na
  estação. Alternativa: «Vamos começar com 4 nas chaves.»
- `branch.rounds[2].fork.ask` "…e o que acontece quando soma ele?" é coloquial, aceitável na voz
  da Lumi; se quiser mais limpo: «…e o que acontece quando a gente soma um número assim?»
- `free.lines[0]` "como quem ajudou": «…para todo mundo saber quem ajudou.»
- A fórmula "Os engenheiros chamam isso de…" repete em várias lições. **Manter**: virou um
  ritual reconhecível, a criança sabe que ali chega o nome.
- "janela" (saída da CPU) e "tela de desenho" (capítulo 5) estão usados de forma consistente;
  manter a distinção.
- Ritmo do capítulo 1: cinco lições seguidas com "quatro casos + nome". Os achados 2 e 14 já
  dão variação; se o teste com a criança de 9 anos mostrar cansaço, a revisão pedagógica pode encurtar o caso
  "ninguém aperta nada" nas lições 4 e 6.

## O que está bom e não deve mudar
- O uso do lore do Akita como motor das pontes (101/cinco lanternas, tempestade, bandeira) e a
  regra "situação primeiro, nome depois".
- As reações próprias de cada personagem ao resultado e o tom curto, com perguntas.
- O diálogo da estranheza do SOMAR −1 e o convite do Tico, e o encadeamento dos fechos 3→4→5.
