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
  montagem inteira da Caixa-Luz. As "fotos" ficam em `snapshots/original.json`.
- `unit/docs.test.mjs`: os sete arquivos de documentação existem, o `ESTADO.md` tem data,
  nenhum arquivo do Akita sumiu, todo arquivo dele que mudou está em
  `MUDANCAS_NO_ORIGINAL.md`, o `README.md` não mudou e o site segue sem pacotes.
- `browser/original.test.mjs`: abre o site do Akita (tirado do commit `d5f5f20` com
  `git archive`) e esta cópia lado a lado, nas duas línguas, em computador e tablet, e exige
  que tudo o que o original mostra continue igual. As peças novas são marcadas com
  `data-expansion` e ficam de fora da comparação. Também aperta cada botão de cada
  laboratório, marca lição como concluída, abre o Guia e monta a Caixa-Luz. Sem erro no
  console. Tira fotos das telas para `artifacts/` (não vão para o git).

## No GitHub
`.github/workflows/portao.yml` roda `npm run unit` e `npm run browser` a cada envio e guarda
as fotos das telas como anexo da execução ("telas"). Lá, um navegador que falta faz o teste
falhar (`REQUIRE_BROWSER=1`).

## Tempos medidos
- `npm run unit`: cerca de 0,2 s (13/12/2026, nuvem).
- `npm run browser`: ainda não medido (a nuvem do Claude não tem navegador; ver ACHADOS 2).

## Ainda não feito, e por quê
- Comparar as fotos pixel a pixel com fotos aprovadas: as letras mudam de uma máquina para
  outra, então a foto aprovada num lugar falha no outro. Por ora a comparação é do conteúdo
  (texto, botões e rótulos), e as fotos ficam para olhar.
