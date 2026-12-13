# Parecer visual e de leitura — parte nova da Oficina (expansion/)

Revisão feita só lendo o código (sem navegador), em 13/12/2026. Nada foi alterado no repositório.
Arquivos lidos: `index.html`, `styles.css` (Akita), `app.js` (onde a lição é montada),
`expansion/expansion.css`, `expansion/practice.js`, `expansion/text.js`, `assets/crew.svg`,
e o texto em `/home/claude/revisao/trilha.md`.

## Resumo em 4 linhas
- **Cores: tudo bem.** Todo texto da parte nova passa com folga do mínimo (4,5:1). Ver a tabela no fim.
- **O problema é tamanho e quantidade:** a fala dos personagens está em letra 14 (menor que a letra
  normal do site, 16), botões de palpite em letra 13, e avisos importantes em letra 10.
- **Antes do primeiro palpite do capítulo 1, a criança lê cerca de 108 palavras** (Akita + parte nova).
- **Dois tropeços de uso:** os botões A, B e Energia da missão só mostram "ligado/desligado" pela cor,
  e o teclado pula para "Recomeçar os momentos" depois de cada palpite.

O Akita não tem tema escuro (`styles.css:2`, `color-scheme: light`), então não há nada a ajustar nisso.
A parte nova não tem animação, e o Akita já desliga as dele para quem pede menos movimento (`styles.css:173`).

---

## Achados, do mais importante ao menos

### 1. A fala dos personagens está em letra pequena — PEQUENO
- **Onde:** `expansion.css:10` (`.x-line p { font-size: 14px }`); a letra normal do site é 16
  (`styles.css:19`). A tarefa do laboratório também é 14 (`expansion.css:16`).
- **Pela criança:** é o texto que ela mais lê (cena, pergunta, resultado, ponte), e está menor que o
  resto da página. Para a criança de 9 anos, que lê devagar, letra pequena cansa mais.
- **Proposta:** subir para 16, o tamanho do próprio Akita para texto corrido. Não muda cor nem forma.
```css
.x-line p { font-size: 16px; line-height: 1.5; }
.x-task { font-size: 16px; }
```

### 2. Muita leitura antes de agir — GRANDE
- **Onde:** abertura do capítulo + título, fala e introdução do Akita + primeiro momento
  (contagem em `trilha.md`, palavras por tela):
  - Capítulo 1, lição «A estação escura»: abertura 41 + Akita 54 + momento 13 = **108 palavras**
    antes do primeiro botão de palpite (o Akita sozinho já pede 54).
  - Tela de "agora teste" (fala + pergunta + tarefa + "Agora teste no laboratório aqui embaixo."):
    média de **29 palavras**; as maiores são «Desenhe» (`turtle` momento 1: 46), «O ritmo da máquina»
    (`clock` momento 2: 41) e «Pule ou volte» (`branch` momento 1: 41).
  - Missão do capítulo 5: até 13 botões e 6 linhas de leituras (ver achado 6).
- **Pela criança:** um leitor lento de 9 anos leva 1 a 2 minutos lendo antes de poder tocar em algo.
- **Proposta (precisa do pai):** escolher uma destas, sem cortar a história:
  (a) a abertura mostra uma fala por vez, com «Seguir»; (b) um adulto lê junto a abertura de cada
  capítulo (dá para dizer isso no Guia, sem mudar a tela); (c) voz gravada para as falas.
  A mais barata e fiel é (b); a que mais ajuda a criança de 9 anos sozinha é (c).

### 3. Botões de palpite com letra 13 e altura 42 — PEQUENO
- **Onde:** todos os botões da parte nova herdam `.button` do Akita (`styles.css:47`:
  `min-height: 42px; font-size: 13px`). Os palpites são frases inteiras, como
  "O braço mexe, mas a campainha não toca" (`trilha.md`, lição `relay`).
- **Pela criança:** frase longa em letra miúda, num alvo um pouco abaixo dos 44 px recomendados
  para dedo em tablet.
- **Proposta:** só dentro da parte nova (os botões dos laboratórios do Akita não mudam). Mesma forma,
  mesma cor, só um pouco maiores:
```css
.x-panel .button { min-height: 44px; font-size: 15px; }
```

