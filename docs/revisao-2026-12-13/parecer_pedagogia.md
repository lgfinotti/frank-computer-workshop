# Parecer pedagógico: Oficina do Computador (cópia do Leandro)

Papel: pedagoga, ensino de ciência e computação para 9 a 11 anos (4º e 5º ano).
Data: 13/12/2026. Base: `trilha.md` lida inteira, `plano.md`, `essencia.md`, `HISTORIA.md`,
`DECISOES.md`, `textos_de_botoes.js`. Para conferir respostas e o que a criança vê depois de cada
momento (o campo `results`, que não aparece no `trilha.md`), li só os trechos necessários em
`/home/claude/frank-computer-workshop/expansion/chapter*.js` e `labs.js`. Nada foi editado fora
desta pasta.

Grau das afirmações: tudo aqui é **leitura do texto e do código** (estimado). Nada foi medido com
criança. Onde digo "a criança vai…", é hipótese a conferir no teste com o Luiz e a Maria Isabel.

---

## 1. Visão geral em poucas linhas

- A expansão é boa e fiel ao espírito do Akita: palpite antes do teste, resultado mostrado pela
  máquina, sem nota. A história amarra bem (cais, visitas, encomendas, tempestade, caminho de volta).
- As missões dos capítulos 4 e 5 são o ponto alto: pedem previsão antes de cada passo, na própria
  Caixa-Luz. É exatamente "prever, observar, explicar".
- O resultado de cada momento de laboratório (`results`) dá o nome técnico **depois** de a criança
  ver (RAM, flash, ROM, busca, decodificação, execução, acumulador). Isso está muito bem feito.
- O que mais precisa de ajuste é pequeno e de texto: o último momento de muitas lições pergunta
  o **nome** antes de dá-lo; algumas perguntas têm a resposta escrita na própria fala; e há
  quatro ou cinco perguntas ambíguas ou com respostas que se entregam.
- Não proponho etapa nova grande. O único ponto que pede decisão do pai é onde sugerir uma pausa
  no capítulo 4, o mais pesado.

---

## 2. Cadência e ritmo

Momentos por lição (sem contar desafio, revisão e missão):

| Cap. | Lição | Momentos | Observação |
|---|---|---|---|
| 1 | power, relay, invert | 4 cada | bom |
| 1 | gates, either, rules | 5 cada | três tabelas-verdade seguidas; é o conteúdo, tudo bem |
| 2 | bits + «Uma quarta luz» | 5 + 5 | 10 momentos e 2 desafios numa sessão: no limite |
| 2 | codes / adder | 4 / 5 | bom |
| 3 | latch / memory / storage | 4 / 5 / 4 | bom |
| 4 | clock | 4 | bom |
| 4 | route + «Ordens em palavras» | 4 + 5 | 9 momentos e 2 desafios: pesado |
| 4 | instructions / cpu | 5 / 4 | bom |
| 4 | branch + «Atrás do zero» | 5 + 5 (+ escolha) | pesado para quem entra nas tábuas |
| 4 | pixels | 5 | dois momentos repetem o desafio (achado 4) |
| 5 | turtle / repeat / capstone | 5 / 5 / 4 | bom |

- O capítulo 4 é, ao mesmo tempo, o conceitualmente mais difícil e o mais longo
  (cerca de 41 a 46 momentos com revisão e missão). Não acrescentar mais nada lá.
- Monotonia: de «A bandeira fica no alto» em diante, quase toda lição termina com o mesmo
  formato ("Como se chama…?", com duas alternativas absurdas). Ver achado 1.
- Trechos longos sem a criança fazer nada: não achei. As aberturas e pontes têm 1 a 3 falas curtas.

## 3. Progressão e pré-requisitos

