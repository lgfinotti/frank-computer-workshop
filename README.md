# Computer Workshop · Oficina do Computador

> **Esta é uma cópia adaptada. / This is an adapted copy.**
> A Oficina do Computador é do [Akita](https://github.com/akitaonrails/frank-computer-workshop); esta cópia foi feita por um pai (Leandro, músico, não programador) com ajuda de IA, para ensinar o filho de 9 anos. Ainda não foi testada com a criança.
> - **Com prática** (esta versão): [português](https://lgfinotti.github.io/frank-computer-workshop/?lang=pt-BR) · [English](https://lgfinotti.github.io/frank-computer-workshop/?lang=en). Acrescenta momentos de palpite sem nota, desafios, uma missão de bancada por capítulo com botões para treinar de novo, e som opcional.
> - **Original do Akita** (para comparar, sem mudanças): [português](https://lgfinotti.github.io/frank-computer-workshop/original/?lang=pt-BR) · [English](https://lgfinotti.github.io/frank-computer-workshop/original/?lang=en)
> - Mudanças nos arquivos dele: [`docs/MUDANCAS_NO_ORIGINAL.md`](docs/MUDANCAS_NO_ORIGINAL.md). Publicação e testes: [`docs/PUBLICACAO.md`](docs/PUBLICACAO.md), [`docs/TESTES.md`](docs/TESTES.md). O texto abaixo é o README do Akita; só os links foram trocados para esta cópia.

[**Play in English**](https://lgfinotti.github.io/frank-computer-workshop/?lang=en) · [**Jogar em português**](https://lgfinotti.github.io/frank-computer-workshop/?lang=pt-BR)

The lighthouse is dark and the last ferry is still out. Help Lumi, Tico, and Nori build a **Glowbox** to light its way home. Fit a sparkstone, try the keys, catch a number in a moon jar, and tap the clockwork. Then send Tico out to draw a trail of stars. Open the Glowbox to see the parts underneath or unplug the latest addition and try the earlier version.

The finished Glowbox draws with the number your switches sent through memory and the CPU. Change that number and see how Tico’s trail changes. Your build and code are saved in the browser.

The workbench is supported by **21 interactive practice labs** in English and Brazilian Portuguese, aimed at ages 8–11. Open the **Grown-up guide** in any lesson for setup ideas, an explanation of what’s happening, and a question to ask the child. Start with [Two keys open the gate](https://lgfinotti.github.io/frank-computer-workshop/?lang=en#gates) if you want to try one activity.

## Try it and tell us what happened

**This is a work in progress.** Feedback from children, families, and educators is needed to decide which lessons need a smaller step, a better illustration, or more time to explore.

If you try a lesson, [open a GitHub issue](https://github.com/lgfinotti/frank-computer-workshop/issues/new) and share whatever you noticed:

- Which lesson and language did you try? An approximate age range is plenty.
- Which part made sense as soon as it clicked into place? Where did the child pause or ask for help?
- Did a character, story moment, or experiment help the idea click? Was any wording awkward in English or Portuguese?

## Em português

O farol apagou e a última balsa ainda está lá fora. Ajude Lumi, Tico e Nori a montar uma **Caixa-Luz** para iluminar a volta. Encaixe a pedra de faísca, teste as chaves, guarde um número no frasco lunar e acorde a engrenagem. Depois mande Tico desenhar um rastro de estrelas. A montagem e o código ficam salvos no navegador.

A bancada tem o apoio de **21 laboratórios interativos**, pensadas para crianças de 8 a 11 anos. O **Guia para adultos** traz ideias para preparar cada atividade, explicações e perguntas para conversar com a criança. Para experimentar, comece por [Duas chaves abrem o portão](https://lgfinotti.github.io/frank-computer-workshop/?lang=pt-BR#gates).

**O projeto ainda está em desenvolvimento.** Precisamos do retorno de quem experimentar as lições para descobrir onde falta um passo, onde uma imagem ajudaria e onde vale dar mais tempo para explorar. [Abra uma issue no GitHub](https://github.com/lgfinotti/frank-computer-workshop/issues/new) e conte qual atividade vocês testaram, em que momento surgiu uma dúvida e o que ajudou a esclarecer a ideia. Pode escrever em português.

## Run locally · Teste local

The workshop is a static site with no build step. From the project directory, run the command below and open [localhost:8000](http://localhost:8000/).

```sh
python3 -m http.server 8000
```

GitHub Pages serves the site from the root of `main`.
