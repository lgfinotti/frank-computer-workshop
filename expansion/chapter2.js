// Chapter 2, “Send a signal”: the moments inside each scene, the checked challenges, the
// opening with its three reminders of chapter 1, the story between the lessons and the
// workbench mission. Same shapes as chapter1.js; the lore rules are in docs/HISTORIA.md.

const choice = (id, en, pt) => ({ id, text: [en, pt] });
const line = (speaker, en, pt) => ({ speaker, text: [en, pt] });

// A lab moment may read the lab its own way (`read`) and say what it saw (`results`).
const lab = (say, ask, set, when, more = {}) => ({ say, ask, set, when, ...more });
const talk = (say, ask, choices, answer, explain) => ({ say, ask, choices, answer, explain });

// Akita's station codebook (labs.js), by the pattern of lights.
const codebook = { '000': 'wait', '011': 'lantern', '101': 'dock', '111': 'clear' };
const messages = {
  wait: choice('wait', 'Wait at the station', 'Espere na estação'),
  lantern: choice('lantern', 'Bring a lantern', 'Traga uma lanterna'),
  dock: choice('dock', 'Meet at the dock', 'Venha ao cais'),
  clear: choice('clear', 'Dock is clear', 'O cais está livre')
};
const number = n => choice(String(n), String(n), String(n));
const sumOf = state => [`The lit lights add up to ${state.number}.`, `As luzes acesas somam ${state.number}.`];

const bits = {
  speaker: 'Lumi',
  hint: ['Add the values of the lights that are on: 4, 2 and 1.', 'Some o valor das luzes acesas: 4, 2 e 1.'],
  rounds: [
    lab(['Far away, Tico sees the 4 light and the 2 light on.', 'Lá longe, Tico vê acesas a luz do 4 e a luz do 2.'],
      ['What number does he read?', 'Que número ele lê?'],
      ['Light the 4 and the 2, and look at the number.', 'Acenda a luz do 4 e a do 2 e veja o número.'],
      state => state.pattern === '110',
      { choices: [number(6), number(3), number(5)], read: state => String(state.number), results: sumOf }),
    lab(['Tico needs 3 lanterns for the night deliveries.', 'Tico precisa de 3 lanternas para as entregas da noite.'],
      ['Which lights do you turn on for 3?', 'Quais luzes você acende para o 3?'],
      ['Turn on the lights that add up to 3.', 'Acenda as luzes que somam 3.'],
      state => state.number === 3,
      {
        choices: [choice('011', 'The 2 and the 1', 'A do 2 e a do 1'), choice('101', 'The 4 and the 1', 'A do 4 e a do 1'),
          choice('100', 'Only the 4', 'Só a do 4')],
        read: state => state.pattern,
        results: () => ['3 is 2 + 1: the 2 light and the 1 light.', 'O 3 é 2 + 1: a luz do 2 e a luz do 1.']
      }),
    lab(['Now Tico sees only the 1 light on.', 'Agora Tico vê só a luz do 1 acesa.'],
      ['What number does he read?', 'Que número ele lê?'],
      ['Leave only the 1 light on.', 'Deixe acesa só a luz do 1.'],
      state => state.pattern === '001',
      { choices: [number(1), number(4), number(0)], read: state => String(state.number), results: sumOf }),
    lab(['A visitor sent 7 parcels to the dock.', 'Uma visita mandou 7 encomendas para o cais.'],
      ['How many lights do you turn on for 7?', 'Quantas luzes você acende para o 7?'],
      ['Turn on the lights that add up to 7.', 'Acenda as luzes que somam 7.'],
      state => state.number === 7,
      {
        choices: [choice('1', 'One', 'Uma'), choice('2', 'Two', 'Duas'), choice('3', 'All three', 'As três')],
        read: state => String([...state.pattern].filter(bit => bit === '1').length),
        results: () => ['7 is 4 + 2 + 1: every light is on.', 'O 7 é 4 + 2 + 1: todas as luzes acesas.']
      }),
    talk(['Three lights, and each one is on or off.', 'São três luzes, e cada uma está acesa ou apagada.'],
      ['What is the biggest number three lights can send?', 'Qual é o maior número que três luzes conseguem mandar?'],
      [number(7), number(8), number(3)], '7',
      ['All on: 4 + 2 + 1 = 7. Each light is a bit; its place gives its value.',
        'Tudo aceso: 4 + 2 + 1 = 7. Cada luz é um bit; o lugar diz o valor.'])
  ],
  challenge: {
    // Five, then seven with one more light, then three numbers Tico asks for.
    setup(memory, random) {
      const pool = [0, 1, 2, 3, 4, 6];
      memory.asked = [];
      while (memory.asked.length < 3) memory.asked.push(...pool.splice(Math.floor(random() * pool.length), 1));
      memory.step = 0;
    },
    reached(state, memory) {
      if (memory.step === 0 && state.number === 7 && memory.last === 5) memory.step = 1;
      else if (memory.step >= 1 && state.number === memory.asked[memory.step - 1]) memory.step++;
      memory.last = state.number;
      return memory.step > memory.asked.length;
    },
    prompt: memory => memory.step === 0
      ? [['Send 5. Then turn on just one more light to send 7.', 'Mande 5. Depois acenda só mais uma luz para mandar 7.'], {}]
      : [['Tico asks for {number}. Send it with the lights.', 'Tico pede {number}. Mande com as luzes.'], { number: memory.asked[memory.step - 1] }],
    target: memory => memory.step === 0 ? null : memory.asked[memory.step - 1],
    checks: ['The lights showed 5, then 7 with one more light, then the three numbers Tico asked for (picked at random).',
      'As luzes mostraram 5, depois 7 com uma luz a mais, e então os três números que Tico pediu (sorteados).']
  },
  guide: ['Four lab moments read and build numbers from 0 to 7; the last one names the bit.',
    'Quatro momentos no laboratório leem e montam números de 0 a 7; o último dá o nome de bit.'],
  bridge: [
    line('Lumi', 'Nine parcels arrived for Tico! But three lights only go up to 7.', 'Chegaram 9 encomendas para o Tico! Mas três luzes só vão até 7.'),
    line('Nori', 'Then I’ll fit a fourth light, worth 8. It’s just below.', 'Então vou instalar uma quarta luz, que vale 8. Está logo abaixo.')
  ],
  extra: fourthLight()
};

