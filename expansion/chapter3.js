// Chapter 3, “Keep a message”: the moments inside each scene, the checked challenges, the
// opening with its three reminders of chapter 2, the story between the lessons and the
// workbench mission. Same shapes as chapter2.js; the lore rules are in docs/HISTORIA.md.

const choice = (id, en, pt) => ({ id, text: [en, pt] });
const line = (speaker, en, pt) => ({ speaker, text: [en, pt] });

// A lab moment may read the lab its own way (`read`) and say what it saw (`results`).
const lab = (say, ask, set, when, more = {}) => ({ say, ask, set, when, ...more });
const talk = (say, ask, choices, answer, explain) => ({ say, ask, choices, answer, explain });
const number = n => choice(String(n), String(n), String(n));

// Akita's flag lab (story-labs.js) reports { up, pressed }.
const latch = {
  speaker: 'Nori',
  choices: [choice('up', 'Up high', 'No alto'), choice('down', 'Down low', 'Embaixo'),
    choice('middle', 'Halfway', 'No meio do caminho')],
  answer: state => state.up ? 'up' : 'down',
  results: {
    up: ['The flag is up high.', 'A bandeira está no alto.'],
    down: ['The flag is down low.', 'A bandeira está embaixo.']
  },
  hint: ['The flag keeps the last command, raise or lower, even after the button is let go.',
    'A bandeira guarda o último comando, subir ou baixar, mesmo depois de soltar o botão.'],
  rounds: [
    lab(['I press “Raise flag” and keep holding the button.', 'Aperto «Erguer bandeira» e continuo segurando o botão.'],
      ['Where is the flag now?', 'Onde está a bandeira agora?'],
      ['Press “Raise flag”. Don’t press “Release button” yet.', 'Aperte «Erguer bandeira». Não aperte «Soltar botão» ainda.'],
      state => state.up && state.pressed),
    lab(['I need my paws free. I press “Release button”.', 'Preciso das patas livres. Aperto «Soltar botão».'],
      ['Where is the flag now?', 'Onde está a bandeira agora?'],
      ['Press “Raise flag”, then “Release button”.', 'Aperte «Erguer bandeira» e depois «Soltar botão».'],
      state => state.up && !state.pressed,
      { results: () => ['Nobody is holding the button, and the flag is still up.', 'Ninguém segura o botão, e a bandeira continua no alto.'] }),
    lab(['The delivery is done. I press “Lower flag”, then “Release button”.', 'A entrega acabou. Aperto «Baixar bandeira» e depois «Soltar botão».'],
      ['Where is the flag now?', 'Onde está a bandeira agora?'],
      ['Press “Lower flag”, then “Release button”.', 'Aperte «Baixar bandeira» e depois «Soltar botão».'],
      state => !state.up && !state.pressed),
    talk(['The button is free, and the flag keeps the last command.', 'O botão está livre, e a bandeira guarda o último comando.'],
      ['Who is holding the flag up now?', 'Quem está segurando a bandeira no alto agora?'],
      [choice('nobody', 'Nobody: it stays up on its own', 'Ninguém: ela fica sozinha'), choice('me', 'Me', 'Eu'), choice('wind', 'The wind', 'O vento')], 'nobody',
      ['Nobody. It keeps the last command while it has power. Engineers call this part a latch.',
        'Ninguém. Ela guarda o último comando enquanto tem energia. Essa peça é uma trava, o latch dos engenheiros.'])
  ],
  challenge: {
    // Raise, let go with the flag still up, then lower it.
    reached(state, memory) {
      if (state.up && state.pressed) memory.step = 1;
      else if (state.up && memory.step === 1) memory.step = 2;
      else if (!state.up) memory.step = memory.step === 2 ? 3 : 0;
      return memory.step === 3;
    },
    checks: ['The flag went up, stayed up after the button was released, and then came down.',
      'A bandeira subiu, ficou no alto depois de soltar o botão e então baixou.']
  },
  guide: ['Three lab moments follow raise, release and lower; the last one names the latch.',
    'Três momentos no laboratório seguem subir, soltar e baixar; o último dá o nome trava, que o Guia do Akita chama de latch.'],
  bridge: [
    line('Nori', 'One flag keeps one signal. But Lumi has many messages to keep.', 'Uma bandeira guarda um sinal. Mas a Lumi tem muitos recados para guardar.'),
    line('Lumi', 'Then I’ll use lockers, each with a number on the door.', 'Então vou usar armários, cada um com um número na porta.')
  ]
};

