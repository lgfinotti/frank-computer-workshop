# Publicação: duas versões para testar com as crianças

## Endereços (depois de ligar o Pages)
Troque `lgfinotti` pelo usuário, se for outro.
- Com prática e som (esta cópia): `https://lgfinotti.github.io/frank-computer-workshop/?lang=pt-BR`
- Original do Akita (commit `d4f6671`): `https://lgfinotti.github.io/frank-computer-workshop/original/?lang=pt-BR`

Os dois são independentes: o progresso, a bancada e o idioma ficam guardados no navegador por
endereço de site, e como os dois estão no mesmo site, **a trilha de lições e a Caixa-Luz
são compartilhadas** (mesmas chaves do `localStorage`). Para comparar com uma criança que
nunca viu nada, use outro navegador, uma janela anônima ou apague os dados do site entre uma
versão e outra.

## Como ligar (uma vez, no GitHub)
1. Junte o PR 12 na `main` (juntar com "Create a merge commit").
2. Settings → Pages → Build and deployment → Source: **GitHub Actions**.
3. O fluxo `.github/workflows/pages.yml` publica a cada envio para a `main`, ou à mão em
   Actions → Publicar → Run workflow.

## Nomes
O Akita não numera versões: o repositório dele não tem releases, tags nem arquivo de versão.
Por isso os nomes são só uma convenção desta cópia:
- **Original**: o site do Akita no commit `d4f6671`, sem mudar nada.
- **Com prática**: esta cópia (prática curta dentro da história, som). Depois de juntar o
  PR 12, vale marcar a `main` com uma etiqueta Git (por exemplo `v1.0-pratica`), para saber
  qual versão cada criança testou.

O Akita seguiu mudando o site dele depois do `d4f6671` (13/12, 15h17 UTC); esta cópia não acompanha.