// The plan's bridge lesson 7b, kept inside “Bits” so Akita's 21 lessons stay as they are
// (Leandro, 2026-12-13). Nori's own small board with four lights; nothing of Akita's changes.
function fourthLight() {
  const highest = state => String([8, 4, 2, 1][state.pattern.indexOf('1')] ?? 0);
  return {
    name: 'fourth-light',
    title: ['A fourth light', 'Uma quarta luz'],
    speaker: 'Nori',
    lights: [8, 4, 2, 1],
    hint: ['Start with the biggest light that fits, then add the rest.', 'Comece pela maior luz que cabe, depois some o resto.'],
    rounds: [
      lab(['The new light is worth 8. Tico sees only that one on.', 'A luz nova vale 8. Tico vê só ela acesa.'],
        ['What number does he read?', 'Que número ele lê?'],
        ['Turn on only the 8 light.', 'Acenda só a luz do 8.'],
        state => state.pattern === '1000',
        { choices: [number(8), number(1), number(4)], read: state => String(state.number), results: sumOf }),
      lab(['The nine parcels are waiting at the dock.', 'As nove encomendas estão esperando no cais.'],
        ['Which lights do you turn on for 9?', 'Quais luzes você acende para o 9?'],
        ['Turn on the lights that add up to 9.', 'Acenda as luzes que somam 9.'],
        state => state.number === 9,
        {
          choices: [choice('1001', 'The 8 and the 1', 'A do 8 e a do 1'), choice('0111', 'The 4, the 2 and the 1', 'A do 4, a do 2 e a do 1'),
            choice('1100', 'The 8 and the 4', 'A do 8 e a do 4')],
          read: state => state.pattern,
          results: () => ['9 is 8 + 1: the 8 light and the 1 light.', 'O 9 é 8 + 1: a luz do 8 e a luz do 1.']
        }),
      lab(['Now there are 12 parcels.', 'Agora são 12 encomendas.'],
        ['Which is the biggest light that fits in 12?', 'Qual é a maior luz que cabe no 12?'],
        ['Turn on the lights that add up to 12.', 'Acenda as luzes que somam 12.'],
        state => state.number === 12,
        {
          choices: [number(8), number(4), number(2)],
          read: highest,
          results: () => ['12 is 8 + 4. The biggest light that fits comes first.', 'O 12 é 8 + 4. A maior luz que cabe vem primeiro.']
        }),
      lab(['Tico sees 1011.', 'Tico vê 1011.'],
        ['What number does he read?', 'Que número ele lê?'],
        ['Make 1011 with the lights.', 'Monte 1011 com as luzes.'],
        state => state.pattern === '1011',
        { choices: [number(11), number(13), number(7)], read: state => String(state.number), results: sumOf }),
      talk(['Four lights, and each one is on or off.', 'São quatro luzes, e cada uma está acesa ou apagada.'],
        ['What is the biggest number four lights can send?', 'Qual é o maior número que quatro luzes conseguem mandar?'],
        [number(15), number(16), number(8)], '15',
        ['All on: 15. From 0 to 15 there are 16 numbers, twice the 8 numbers of three lights.',
          'Tudo aceso: 15. Do 0 ao 15 são 16 números, o dobro dos 8 números de três luzes.'])
    ],
    challenge: {
      // 9, then 12, then 15, in that order.
      setup(memory) { memory.step = 0; },
      reached(state, memory) {
        if (state.number === [9, 12, 15][memory.step]) memory.step++;
        return memory.step === 3;
      },
      prompt: memory => [['Tico asks for 9, then 12, then 15. Now send {number}.', 'Tico pede 9, depois 12, depois 15. Agora mande {number}.'],
        { number: [9, 12, 15][memory.step] }],
      target: memory => [9, 12, 15][memory.step] ?? null,
      checks: ['The four lights showed 9, then 12, then 15, in that order.',
        'As quatro luzes mostraram 9, depois 12, depois 15, nessa ordem.']
    },
    guide: ['Nori’s board with a light worth 8: numbers from 8 to 15, and the biggest light that fits comes first.',
      'O quadro da Nori com uma luz que vale 8: números de 8 a 15, e a maior luz que cabe vem primeiro.'],
    bridge: [
      line('Lumi', 'Tico, I lit 101 to say “meet at the dock”!', 'Tico, acendi 101 para dizer «venha ao cais»!'),
      line('Tico', 'I counted five and brought five lanterns…', 'Eu contei cinco e trouxe cinco lanternas…')
    ]
  };
}