### 4. Na missão, A, B e Energia só mostram o estado pela cor — PEQUENO
- **Onde:** `practice.js:548-549` e `:563-564`. O botão diz só "A", "B" ou "Energia"; ligado ou
  desligado aparece só no fundo lilás (`.control-on`, `styles.css:82`). Fundo ligado (#decef6) contra
  desligado (#fffdf8): **1,45:1** — diferença fraca. O Akita, na bancada dele, escreve o estado no
  próprio botão ("A · Chave que vale 4 · 1", "Ligar a energia" — `workbench.js:242` e `:254`).
- **Pela criança:** ela olha "A" e não sabe se está ligada; a missão pede "vire só uma chave".
- **Proposta:** marcar com ● (ligado) e ○ (desligado), a mesma marca que a parte nova já usa nas
  luzes do capítulo 2 (`practice.js:412`). Só CSS, sem texto novo, vale nas duas línguas:
```css
.x-step .x-board .button[aria-pressed="true"]::after { content: ' ●'; }
.x-step .x-board .button[aria-pressed="false"]::after { content: ' ○'; }
```
  (O seletor `.x-step` pega só a missão e a revisão da Caixa-Luz; as luzes do capítulo 2 já têm a
  marca no texto e ficam de fora.) Também vale para as três regras da lâmpada: a escolhida fica com ●.

### 5. Recados importantes escritos com o estilo do contador (letra 10) — PEQUENO
- **Onde:** "Essa volta daqui a pouco." (`practice.js:103`) e o aviso do projeto livre esperando o
  adulto (`practice.js:639`) usam `.x-count`: letra 10, caixa-alta, monoespaçada, cinza
  (`expansion.css:13`). O mesmo estilo do "MOMENTO 2 DE 4".
- **Pela criança:** um recado para ela parece etiqueta técnica e passa batido.
- **Proposta:** o contador continua como está; só os recados ganham letra de texto:
```css
.x-moment > .x-count:not(:first-child), .x-free .x-count {
  font: 650 14px/1.45 var(--body); letter-spacing: 0; text-transform: none; color: var(--ink);
}
```

### 6. O próprio palpite aparece apagado — PEQUENO
- **Onde:** "Você palpitou: …" (`practice.js:95`, `:101`, `:543`) usa `.x-guess`: letra 13, cinza
  (`expansion.css:15`). Contraste 6,56:1 (passa), mas é o texto mais discreto da tela.
- **Pela criança:** a reação do personagem ("Bem como você apostou!") compara com o palpite, e o
  palpite é justamente o que ela menos vê.
- **Proposta:** uma etiqueta lilás, no mesmo jeito do selo verde "✓ Desafio cumprido" (`.x-done`):
```css
.x-guess { display: inline-block; padding: 4px 9px; border-radius: 7px; background: var(--lavender);
  color: var(--ink); font-size: 15px; font-weight: 650; }
```
  Contraste: tinta #2c2243 sobre lavanda #ece4fb = 12,0:1.

### 7. Depois do palpite, o teclado cai em "Recomeçar os momentos" — PEQUENO (uma linha de JS)
- **Onde:** a partir do 2º momento, o primeiro botão da tela é "Recomeçar os momentos"
  (`practice.js:81-82`, dentro do contador). O foco vai para "o primeiro botão"
  (`practice.js:204`, `:231`, `:475`, `:488`). Então, depois de "Seguir" ou de um palpite, quem usa
  teclado (ou leitor de tela) cai em "Recomeçar", e não no palpite nem no "Seguir".
- **Pela criança:** no PC, apertar Enter duas vezes recomeça a cena sem querer. No tablet o anel de
  foco não aparece, mas o leitor de tela anuncia "Recomeçar" primeiro.
- **Proposta:** nas quatro linhas, trocar `querySelector('button')` por
  `querySelector('button:not([data-x-restart])')`. Pela regra do `AGENTS.md`, entra primeiro um teste
  que falha e um registro em `docs/ACHADOS.md`.

### 8. "Recomeçar os momentos" é um alvo de toque minúsculo — PEQUENO
- **Onde:** botão-texto (`.text-button`, `styles.css:93`: `padding: 2px 3px`), dentro da linha de
  letra 10. Altura útil perto de 24 px.
- **Pela criança:** difícil de tocar quando quer; e, colado ao contador, parece parte dele.
- **Proposta:**
```css
.x-count .text-button { display: inline-flex; align-items: center; min-height: 44px; margin-left: 6px; }
```

### 9. "O desafio está esperando", mas onde? — GRANDE
- **Onde:** `text.js:16` (`allDone`). Na maioria das lições o desafio é o do quadro amarelo
  «Experimente» do Akita (`app.js:168-174`). Em tablet em pé (até 910 px de largura) esse quadro vai
  para baixo da lição, depois do laboratório e da navegação (`styles.css:148-150`); no celular, para
  o fim da página. Em algumas lições do capítulo 2 o desafio aparece no próprio painel
  (`practice.js:260`, `showPrompt`).
- **Pela criança:** termina os momentos e não sabe para onde ir.
- **Proposta (precisa do pai, porque o texto muda conforme a lição):** quando o desafio não tiver
  pedido próprio, dizer onde ele está:
  PT "Esses foram todos os momentos da cena. Agora faça o desafio do quadro «Experimente»."
  EN "That was every moment of this scene. Now do the challenge in the “Try this” box."
  ("Experimente"/"Try this" é o título que o Akita já usa, `i18n.js:30`.)

### 10. Painel da missão com muitos botões — GRANDE (com uma parte PEQUENA)
- **Onde:** `practice.js:558-577`. No capítulo 5 (`chapter5.js:331`) a missão mostra Energia, A, B, C,
  3 botões da memória, 3 da CPU, 2 do desenho e «Pronto, conferir»: **13 botões** e 6 linhas de
  leituras, sem título entre os grupos (só `aria-label`, que não se vê).
- **Pela criança:** um "painel de avião"; difícil achar o botão que o passo pede.
- **Proposta grande:** cada passo da missão mostra só os grupos que usa.
- **Parte pequena, já:** um traço fino separando os grupos, como os painéis da bancada do Akita:
```css
.x-step .x-board > .x-choices + .x-signal { margin-top: 10px; padding-top: 8px; border-top: 1px dashed var(--line); }
```

### 11. Ordens da máquina no meio da fala sem destaque — GRANDE (texto dos capítulos)
- **Onde:** falas como "A máquina lê o endereço 1: SE ZERO, SALTE 5." (`trilha.md`, `branch`) e
  "REPITA 4 [ AVANCE 4 DIREITA 90 ]" (`repeat`) saem na mesma letra da conversa. O Akita usa letra
  monoespaçada para código (`.listing`, `.console textarea`).
- **Proposta:** marcar essas ordens com `<code>` nos textos dos capítulos e uma regra
  `.x-line code { font: 700 15px var(--mono); }`. Mexe em muitos textos: decisão do pai.

### 12. Tábuas do Tico apertadas no celular — PEQUENO
- **Onde:** 11 tábuas fixas (`expansion.css:29`); num celular de 360 px cada uma fica com ~22 px, e o
  rosto do Tico tem 26 px (`expansion.css:31`). Em tablet em pé cabem ~40 px cada: tudo bem.
- **Proposta:**
```css
@media (max-width: 510px) { .x-plank > svg { width: 20px; height: 20px; } .x-plank { font-size: 11px; } }
```

### Menores (sem mudança proposta)
- **Quem fala está claro:** rosto (40 px) + nome a cada fala (`practice.js:43-45`), no mesmo formato
  da fala do Akita (`app.js:151-154`). Os três nomes têm a mesma cor; quem diferencia é o rosto. Basta.
- **Parte nova x Akita:** painéis com a mesma borda e o mesmo lilás do Akita; a cena de abertura usa o
  mesmo fundo da fala do Akita (#f4eafa); a missão, o amarelo da bancada dele. Não destoa.
- **Botão desabilitado** (tábuas na ponta, ordem já cumprida): opacidade 0,55 do Akita, contraste
  ~3,5:1. Visível o bastante.
- **Leitor de tela:** o painel do momento é `aria-live` e o foco também muda a cada passo; pode haver
  leitura dobrada. Não pesa para os dois, que não usam leitor de tela.
- **Do Akita, não mexer:** no celular os botões de idioma ficam com 27 px e letra 9 (`styles.css:246`).

---

## Contas de contraste (fórmula WCAG; mínimo 4,5:1 para texto, 3:1 para bordas/foco)

| Texto | Cor | Fundo | Razão |
|---|---|---|---|
| Fala | #2c2243 | painel #fbf7fe / cena #f4eafa / missão #fff1c9 | 14,0 / 12,7 / 13,2 |
| Nome do personagem, "Seu palpite" | #5b387d | painel / cena / missão | 8,6 / 7,8 / 8,1 |
| Contador, "Você palpitou" | #5f5571 | painel / cena / missão | 6,6 / 6,0 / 6,2 |
| Título pequeno (eyebrow) | #5d3f8b | painel / cena / missão / trava #fff0be | 7,8 / 7,1 / 7,3 / 7,2 |
| Selo "✓ cumprido" | #175543 | verde #c3efdd | 6,9 |
| Aviso perto de "Marcar" | #734b20 | papel #faf7ef | 7,1 |
| Botão comum / laranja / ligado | #2c2243 | #fffdf8 / #ffae76 / #decef6 | 14,6 / 8,2 / 10,1 |
| Tábua / narizinho do Tico | #2c2243 / #5b387d | #f3e7d4 | 12,1 / 7,5 |
| Botão desabilitado (efetivo) | #8a8396 | #fdfafb | 3,5 |
| Anel de foco | #7750bd | painel / cena / missão | 5,4 / 4,9 / 5,1 |
| Ligado x desligado (só fundo) | #decef6 | #fffdf8 | **1,45** (achado 4) |

As contas foram feitas com um script curto (luminância relativa da WCAG 2), com as cores tiradas de
`styles.css` e `expansion.css`.

---

## As 3 propostas que mais recomendo
1. **Fala em letra 16 e botões da parte nova com 44 px e letra 15** (achados 1 e 3). Duas linhas de
   CSS, nada muda de lugar, e é o que mais ajuda a criança de 9 anos a ler e tocar.
2. **Mostrar ligado/desligado nos botões da missão com ● e ○** (achado 4). Duas linhas de CSS, usa a
   marca que a parte nova já tem, e tira a principal dúvida nas missões.
3. **Decidir com o pai o peso da leitura no começo de cada capítulo** (achado 2): o caminho mais
   simples é o Guia pedir que um adulto leia a abertura junto; o mais completo é voz gravada.
   Junto disso, corrigir o foco que cai em "Recomeçar" (achado 7), que é uma linha.
