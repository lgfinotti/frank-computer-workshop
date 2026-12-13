# Achados

Cada bug ou observação, com a prova, o teste que o cobre e o estado. Nada é apagado: o que
caiu fica marcado como corrigido ou descartado, com o motivo.

| # | Data | O que | Prova / teste | Gravidade | Estado |
|---|------|-------|---------------|-----------|--------|
| 1 | 2026-12-13 | A frase `Bit {number}` não tem entrada em português no `i18n.js`. A palavra é a mesma nas duas línguas, então a tela não muda. | `tests/unit/original.test.mjs`, teste das traduções (lista de frases sem tradução guardada em `tests/snapshots/original.json`) | Nenhuma | Observação. Fica como o Akita deixou. |
| 2 | 2026-12-13 | A máquina de nuvem onde o Claude trabalha não tem navegador para baixar, então os testes do navegador só rodam no GitHub (e no PC). Ali eles aparecem como "pulados", com o motivo. | `tests/helpers/browser.mjs` (`browserMissing`); no GitHub `REQUIRE_BROWSER=1` faz falhar em vez de pular | Média (o Claude não vê a tela antes do GitHub) | Aberto |