- A ordem do Akita foi mantida e funciona. Os pré-requisitos estão vistos antes, com estas exceções:
  - «LER [0]» aparece na Missão 4 como alternativa de previsão sem nunca ter sido mostrado
    (nas lições era CARREGAR). Achado 8.
  - A quarta luz (8 a 15) foi justificada no plano porque o capítulo 4 usaria 4 bits. Como o pai
    escolheu não mexer no capítulo 4 do Akita, ela ficou **sem uso depois** (só na revisão do
    capítulo 4). Ela continua boa (mostra que cada luz vale o dobro), mas precisa de um retorno.
    A janela de «Desenhe com bits» tem 8 quadradinhos: é o lugar natural. Achado 4.
  - «Repita um padrão» (laço) não retoma a repetição por salto de «Pule ou volte», que o próprio
    Guia do Akita compara ("dois níveis de repetição"). Achado 1, item laço.

## 4. Qualidade das perguntas

Problemas por tipo:
- **Resposta escrita na fala**: `codes.rounds[3]`, `clock.rounds[2]`.
- **Pergunta de nome antes do nome**, acertável por eliminação: ver lista no achado 1.
- **Ambíguas ou com duas respostas defensáveis**: `repeat.rounds[3]`, `chapter4 mission.steps[1].predict`,
  `bits.extra.rounds[2]`, `adder.rounds[4]` (o "2" está marcado como errado, mas 10 vale dois).
- **Desafio já respondido nos momentos**: `pixels` (o laboratório só tem 2 + 3 e 2 + 4, e os
  momentos 0 e 1 rodam exatamente esses dois).
- **Entrega pela forma**: `invert.rounds[3]` (o «NÃO» em maiúsculas só aparece na resposta certa).

## 5. Recuperação e revisão

- As revisões de abertura retomam o que importa (portas; bits e soma; 4 luzes e endereço;
  direção do Tico e fases). Bom.
- Ponto fraco: algumas repetem **a mesma frase** da missão anterior (revisão do cap. 2 = missão 1,
  passos 1 a 3; revisão do cap. 3, passo 2 = missão 2, passo 5). Com a mesma deixa, a criança
  reconhece em vez de lembrar. Achado 14.
- "Essa volta daqui a pouco" (o momento errado volta depois) é boa prática de recuperação
  espaçada. Manter.

## 6. Nomes técnicos

- Na maior parte, chegam depois da situação, pelo `results` ou pelo `explain`. Muito bom.
- Exceção sistemática: o último momento de 10 lições **pergunta** o nome (trava, endereço, relógio,
  instrução, programa, operando, salto, negativos, laço) antes de dizê-lo. Achado 1.
- «trava»: o Guia do Akita em português diz «latch». Sugiro o guia da expansão dizer "trava (o Guia
  chama de latch)", para o adulto não estranhar.
- «operando» é palavra pesada para 9 anos e não volta mais na trilha. Não precisa sair, mas a
  criança não deveria ter de escolhê-la; basta ouvi-la (achado 1).
- «programa» é dado duas vezes como nome novo (cap. 4, «Ordens em palavras»; cap. 5,
  «Digite o caminho»). No cap. 5 deve virar lembrança. Achado 1.

## 7. Adequação à idade

- Frases curtas, vocabulário bom, humor leve. Bom.
- Voz dos personagens: em ~30 falas o personagem da lição fala de si na terceira pessoa
  ("A Lumi guarda…" dito pela Lumi, com o rosto e o nome dela no balão). Para uma criança de 9 anos,
  isso confunde quem está falando. Achado 9.
- Termômetro "numa noite muito fria, −2": para crianças do Rio, temperatura negativa não é vivida.
  O congelador de casa é concreto. Achado 12.

## 8. Conteúdo: pontos que podem criar ideia errada

- **10 = dois** (achado 2): a trilha ensina "caixa à esquerda, solta à direita = 10", mas marca
  "2" como resposta errada e nunca diz que 10, nas luzes de «Bits», é a luz do 2 acesa. E a Missão 2
  trata "do jeito da estação" como coisa diferente de "como número", quando 010 **é** o número 2.
  Risco: a criança achar que a soma do somador e o número binário são coisas diferentes.