const codes = {
  speaker: 'Tico',
  hint: ['Same lights, different book. Look at which reading button is on.', 'Mesmas luzes, outro livro. Veja qual botão de leitura está ligado.'],
  rounds: [
    lab(['Lumi lit 101. I read it with the number book.', 'A Lumi acendeu 101. Eu leio com o livro dos números.'],
      ['What do I understand?', 'O que eu entendo?'],
      ['Make 101 and choose “Number”.', 'Monte 101 e escolha «Número».'],
      state => state.pattern === '101' && !state.asMessage,
      {
        choices: [number(5), messages.dock, number(101)],
        read: state => state.asMessage ? codebook[state.pattern] ?? 'none' : String(state.number),
        results: () => ['With the number book, 101 is 5.', 'No livro dos números, 101 é 5.']
      }),
    lab(['Now I open the station book. Nobody touches the lights.', 'Agora abro o livro da estação. Ninguém mexe nas luzes.'],
      ['What does 101 mean now?', 'O que 101 quer dizer agora?'],
      ['Keep 101 and choose “Station message”.', 'Deixe 101 e escolha «Mensagem da estação».'],
      state => state.pattern === '101' && state.asMessage,
      {
        choices: [messages.dock, messages.lantern, number(5)],
        read: state => codebook[state.pattern] ?? 'none',
        results: () => ['In the station book, 101 says “meet at the dock”.', 'No livro da estação, 101 diz «venha ao cais».']
      }),
    lab(['Lumi changed the lights to 011. The station book is still open.', 'A Lumi trocou as luzes para 011. O livro da estação continua aberto.'],
      ['Which message arrives?', 'Que recado chega?'],
      ['Make 011 and read it as a station message.', 'Monte 011 e leia como mensagem da estação.'],
      state => state.pattern === '011' && state.asMessage,
      {
        choices: [messages.lantern, messages.dock, messages.clear],
        read: state => codebook[state.pattern] ?? 'none',
        results: () => ['011 says “bring a lantern” in the station book.', 'No livro da estação, 011 diz «traga uma lanterna».']
      }),
    talk(['Let’s add a new page to our book: “a visitor arrived”. It needs a pattern the book doesn’t use yet.',
      'Vamos pôr uma página nova no nosso livro: «chegou visita». Precisa de um padrão que o livro ainda não usa.'],
      ['Which of these has no message in the book yet?', 'Qual destes ainda não tem recado no livro?'],
      [choice('100', '100', '100'), choice('101', '101', '101'), choice('011', '011', '011')], '100',
      ['100. The 101 and the 011 already have messages. And both sides need the same book.',
        '100. O 101 e o 011 já têm recado. E os dois lados precisam do mesmo livro.'])
  ],
  challenge: {
    // 101 read in both books, with no light changed in between.
    reached(state, memory) {
      if (state.pattern !== '101') memory.readings = new Set();
      else (memory.readings ??= new Set()).add(state.asMessage ? 'message' : 'number');
      return memory.readings.size === 2;
    },
    ask: ['You read 101 in both books. What changed?', 'Você leu 101 nos dois livros. O que mudou?'],
    choices: [choice('reading', 'Only the reading', 'Só a leitura'), choice('lights', 'The lights', 'As luzes'),
      choice('both', 'The lights and the reading', 'As luzes e a leitura')],
    answer: 'reading',
    checks: ['101 was read as a number and as a message with no light changed, and the child chose “only the reading”.',
      '101 foi lido como número e como mensagem sem mudar luz nenhuma, e a criança escolheu «só a leitura».']
  },
  guide: ['The same 101 in two books, a message from the station book, then a free pattern for a new page.',
    'O mesmo 101 em dois livros, um recado do livro da estação e um padrão livre para uma página nova.'],
  bridge: [
    line('Nori', 'The book is agreed! Now parcels arrive from both sides of the dock.', 'Livro combinado! Agora chegam encomendas pelos dois lados do cais.'),
    line('Lumi', 'When two come together, let’s pack them in a crate.', 'Quando chegarem duas juntas, a gente põe numa caixa.')
  ]
};

