# Achados

Cada bug ou observação, com a prova, o teste que o cobre e o estado. Nada é apagado: o que
caiu fica marcado como corrigido ou descartado, com o motivo.

| # | Data | O que | Prova / teste | Gravidade | Estado |
|---|------|-------|---------------|-----------|--------|
| 1 | 2026-12-13 | A frase `Bit {number}` não tem entrada em português no `i18n.js`. A palavra é a mesma nas duas línguas, então a tela não muda. | `tests/unit/original.test.mjs`, teste das traduções (lista de frases sem tradução guardada em `tests/snapshots/original.json`) | Nenhuma | Observação. Fica como o Akita deixou. |
| 2 | 2026-12-13 | A máquina de nuvem onde o Claude trabalha não tem navegador para baixar, então os testes do navegador só rodam no GitHub (e no PC). Ali eles aparecem como "pulados", com o motivo. | `tests/helpers/browser.mjs` (`browserMissing`); no GitHub `REQUIRE_BROWSER=1` faz falhar em vez de pular | Média (o Claude não vê a tela antes do GitHub) | Aberto |
| 3 | 2026-12-13 | O portão ficava verde mesmo com teste do navegador falhando. Com o navegador presente, o motivo de pular era um texto vazio (`''`), e o Node entende `skip: ''` como "pular": o teste roda, mas a falha conta como pulada. Achado quando o GitHub mostrou a falha do item 4 com o portão verde. Os testes do original não tinham falha escondida: na mesma execução só o teste do capítulo 1 falhou. | `tests/unit/gate.test.mjs` (roda um teste que sempre falha e exige o portão vermelho; com o defeito de volta, ele falha) | Alta (o portão não protegia) | Corrigido: `skipFor` em `tests/helpers/browser.mjs`, no mesmo commit do teste |
| 4 | 2026-12-13 | No teste do capítulo 1 no navegador, a sequência da missão deixava a chave B ligada no passo 4, e o passo 6 não fechava. Erro do teste, não do app. | GitHub, execução do commit `3d90390`; conferido sem navegador com o `Board` do Akita | Baixa | Corrigido no teste |
| 5 | 2026-12-13 | A revisão de abertura do capítulo 4, feita nas quatro luzes, não ficava guardada como feita (a do capítulo 3, na Caixa-Luz, ficava). Só o caso sem desafio do quadro de luzes. | `tests/browser/chapter4.test.mjs`: falhou no GitHub (commit `9025768`) sem `review-4` no que fica guardado; agora também confere «Revisão feita» depois de recarregar | Baixa | Corrigido em `expansion/practice.js` (`mountExtra`) |