- **Relógio x contador** (achado 3): "Quantos toques o relógio conta?" mistura o relógio (que só
  dá o ritmo) com o contador (que conta). O Guia do Akita insiste nessa diferença.
- **Pulso do relógio na Caixa-Luz** (só registro, sem achado): na Missão 4, "o botão do relógio faz
  uma instrução inteira", enquanto em «O ritmo da máquina» um pulso faz o contador andar um. É o
  comportamento da bancada do Akita, e a frase está correta para o botão. Se quiser, a dica pode
  dizer "Na Caixa-Luz, o botão do relógio faz as três fases de uma vez", que deixa claro que é uma
  regra desta máquina.
- Física (corrente, relé, inversor), lógica, binário, RAM/flash/ROM e fases da CPU: não achei erro.

---

## 9. Achados, do mais importante ao menos importante

### Achado 1 — O último momento de 10 lições pergunta o nome antes de dá-lo
Onde: `latch.rounds[3]`, `memory.rounds[4]`, `clock.rounds[3]`, `route.rounds[3]`,
`route.extra.rounds[4]`, `instructions.rounds[4]`, `branch.rounds[4]`, `branch.detour.rounds[4]`,
`turtle.rounds[4]`, `repeat.rounds[4]`.
Problema: "Como se chama…?" com duas alternativas absurdas (campainha, lâmpada, sino, mapa,
pares/ímpares) mede só eliminação, inverte a regra "nome depois da situação" e deixa o fim de toda
lição igual. Os capítulos 1 e 2 já fazem do jeito certo (pergunta sobre a ideia, o nome vem no
`explain`).
Proposta: trocar só `ask`, `choices` e `answer`; o nome fica no `explain`.

| Momento | ask novo | alternativas (certa primeiro) | explain novo |
|---|---|---|---|
| latch.rounds[3] | Quem está segurando a bandeira no alto agora? | Ninguém: ela guarda sozinha · A Nori · O vento | Ninguém. Ela guarda o último comando enquanto tem energia. Essa peça se chama trava. |
| memory.rounds[4] | Para achar um recado, o que a Lumi precisa saber primeiro? | O número da porta · O bit lá dentro · A cor do armário | O número da porta, que se chama endereço. O bit dentro é o conteúdo. Juntos, os armários são a RAM. |
| clock.rounds[3] | O que o sino diz às peças da estação? | Quando dar o próximo passo · Qual número guardar · Para que lado ir | Quando. Cada toque é um pulso, e a peça que dá o ritmo se chama relógio. |
| route.rounds[3] | O Tico cumpre as ordens todas de uma vez? | Não: uma de cada vez, na ordem · Sim: todas juntas · Só a última | Uma de cada vez, na ordem. Cada ordem é uma instrução. |
| route.extra.rounds[4] | Em que ordem a máquina cumpre as linhas? | De cima para baixo, uma por vez · De baixo para cima · Todas juntas | De cima para baixo. Uma lista de ordens assim se chama programa. Agora a Nori vai escrever com luzes. |
| instructions.rounds[4] | Em 01 10, qual parte diz com qual número? | Os dois últimos: 10 · Os dois primeiros: 01 | O 10, que é o 2. Esse número que acompanha a ordem se chama operando. |
| branch.rounds[4] | O que fez a máquina voltar ao endereço 1? | O SALTE 1, no endereço 4 · O sino tocou · A contagem chegou a zero | O SALTE 1. Ir para outro endereço, em vez da linha seguinte, se chama salto. |
| branch.detour.rounds[4] | (fala nova, achado 12) Lá dentro está mais frio ou mais quente que 0 grau? | Mais frio · Mais quente | Mais frio. Números menores que zero se chamam números negativos. O − mostra o lado. |
| turtle.rounds[4] | A Nori já escreveu uma lista assim no caderno. Lembra o nome? | Um programa · Um mapa · Um sino | Um programa, como o da Nori. Agora em palavras, e a máquina traduz para bits. |
| repeat.rounds[4] | O REPITA e a contagem que voltava ao endereço 1 fazem o quê parecido? | Fazem as mesmas ordens de novo · Desenham quadrados · Somam 1 | As duas repetem. Ordens que rodam de novo e de novo formam um laço. |