const parcels = [
  choice('none', 'Nothing: no crate, no loose parcel', 'Nada: nenhuma caixa, nenhuma solta'),
  choice('loose', 'One loose parcel', 'Uma encomenda solta'),
  choice('crate', 'One crate, no loose parcel', 'Uma caixa e nenhuma solta')
];
const counted = (a, b) => state => state.a === a && state.b === b;

const adder = {
  speaker: 'Lumi',
  choices: parcels,
  answer: state => state.carry ? 'crate' : state.sum ? 'loose' : 'none',
  results: {
    none: ['No parcels: the crates and the loose ones stay at 0.', 'Sem encomendas: caixas e soltas ficam em 0.'],
    loose: ['One parcel alone stays loose.', 'Uma encomenda sozinha fica solta.'],
    crate: ['Two parcels went into one crate. None is loose.', 'Duas encomendas foram para uma caixa. Nenhuma ficou solta.']
  },
  hint: ['Two parcels always go into a crate. Only one alone stays loose.', 'Duas encomendas sempre vão para a caixa. Só uma sozinha fica solta.'],
  rounds: [
    lab(['I bring one parcel. Tico brings none today.', 'Eu trago uma encomenda. O Tico não traz nenhuma hoje.'],
      ['What do we count?', 'O que a gente conta?'],
      ['Give Lumi one parcel and Tico none.', 'Dê uma encomenda à Lumi e nenhuma ao Tico.'], counted(1, 0)),
    lab(['Now only Tico brings one.', 'Agora só o Tico traz uma.'],
      ['What do we count?', 'O que a gente conta?'],
      ['Give Tico one parcel and Lumi none.', 'Dê uma encomenda ao Tico e nenhuma à Lumi.'], counted(0, 1)),
    lab(['We both bring one parcel.', 'Nós dois trazemos uma encomenda.'],
      ['What do we count?', 'O que a gente conta?'],
      ['Give one parcel to each.', 'Dê uma encomenda para cada um.'], counted(1, 1)),
    lab(['A quiet day: nobody brought anything.', 'Dia calmo: ninguém trouxe nada.'],
      ['What do we count?', 'O que a gente conta?'],
      ['Take every parcel away.', 'Tire todas as encomendas.'], counted(0, 0)),
    talk(['At the station we write crates on the left and loose parcels on the right.',
      'Na estação a gente escreve as caixas à esquerda e as soltas à direita.'],
    ['One crate and no loose parcel: how do we write it?', 'Uma caixa e nenhuma solta: como se escreve?'],
    [choice('10', '10', '10'), choice('01', '01', '01'), choice('11', '11', '11')], '10',
    ['10 (one-zero): on the lights, that’s two, not ten. Engineers call the crate carry, and the loose one sum.',
      '10 (um-zero): nas luzes, é dois, não dez. Os engenheiros chamam a caixa de vai-um, e a solta de soma.'])
  ],
  challenge: {
    reached(state, memory) {
      (memory.cases ??= new Set()).add(`${state.a}${state.b}`);
      return memory.cases.size === 4;
    },
    ask: ['You tried all four cases. Why does 1 + 1 come out as 10?', 'Você fez os quatro casos. Por que 1 + 1 dá 10?'],
    choices: [choice('crate', 'Two loose parcels became one crate, and none is left loose', 'Duas soltas viraram uma caixa, e não sobrou solta'),
      choice('ten', 'Because 1 + 1 is ten', 'Porque 1 + 1 é dez'),
      choice('lost', 'A parcel got lost on the way', 'Uma encomenda se perdeu no caminho')],
    answer: 'crate',
    checks: ['All four cases were tried on the lab, and the child chose “two loose parcels became one crate”.',
      'Os quatro casos foram feitos no laboratório, e a criança escolheu «duas soltas viraram uma caixa».']
  },
  guide: ['The four cases with parcels first; the last moment writes 10 and only then names carry and sum.',
    'Os quatro casos com encomendas primeiro; o último momento escreve 10 e só então dá os nomes vai-um e soma.'],
  bridge: [
    line('Nori', 'Tico is heading out on deliveries again. Let’s send numbers and messages on the Glowbox.',
      'O Tico vai sair de novo para entregas. Vamos mandar números e recados pela Caixa-Luz.')
  ]
};