// Akita's memory lab (labs.js) reports { ram, address, input }: four lockers, door numbers 0 to 3.
const inLocker = door => state => String(state.ram[door]);
const bit = ['A locker keeps 0 or 1. The number on the door is not inside.', 'O armário guarda 0 ou 1. O número da porta não está dentro.'];
const contentOf = door => state => [`Locker ${door} holds ${state.ram[door]}.`, `O armário ${door} guarda ${state.ram[door]}.`];

const memory = {
  speaker: 'Lumi',
  hint: bit,
  rounds: [
    lab(['I’ll keep a message in locker 2: the bit 1.', 'Vou guardar um recado no armário 2: o bit 1.'],
      ['After writing, what is inside locker 2?', 'Depois de gravar, o que tem dentro do armário 2?'],
      ['Pick door 2, set the input to 1 and write.', 'Escolha a porta 2, ponha a entrada em 1 e grave.'],
      state => state.address === 2 && state.ram[2] === 1,
      { choices: [number(1), number(2), number(0)], read: inLocker(2), results: contentOf(2) }),
    lab(['Now I write 0 in locker 3.', 'Agora gravo 0 no armário 3.'],
      ['What is in locker 2 now?', 'O que tem no armário 2 agora?'],
      ['Pick door 3, set the input to 0 and write. Look at locker 2.', 'Escolha a porta 3, ponha a entrada em 0 e grave. Olhe o armário 2.'],
      state => state.address === 3 && state.input === 0 && state.ram[3] === 0 && state.ram[2] === 1,
      { choices: [number(1), number(0), number(3)], read: inLocker(2), results: contentOf(2) }),
    lab(['Tico flips the input to 0 at door 2, but doesn’t press write.', 'O Tico muda a entrada para 0 na porta 2, mas não aperta gravar.'],
      ['Does locker 2 change?', 'O armário 2 muda?'],
      ['Pick door 2 and set the input to 0, without writing.', 'Escolha a porta 2 e ponha a entrada em 0, sem gravar.'],
      state => state.address === 2 && state.input === 0 && state.ram[2] === 1,
      {
        choices: [choice('same', 'No, it still holds 1', 'Não, continua com 1'), choice('changed', 'Yes, it becomes 0', 'Sim, vira 0')],
        read: state => state.ram[2] === 1 ? 'same' : 'changed',
        results: () => ['Only the input changed. A locker changes only when you press write.', 'Só a entrada mudou. O armário só muda quando você aperta gravar.']
      }),
    lab(['I also write 1 in locker 0.', 'Também gravo 1 no armário 0.'],
      ['How many lockers hold 1 now?', 'Quantos armários guardam 1 agora?'],
      ['Write 1 in locker 0, and keep the 1 in locker 2.', 'Grave 1 no armário 0 e mantenha o 1 no armário 2.'],
      state => state.ram[0] === 1 && state.ram[2] === 1,
      {
        choices: [number(2), number(1), number(3)],
        read: state => String(state.ram.filter(bit => bit === 1).length),
        results: state => [`Lockers holding 1: ${state.ram.filter(bit => bit === 1).length}.`,
          `Armários com 1: ${state.ram.filter(bit => bit === 1).length}.`]
      }),
    talk(['Each locker has a number on its door and a bit inside.', 'Cada armário tem um número na porta e um bit dentro.'],
      ['To find a message, what do I need to know first?', 'Para achar um recado, o que eu preciso saber primeiro?'],
      [choice('address', 'The number on the door', 'O número da porta'), choice('content', 'The bit inside', 'O bit lá dentro'),
        choice('colour', 'The colour of the locker', 'A cor do armário')], 'address',
      ['The number on the door, called the address. The bit inside is the content. Together, the lockers are RAM.',
        'O número da porta, que se chama endereço. O bit dentro é o conteúdo. Juntos, os armários são a RAM.'])
  ],
  challenge: {
    // 1 in locker 2, a look at locker 1, then back to door 2.
    reached(state, memory) {
      if (state.ram[2] !== 1) memory.step = 0;
      else if (state.address === 2) memory.step = memory.step === 2 ? 3 : 1;
      else if (state.address === 1 && memory.step === 1) memory.step = 2;
      return memory.step === 3;
    },
    ask: ['You came back to door 2. What stayed in locker 2?', 'Você voltou à porta 2. O que ficou no armário 2?'],
    choices: [number(1), number(2), number(0)],
    answer: '1',
    checks: ['Locker 2 held 1, the child looked at locker 1 and came back to door 2, and chose 1.',
      'O armário 2 guardou 1, a criança olhou o armário 1, voltou à porta 2 e escolheu 1.']
  },
  guide: ['Four lab moments write, look and count; the last one names address and content.',
    'Quatro momentos no laboratório gravam, olham e contam; o último dá os nomes endereço e conteúdo.'],
  bridge: [
    line('Tico', 'The sky is closing in. A storm is coming!', 'O céu está fechando. Vem tempestade por aí!'),
    line('Lumi', 'If the power goes out, what will the station still remember?', 'Se a energia cair, do que a estação ainda vai lembrar?')
  ]
};