O `say` de cada um pode ficar como está (já descreve a situação). Classe: PEQUENO E CLARO
(texto), mas em lote; vale mostrar a tabela ao pai antes.

### Achado 2 — 10 é dois, e a trilha não diz
Onde: `adder.rounds[4]`, `adder.challenge`, capítulo 2 `mission.steps[5]`, capítulo 3 `review.steps[2]`.
Problema: "2" é marcado como errado em "Uma caixa e nenhuma solta: como se escreve?", embora 10
valha dois; e a missão separa "do jeito da estação" de "como número", quando 010 é o próprio 2.
Proposta:
- `adder.rounds[4]` choices: `10 · 01 · 11` (troca o "2" por "11", erro comum: contar a caixa e a solta).
- `adder.rounds[4].explain`: "Caixa à esquerda, solta à direita: 10. Nas luzes, é a luz do 2 acesa: dois, não dez!"
- capítulo 2 `mission.steps[5].hint`: "Uma caixa, nenhuma solta: 10. Em três chaves, 010: é o 2!"
- capítulo 3 `review.steps[2].hint`: igual.
Classe: PEQUENO E CLARO.

### Achado 3 — Relógio e contador misturados; resposta na fala
Onde: `clock.rounds[2]`.
Problema: a fala diz "a Lumi toca três vezes" e a pergunta é "Quantos toques o relógio conta?"
(resposta 3, já dita); além disso, quem conta é o contador, não o relógio.
Proposta: say "Segurar fica ligado, e a Lumi toca o sino três vezes." · ask "Depois dos três
toques, quanto marca o contador?" · mesmas alternativas `3 · 0 · 1`, certa **0** (ler `state.value`
em vez de `state.ticks`). O `results` atual ("O relógio contou 3 toques, e o contador ficou em 0")
pode virar "O sino tocou 3 vezes, e o contador ficou em 0."
Classe: PEQUENO E CLARO.

### Achado 4 — «Desenhe com bits»: os momentos entregam o desafio, e a quarta luz fica sem retorno
Onde: `pixels.rounds[0]` e `pixels.rounds[1]`; `pixels.challenge`.
Problema: o laboratório só tem 2 + 3 e 2 + 4; os momentos 0 e 1 rodam os dois até o fim, e o
desafio pede para prever exatamente esses dois padrões. A previsão vira lembrança.
Proposta: tirar `pixels.rounds[1]` (2 + 4), deixando o 2 + 4 inédito para o desafio, e pôr no lugar
um momento de conversa que dá uso à quarta luz da Nori:
- say: "A janela tem oito quadradinhos. Lembra da quarta luz da Nori?"
- ask: "Quanto vale o quarto quadradinho, contando da direita?"
- alternativas: `8 · 4 · 16`, certa 8.
- explain: "8, como a luz da Nori. Cada quadradinho para a esquerda vale o dobro."
Classe: PEQUENO E CLARO (troca de um momento por outro).

### Achado 5 — Quadrado torto com duas respostas
Onde: `repeat.rounds[3]`.
Problema: "Qual ordem está sobrando?" em REPITA 4 [AVANCE 4 · DIREITA 90 · AVANCE 2]: tirar o
AVANCE 4 também dá um quadrado (de lado 2, o do momento anterior). Duas respostas defensáveis.
Proposta: say "A Lumi queria o quadrado de lado 4, mas saiu torto: REPITA 4 [AVANCE 4 · DIREITA 90 · AVANCE 2]."
Classe: PEQUENO E CLARO.