// The Glowbox's three switches make a three-bit signal (Akita's workbench): A is worth 4, B 2, C 1.
const step = (speaker, say, task, hint, ok) => ({ speaker, say, task, hint, ok });

const review = {
  name: 'review-2',
  controls: ['power', 'a', 'b', 'rules', 'lamp'],
  start: { power: true },
  intro: [line('Nori', 'Before the signals, let’s check the Glowbox still knows its rules.', 'Antes dos sinais, vamos ver se a Caixa-Luz ainda lembra as regras.')],
  steps: [
    step('Nori', ['Today the gate opens only if Lumi and I turn our keys together.', 'Hoje o portão só abre se a Lumi e eu virarmos as chaves juntas.'],
      ['Pick that rule and make the lamp shine.', 'Escolha essa regra e faça a lâmpada acender.'],
      ['Both keys, or nothing. Which rule says “both”?', 'As duas chaves, ou nada. Qual regra diz «as duas»?'],
      ({ power, rule, lamp }) => power && rule === 'both' && lamp),
    step('Lumi', ['A visitor came only to the A side. Tico’s bell has to ring.', 'Uma visita chegou só pelo lado do A. A campainha do Tico tem que tocar.'],
      ['Pick the rule where one is enough, and ring it with A only.', 'Escolha a regra em que um basta e toque só com o A.'],
      ['Turn B off. Which rule rings with just one?', 'Desligue o B. Qual regra toca com um só?'],
      ({ power, rule, a, b, lamp }) => power && rule === 'either' && a && !b && lamp),
    step('Lumi', ['A big cloud covered the sun, and it got dark by day. Will the night light notice?',
      'Uma nuvem grande cobriu o sol, e escureceu de dia. A luz noturna vai perceber?'],
      ['Pick the night rule and make the lamp shine.', 'Escolha a regra da noite e faça a lâmpada acender.'],
      ['Shine when there is no light: A must be off.', 'Brilhar quando não tem luz: o A precisa estar desligado.'],
      ({ power, rule, a, lamp }) => power && rule === 'dark' && !a && lamp)
  ]
};