// Akita's power-cycle bench (labs.js) reports { powered, working, saved }. Working RAM is the
// workbench, flash is the drawer, and ROM always shows START (labs.js and lessons.js).
const yesNo = [choice('yes', 'Yes, it comes back', 'Sim, volta'), choice('no', 'No, it is gone', 'Não, sumiu')];

const storage = {
  speaker: 'Tico',
  needsTest: true,
  choices: yesNo,
  hint: ['The drawing workbench forgets without power. The drawer keeps the saved copy. The startup card comes ready.',
    'A bancada do desenho esquece sem energia. A gaveta guarda a cópia salva. O cartão de partida já vem pronto.'],
  rounds: [
    lab(['I’ll practise before the storm. I draw on the workbench and cut the power.', 'Vou treinar antes da tempestade. Desenho na bancada e corto a energia.'],
      ['When the power comes back, does the workbench drawing come back?', 'Quando a energia voltar, o desenho da bancada volta?'],
      ['Draw, switch off, then switch on again.', 'Desenhe, desligue e depois religue.'],
      state => state.powered && state.working === null,
      {
        read: state => state.working === null ? 'no' : 'yes',
        results: () => ['The workbench is empty: the drawing went with the power. A workbench like this is called RAM.',
          'A bancada ficou vazia: o desenho foi com a energia. Uma bancada assim se chama RAM.']
      }),
    lab(['Now I save a copy in the drawer, and only then cut the power.', 'Agora guardo uma cópia na gaveta e só depois corto a energia.'],
      ['When the power comes back, is the drawer copy still there?', 'Quando a energia voltar, a cópia da gaveta ainda está lá?'],
      ['Draw, save, switch off, then switch on again.', 'Desenhe, salve, desligue e depois religue.'],
      state => state.powered && state.working === null && state.saved !== null,
      {
        read: state => state.saved === null ? 'no' : 'yes',
        results: state => [`The drawer still holds ${state.saved}, even without power. This drawer is flash memory.`,
          `A gaveta ainda guarda ${state.saved}, mesmo sem energia. Essa gaveta é a memória flash.`]
      }),
    lab(['Every time it switches on, the station reads a startup card nobody here wrote.',
      'Toda vez que liga, a estação lê um cartão de partida que ninguém daqui escreveu.'],
    ['After switching back on, is the startup card still there?', 'Depois de religar, o cartão de partida ainda está lá?'],
    ['Switch off, then switch on again. Look for START.', 'Desligue e religue. Procure o INICIAR.'],
    state => state.powered && state.working === null,
    {
      read: state => state.powered ? 'yes' : 'no',
      results: () => ['START came back. The card comes ready and never changes: that is ROM.', 'O INICIAR voltou. O cartão já vem pronto e não muda: isso é a ROM.']
    }),
    talk(['Hear that thunder? The real storm is coming.', 'Ouviu esse trovão? A tempestade de verdade está chegando.'],
      ['Where do you keep a drawing so it survives the storm?', 'Onde você guarda um desenho para ele passar pela tempestade?'],
      [choice('flash', 'In flash', 'Na flash'), choice('ram', 'In working RAM', 'Na RAM de trabalho'), choice('rom', 'In ROM', 'Na ROM')], 'flash',
      ['In flash. RAM forgets without power, and ROM comes ready and can’t be changed.',
        'Na flash. A RAM esquece sem energia, e a ROM já vem pronta e não muda.'])
  ],
  challenge: {
    // Save a drawing, draw again, switch off and on, then load the copy back.
    reached(state, memory) {
      memory.step ??= 0;
      if (state.powered && state.saved !== null && state.working === state.saved && memory.step < 4) {
        memory.saved = state.saved;
        memory.step = 2;
      } else if (memory.step === 2 && state.powered && state.working !== null && state.working !== memory.saved) memory.step = 3;
      else if (memory.step === 3 && !state.powered) memory.step = 4;
      else if (memory.step === 4 && state.powered && state.working === null) memory.step = 5;
      else if (memory.step === 5 && state.working === memory.saved) memory.step = 6;
      return memory.step === 6;
    },
    ask: ['You loaded the copy after switching back on. Which drawing came back?', 'Você carregou a cópia depois de religar. Qual desenho voltou?'],
    choices: [choice('saved', 'The one I saved', 'O que eu salvei'), choice('last', 'The last one I drew', 'O último que eu desenhei'),
      choice('none', 'None of them', 'Nenhum')],
    answer: 'saved',
    checks: ['A drawing was saved, a new one drawn, the power cut and restored, the copy loaded, and the child chose “the one I saved”.',
      'Um desenho foi salvo, outro foi feito, a energia caiu e voltou, a cópia foi carregada, e a criança escolheu «o que eu salvei».']
  },
  guide: ['Three lab moments cut the power: the workbench empties, the drawer keeps, the startup card comes back; each name (RAM, flash, ROM) comes after what the child saw. The last one picks where to save.',
    'Três momentos no laboratório cortam a energia: a bancada esvazia, a gaveta guarda, o cartão de partida volta; cada nome (RAM, flash, ROM) vem depois do que a criança viu. O último escolhe onde salvar.'],
  bridge: [
    line('Lumi', 'It’s starting to rain. Before the power goes, let’s protect the Glowbox’s number too.', 'Começou a chover. Antes que a energia caia, vamos proteger o número da Caixa-Luz também.')
  ]
};