### Achado 6 — "Qual fase vem agora?" é ambígua
Onde: capítulo 4 `mission.steps[1].predict`.
Problema: o inglês diz "comes next"; o português "vem agora" pode ser lido como a fase deste passo
(busca, que a própria fala anuncia) ou a seguinte (decodificação, a certa).
Proposta: ask "Depois da busca, qual fase vem?"
Classe: PEQUENO E CLARO.

### Achado 7 — A nova página do livro de códigos está escrita na pergunta
Onde: `codes.rounds[3]`.
Problema: a fala diz "100 quer dizer «chegou visita»" e pergunta que padrão mandar: só copiar.
O Guia do Akita pede que a criança **invente** um código.
Proposta: say "Vamos pôr uma página nova no livro: «chegou visita»." · ask "Que padrão ainda está
livre no nosso livro?" · alternativas `100 · 101 · 011`, certa 100 · explain "100 está livre: 101 e
011 já têm recado. E os dois lados precisam do mesmo livro."
Classe: PEQUENO E CLARO.

### Achado 8 — «LER [0]» sem apresentação
Onde: capítulo 4 `mission.steps[0].predict`.
Problema: a criança escolhe entre «LER [0]», SOMAR 1 e SAÍDA, mas nunca viu LER nem colchetes.
Proposta: alternativas em palavras: "Trazer o número da RAM" (id LOAD) · "Somar 1" · "Mostrar na
janela". O `results` atual já apresenta o nome: "A primeira ordem é LER [0]: trazer o número da RAM."
Acrescentar ao fim do `results`: "O [0] é o armário 0."
Classe: PEQUENO E CLARO.

### Achado 9 — Personagem falando de si na terceira pessoa
Onde: ~30 falas: `latch.rounds[0..2]` (Nori), `memory.rounds[0,1,3]` (Lumi), `storage.rounds[0,1]`
(Tico), `clock.rounds[0,2]` (Lumi), `route.rounds[0..3]` (Tico), `route.extra.rounds[0]` (Nori),
`instructions.rounds[0,2,3]` (Nori), `cpu.rounds[0,2]` (Tico), `pixels.rounds[0..2]` (Tico),
`branch.detour.rounds[0..3]` (Tico), capítulo 4 `review.rounds[0]` (Lumi).
Problema: o balão mostra o rosto e o nome do personagem, que diz "A Lumi guarda…". Os capítulos 1
e 5 já usam a primeira pessoa ("Cheguei primeiro", "Eu começo").
Proposta: primeira pessoa. Exemplos: "Eu guardo um recado no armário 2: o bit 1." · "Aperto
«subir» e continuo segurando o botão." · "Eu desenho na bancada. Aí a tempestade corta a energia."
· "Eu estou no 2." Quando o sujeito for outro personagem (ex.: "O Tico muda a entrada" dito pela
Lumi), fica como está.
Classe: PEQUENO E CLARO (texto, em lote).

### Achado 10 — "Uma luz a mais dá o dobro de números" logo depois de escolher 15
Onde: `bits.extra.rounds[4].explain`.
Problema: a criança acabou de descartar o 16; de 7 para 15 não é o dobro, e a frase confunde.
Proposta: "Tudo aceso: 8 + 4 + 2 + 1 = 15. Contando o zero, são 16 números: o dobro dos 8 de antes."
Classe: PEQUENO E CLARO.

### Achado 11 — "Qual luz você acende primeiro?" não tem resposta única
Onde: `bits.extra.rounds[2]`.
Problema: qualquer ordem de acender dá 12; a pergunta trata uma estratégia como fato.
Proposta: ask "Qual é a maior luz que cabe no 12?" (alternativas e resultado ficam).
Classe: PEQUENO E CLARO.