const mission = {
  number: 2,
  after: 'adder',
  controls: ['power', 'a', 'b', 'c', 'signal'],
  intro: [line('Lumi', 'On the Glowbox, switch A is worth 4, B is worth 2 and C is worth 1.',
    'Na Caixa-Luz, a chave A vale 4, a B vale 2 e a C vale 1.')],
  steps: [
    step('Lumi', ['Tico is far away. First, the Glowbox needs power.', 'O Tico está longe. Primeiro, a Caixa-Luz precisa de energia.'],
      ['Turn the power on.', 'Ligue a energia.'],
      ['The power button comes first. Without power, no signal goes out.', 'O botão de energia vem primeiro. Sem energia, nenhum sinal sai.'],
      ({ power }) => power),
    step('Lumi', ['Tico asked how many parcels are waiting: five.', 'O Tico perguntou quantas encomendas esperam: cinco.'],
      ['Send 5 with the three switches.', 'Mande 5 com as três chaves.'],
      ['Five is 4 + 1: A and C.', 'Cinco é 4 + 1: A e C.'],
      ({ power, signal }) => power && signal === 5),
    step('Lumi', ['Out there, Tico will need 6 lanterns.', 'Lá longe, o Tico vai precisar de 6 lanternas.'],
      ['Send 6.', 'Mande 6.'],
      ['Six is 4 + 2. Which switch stays off?', 'Seis é 4 + 2. Qual chave fica desligada?'],
      ({ power, signal }) => power && signal === 6),
    step('Nori', ['Tico reads with the station book now.', 'Agora o Tico lê com o livro da estação.'],
      ['Send the message “the dock is clear”.', 'Mande o recado «o cais está livre».'],
      ['In the station book, “the dock is clear” is 111.', 'No livro da estação, «o cais está livre» é 111.'],
      ({ power, signal }) => power && signal === 7),
    step('Lumi', ['I have 2 parcels, and a visitor brings 1 more.', 'Eu tenho 2 encomendas, e uma visita traz mais 1.'],
      ['Send the total as a number.', 'Mande o total como número.'],
      ['2 + 1 = 3. Three is 2 + 1: B and C.', '2 + 1 = 3. Três é 2 + 1: B e C.'],
      ({ power, signal }) => power && signal === 3),
    step('Nori', ['Last one: Lumi and I each bring 1 parcel.', 'Última: a Lumi e eu trazemos 1 encomenda cada.'],
      ['Send the total the station way: crates, then loose parcels.', 'Mande o total do jeito da estação: caixas, depois soltas.'],
      ['One crate, no loose parcel: 10. On three switches, 010: that’s 2!', 'Uma caixa, nenhuma solta: 10. Em três chaves, 010: é o 2!'],
      ({ power, signal }) => power && signal === 2)
  ]
};

export const chapter2 = {
  number: 2,
  first: 'bits',
  opening: [
    line('Tico', 'With the dock lit, I can make deliveries far away. See you!', 'Com o cais aceso, já posso fazer entregas bem longe. Até mais!'),
    line('Lumi', 'Tico! Tico! …He can’t hear me anymore.', 'Tico! Tico! …Ele não me ouve mais.'),
    line('Lumi', 'I know: he can still see lights from far away!', 'Já sei: luz ele consegue ver de longe!')
  ],
  review,
  lessons: { bits, codes, adder },
  mission,
  closing: [
    line('Tico', 'I’m back! Every number and message reached me out there, just right!', 'Voltei! Chegou tudo certinho lá longe: números e recados!'),
    line('Nori', 'Now the Glowbox’s three switches send signals, not only light the lamp.', 'Agora as três chaves da Caixa-Luz mandam sinais, não só acendem a lâmpada.'),
    line('Lumi', 'Signals reach far. Maybe one day they’ll help draw Tico’s way back.', 'Os sinais chegam longe. Um dia, quem sabe, ajudam a desenhar o caminho de volta do Tico.')
  ]
};