// The Glowbox's memory drawer is Akita's workbench stage 3 (board.js and workbench.js):
// capture the signal in RAM, save RAM to flash, restore flash into RAM.
const step = (speaker, say, task, hint, ok) => ({ speaker, say, task, hint, ok });

const review = {
  name: 'review-3',
  controls: ['power', 'a', 'b', 'c', 'signal'],
  start: { power: true },
  intro: [line('Nori', 'Before we keep signals, let’s check the Glowbox still sends numbers.', 'Antes de guardar sinais, vamos ver se a Caixa-Luz ainda manda números.')],
  steps: [
    step('Lumi', ['Tico asks how many lanterns we have: six.', 'O Tico pergunta quantas lanternas temos: seis.'],
      ['Send 6 with the three switches.', 'Mande 6 com as três chaves.'],
      ['Six is 4 + 2: A and B.', 'Seis é 4 + 2: A e B.'],
      ({ power, signal }) => power && signal === 6),
    step('Tico', ['Three parcels here and two more there.', 'Três encomendas aqui e mais duas ali.'],
      ['Send the total.', 'Mande o total.'],
      ['3 + 2 = 5. Five is 4 + 1: A and C.', '3 + 2 = 5. Cinco é 4 + 1: A e C.'],
      ({ power, signal }) => power && signal === 5),
    step('Nori', ['Tico brought one parcel, and I brought another. How many, the station way?', 'O Tico trouxe uma encomenda, e eu trouxe outra. Quantas, do jeito da estação?'],
      ['Send 1 + 1 as crates and loose parcels.', 'Mande 1 + 1 em caixas e soltas.'],
      ['One crate, no loose parcel: 10. On three switches, 010: that’s 2!', 'Uma caixa, nenhuma solta: 10. Em três chaves, 010: é o 2!'],
      ({ power, signal }) => power && signal === 2)
  ]
};