### Achado 12 — «Atrás do zero»: a regra vem antes da experiência, e o termômetro não é do Rio
Onde: `branch.detour.rounds[0]`, `branch.detour.rounds[3]`, `branch.detour.rounds[4]`.
Problema: o momento 0 já diz "SOMAR −1 é um passo para trás", que é a conclusão do `back[0]`;
o momento 3 diz a regra ("quanto mais para trás, menor") logo antes de perguntar; e noite a −2 não
é vivida por crianças cariocas.
Proposta:
- rounds[0].say: "Cada tábua do cais tem um número. Para trás, o número diminui. Eu estou no 2."
- rounds[3].say: "Olhe duas tábuas atrás do zero: a −5 e a −1." (o `explain` atual já dá a regra)
- rounds[4].say: "No congelador de casa, o termômetro marca −18 graus." · ask e alternativas: ver achado 1.
Classe: PEQUENO E CLARO.

### Achado 13 — Capítulo 4 pesado: falta um ponto de pausa
Onde: «Oriente Tico» + «Ordens em palavras» (9 momentos, 2 desafios); «Pule ou volte» + «Atrás do zero».
Problema: as sessões de 20 a 30 minutos do Akita ficam apertadas no capítulo mais difícil.
Proposta (mínima): no `route.extra.guide` e no `branch.detour.guide`, acrescentar: "Bom lugar para
parar hoje e continuar amanhã." Não acrescentar mais momentos ao capítulo 4.
Classe: GRANDE (onde dividir as sessões é decisão do pai; o texto em si é pequeno).

### Achado 14 — Revisões copiam a frase da missão anterior
Onde: capítulo 2 `review.steps[0..2]` (= capítulo 1 `mission.steps[1..3]`); capítulo 3
`review.steps[2]` (= capítulo 2 `mission.steps[5]`).
Problema: mesma deixa, mesma frase: a criança reconhece em vez de lembrar.
Proposta: mudar a situação, mantendo a tarefa. Exemplos: "Hoje o portão só abre se a Lumi e o Tico
chegarem juntos." · "Uma visita chegou pelo lado do A. A campainha precisa tocar." · "A nuvem cobriu
o sensor: o A diz «escuro»." · capítulo 3: "O Tico trouxe uma encomenda, e a Nori outra. Mande as
duas do jeito da estação."
Classe: PEQUENO E CLARO.

### Achado 15 — Projeto livre: letras com diagonal
Onde: `free.guide` (21b).
Problema: o Tico só vira 90 graus; letras como M, N, V, Z não têm diagonal. A criança pode travar
(a Maria Isabel começa com M).
Proposta: acrescentar ao `free.guide`: "O Tico só vira em ângulo reto: letras com diagonal viram
degraus ou ficam quadradinhas, e tudo bem."
Classe: PEQUENO E CLARO.

---

## 10. Achados menores (fora dos 15)

- `invert.rounds[3]`: o «NÃO» em maiúsculas só aparece na alternativa certa. Escrever "Se não está
  chovendo, a gente brinca lá fora." · `invert.rounds[2].explain`: "Ele vira o sinal" (quem é
  "ele"?) → "A luz noturna vira o sinal ao contrário: entra 1, sai 0. Entra 0, sai 1."
- `storage.rounds[2].say`: "que ninguém escreveu hoje" → "que já veio pronto de fábrica".
- `latch.guide`: "trava (o Guia do Akita chama de latch)".
- Capítulo 4 `mission.steps[3].hint`: "Na Caixa-Luz, o botão do relógio faz as três fases de uma vez."
- `repeat.rounds[0].fork.lines`: a queixa "que trabalheira" aparece três vezes seguidas (ponte,
  fala do Akita e escolha). A primeira linha da escolha pode sair.

## 11. O que está bom e não deve mudar

- O molde palpite → laboratório → resultado da máquina, com o nome técnico no resultado, e o
  "essa volta daqui a pouco" para o que deu diferente.
- As missões dos capítulos 4 e 5 (previsão antes de cada passo na Caixa-Luz) e o fio da história
  (cais, encomendas, tempestade, caminho de volta), com as pontes curtas.
- A escolha do «Atrás do zero» na hora do SOMAR −1 (com ajuda automática para quem erra) e do REPITA:
  respeita quem já sabe sem deixar ninguém sem apoio.