const mission = {
  number: 3,
  after: 'storage',
  controls: ['power', 'a', 'b', 'c', 'signal', 'memory'],
  start: { installed: 3, tested: 3 },
  intro: [line('Nori', 'The Glowbox got memory: working RAM, which forgets, and a flash copy, which stays.', 'A Caixa-Luz ganhou memória: a RAM de trabalho, que esquece, e uma cópia em flash, que fica.')],
  steps: [
    step('Lumi', ['The storm is coming. First, power and the number 5.', 'A tempestade vem aí. Primeiro, energia e o número 5.'],
      ['Turn the power on and send 5.', 'Ligue a energia e mande 5.'],
      ['Power first. Five is 4 + 1: A and C.', 'Energia primeiro. Cinco é 4 + 1: A e C.'],
      ({ power, signal }) => power && signal === 5),
    step('Nori', ['Like my flag, the 5 must stay put, even when the switches change.', 'Igual à minha bandeira, o 5 tem que ficar guardado, mesmo quando as chaves mudarem.'],
      ['Keep the 5 in RAM.', 'Guarde o 5 na RAM.'],
      ['Press “Capture signal in RAM”.', 'Aperte «Capturar sinal na RAM».'],
      ({ power, ram }) => power && ram === 5),
    step('Tico', ['I need the switches for another message: 2.', 'Preciso das chaves para outro recado: 2.'],
      ['Send 2 without losing the 5 in RAM.', 'Mande 2 sem perder o 5 da RAM.'],
      ['Change only the switches. RAM keeps its number until you capture again.', 'Mude só as chaves. A RAM guarda o número até você capturar de novo.'],
      ({ power, signal, ram }) => power && signal === 2 && ram === 5),
    step('Lumi', ['Thunder! RAM forgets when the power goes.', 'Trovão! A RAM esquece quando a energia cai.'],
      ['Save the 5 in flash.', 'Salve o 5 na flash.'],
      ['Use “Save RAM to flash”.', 'Use «Salvar RAM na memória flash».'],
      ({ power, flash }) => power && flash === 5),
    step('Nori', ['The storm cut the station’s power.', 'A tempestade cortou a energia da estação.'],
      ['Switch the power off, like the storm did.', 'Desligue a energia, como a tempestade fez.'],
      ['The power button. The flash will keep the 5.', 'O botão de energia. A flash vai guardar o 5.'],
      ({ power, flash }) => !power && flash === 5),
    step('Tico', ['The storm has passed.', 'A tempestade passou.'],
      ['Switch on and bring the 5 back to RAM, without touching the switches.', 'Religue e traga o 5 de volta para a RAM, sem mexer nas chaves.'],
      ['RAM is empty. The flash kept the 5: use “Restore flash into RAM”.', 'A RAM esvaziou. A flash guardou o 5: use «Restaurar da flash para a RAM».'],
      ({ power, signal, ram }) => power && signal === 2 && ram === 5)
  ]
};

export const chapter3 = {
  number: 3,
  first: 'latch',
  opening: [
    line('Nori', 'Tico wants the flag to stay up, and I need my paws free.', 'O Tico quer a bandeira no alto, e eu preciso das patas livres.'),
    line('Lumi', 'But the signal disappears when nobody holds the button.', 'Mas o sinal some quando ninguém segura o botão.'),
    line('Nori', 'Then the station has to learn to keep it.', 'Então a estação precisa aprender a guardar.')
  ],
  review,
  lessons: { latch, memory, storage },
  mission,
  closing: [
    line('Tico', 'The power is back, and the 5 came back from the flash!', 'A energia voltou, e o 5 voltou da memória flash!'),
    line('Nori', 'Now the station remembers, even after a storm.', 'Agora a estação lembra, mesmo depois de uma tempestade.'),
    line('Tico', 'A station that remembers… Could it remember my way back?', 'Uma estação que lembra… Será que ela vai lembrar o meu caminho de volta?')
  ]
};
