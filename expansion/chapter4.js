// Chapter 4, “Wake the computer”: the moments inside each scene, the checked challenges, the
// opening review on Nori's four lights, the bridge lesson “Orders in words” kept inside
// “Give Tico directions”, the story between the lessons and the workbench mission with the
// Glowbox's clock and CPU. Same shapes as chapter3.js; the lore rules are in docs/HISTORIA.md.

const choice = (id, en, pt) => ({ id, text: [en, pt] });
const line = (speaker, en, pt) => ({ speaker, text: [en, pt] });

// A lab moment may read the lab its own way (`read`) and say what it saw (`results`).
const lab = (say, ask, set, when, more = {}) => ({ say, ask, set, when, ...more });
const talk = (say, ask, choices, answer, explain) => ({ say, ask, choices, answer, explain });
const number = n => choice(String(n), String(n), String(n));
const yesNo = [choice('yes', 'Yes', 'Sim'), choice('no', 'Not yet', 'Ainda não')];
// A number as the page writes it: below zero with the minus sign (−), as on a thermometer.
const signed = n => n < 0 ? '−' + -n : String(n);
const plank = n => choice(String(n), signed(n), signed(n));

// Akita's order names (machine.js and i18n.js), in both languages.
const orderName = { SET: ['LOAD', 'CARREGAR'], ADD: ['ADD', 'SOMAR'], OUT: ['OUT', 'SAÍDA'], HALT: ['STOP', 'PARE'] };
const say = ([op, value]) => orderName[op].map(name => value === null || value === undefined ? name : `${name} ${value}`);

// Akita's clock (story-labs.js) reports { ticks, value, hold }; the counter goes 0 to 7.
const clock = {
  speaker: 'Lumi',
  choices: [number(2), number(3), number(1)],
  answer: state => String(state.value),
  results: {},
  hint: ['Each tick moves the counter one step. With Hold on, the tick comes, but the number stays.',
    'Cada pulso faz o contador andar um. Com Segurar ligado, o pulso vem, mas o número fica.'],
  rounds: [
    lab(['I ring the bell twice for the crew.', 'Toco o sino duas vezes para a equipe.'],
      ['What does the counter show?', 'Quanto marca o contador?'],
      ['Reset, then press “Tap the bell” twice.', 'Reinicie e aperte «Dar um pulso» duas vezes.'],
      state => state.ticks === 2 && !state.hold,
      { results: state => [`The counter shows ${state.value}.`, `O contador marca ${state.value}.`] }),
    lab(['Three rings. On the second one, Nori asks the counter to hold.', 'Três toques. No segundo, a Nori pede para o contador segurar.'],
      ['After the three rings, what does the counter show?', 'Depois dos três toques, quanto marca o contador?'],
      ['Reset. Tap the bell, turn “Hold counter” on, tap the bell, turn Hold off, tap it once more.', 'Reinicie. Dê um pulso, ligue «Segurar contador», dê outro pulso, desligue Segurar e dê mais um.'],
      state => state.ticks === 3 && state.value === 2 && !state.hold,
      { results: state => [`The counter shows ${state.value}: the held ring didn’t move it.`, `O contador marca ${state.value}: o toque segurado não fez ele andar.`] }),
    // Lumi's own joke from Akita's quote (lessons.js): “I’ll try not to get ahead of the beat.”
    lab(['I try not to get ahead of the beat, but… oops! I turned Hold on and rang three times.',
      'Eu tento não me adiantar, mas… ops! Liguei Segurar e toquei o sino três vezes.'],
      ['And now, what does the counter show?', 'E agora, quanto marca o contador?'],
      ['Reset, turn “Hold counter” on, then press “Tap the bell” three times.', 'Reinicie, ligue «Segurar contador» e aperte «Dar um pulso» três vezes.'],
      state => state.ticks === 3 && state.hold,
      {
        choices: [number(3), number(0), number(1)],
        results: state => [`The bell rang ${state.ticks} times, and the counter stayed at ${state.value}.`,
          `O sino tocou ${state.ticks} vezes, e o contador ficou em ${state.value}.`]
      }),
    talk(['Every part of the station waits for the bell before it moves.', 'Cada peça da estação espera o sino antes de se mexer.'],
      ['What does the bell tell the parts?', 'O que o sino diz às peças?'],
      [choice('when', 'When to take the next step', 'Quando dar o próximo passo'), choice('number', 'Which number to keep', 'Qual número guardar'),
        choice('way', 'Which way to go', 'Para que lado ir')], 'when',
      ['When. Each ring is a pulse, and the part that keeps the beat is called the clock.',
        'Quando. Cada toque é um pulso, e a peça que dá o ritmo se chama relógio.'])
  ],
  challenge: {
    // Two rings, Hold on, one more ring.
    setup(memory) { memory.step = 0; },
    reached(state, memory) {
      if (state.ticks === 0) memory.step = 0;
      else if (state.ticks === 2 && state.value === 2 && !state.hold) memory.step = 1;
      else if (memory.step === 1 && state.ticks === 2 && state.hold) memory.step = 2;
      else if (memory.step === 2 && state.ticks === 3 && state.hold) memory.step = 3;
      return memory.step === 3;
    },
    ask: ['The last ring came with Hold on. What does the counter show?', 'O último toque veio com Segurar ligado. Quanto marca o contador?'],
    choices: [number(2), number(3), number(0)],
    answer: '2',
    checks: ['Two rings, Hold on, one more ring, and the child chose 2.',
      'Dois toques, Segurar ligado, mais um toque, e a criança escolheu 2.']
  },
  guide: ['Three lab moments ring the bell with and without Hold and ask what the counter shows (the third one: Hold on the whole time, so it stays at 0); the last one names the clock and ties each ring to the “Tap the bell” button’s pulse.',
    'Três momentos no laboratório dão pulsos com e sem Segurar e perguntam quanto marca o contador (no terceiro, Segurar fica ligado o tempo todo e ele fica em 0); o último dá o nome relógio e liga cada toque do sino ao pulso do botão «Dar um pulso».'],
  bridge: [
    line('Lumi', 'Now the station keeps a beat. But what should it do on each beat?', 'Agora a estação tem ritmo. Mas o que ela faz em cada toque?'),
    line('Tico', 'I know how to follow orders! Give me a route.', 'Eu sei seguir ordens! Me dê um caminho.')
  ]
};

// Akita's route lab (story-labs.js) reports { plan, next, x, y, heading }. Tico starts at
// column 4, row 4, his nose to the right; the marker is at column 6, row 5.
const facing = ['right', 'down', 'left', 'up'];
const nose = {
  right: choice('right', 'To the right', 'Para a direita'), down: choice('down', 'Down', 'Para baixo'),
  left: choice('left', 'To the left', 'Para a esquerda'), up: choice('up', 'Up', 'Para cima')
};
const noseSays = { right: ['to the right', 'para a direita'], down: ['down', 'para baixo'], left: ['to the left', 'para a esquerda'], up: ['up', 'para cima'] };
const walked = state => state.plan.length > 0 && state.next === state.plan.length;
const forwards = state => state.plan.filter(id => id === 'forward').length;
const noseNow = state => {
  const [en, pt] = noseSays[facing[state.heading]];
  return [`My nose points ${en}.`, `Meu nariz aponta ${pt}.`];
};

// The plan's lesson 14b, kept inside “Give Tico directions” like the fourth light in “Bits”.
// A small machine of the copy reads orders written in words and runs them one at a time.
const loadAddOut = [['SET', 2], ['ADD', 1], ['OUT', null]];
const ordersInWords = {
  name: 'orders-in-words',
  board: 'orders',
  title: ['Orders in words', 'Ordens em palavras'],
  speaker: 'Nori',
  choices: [number(2), number(3), number(1)],
  answer: state => String(state.acc),
  hint: ['LOAD puts a number in. ADD adds to it. OUT shows it in the window.',
    'CARREGAR põe um número. SOMAR junta a ele. SAÍDA mostra na janela.'],
  rounds: [
    lab(['I write orders for the machine, one per line.', 'Escrevo ordens para a máquina, uma por linha.'],
      ['After the first line, LOAD 2, what number does the machine keep?', 'Depois da primeira linha, CARREGAR 2, que número a máquina guarda?'],
      ['Carry out only the first order.', 'Cumpra só a primeira ordem.'],
      state => state.line === 1,
      {
        program: loadAddOut, choices: [number(2), number(0), number(1)],
        results: state => [`It keeps ${state.acc}. The place where it keeps the sum is the accumulator.`,
          `Ela guarda ${state.acc}. O lugar onde ela guarda a conta é o acumulador.`]
      }),
    lab(['That little spot where the machine keeps the number is the accumulator. Next comes ADD 1.',
      'Aquele cantinho onde a máquina guarda o número é o acumulador. Agora vem SOMAR 1.'],
      ['After the first two lines, what is in the accumulator?', 'Depois das duas primeiras linhas, quanto tem no acumulador?'],
      ['Carry out the first two orders.', 'Cumpra as duas primeiras ordens.'],
      state => state.line === 2,
      { program: loadAddOut, results: state => [`The accumulator holds ${state.acc}.`, `O acumulador guarda ${state.acc}.`] }),
    lab(['The last line is OUT.', 'A última linha é SAÍDA.'],
      ['After the three lines, what shows in the window?', 'Depois das três linhas, o que aparece na janela?'],
      ['Carry out all three orders.', 'Cumpra as três ordens.'],
      state => state.line === 3,
      {
        program: loadAddOut, choices: [number(3), number(0), number(1)], read: state => String(state.out),
        results: state => [`The window shows ${state.out}, the number in the accumulator.`, `A janela mostra ${state.out}, o número do acumulador.`]
      }),
    lab(['Tico asks for another sum: LOAD 1, ADD 2, ADD 2.', 'O Tico pede outra conta: CARREGAR 1, SOMAR 2, SOMAR 2.'],
      ['At the end, what will the accumulator hold?', 'No fim, quanto vai ter no acumulador?'],
      ['Carry out all three orders.', 'Cumpra as três ordens.'],
      state => state.line === 3,
      {
        program: [['SET', 1], ['ADD', 2], ['ADD', 2]], choices: [number(5), number(3), number(4)],
        results: state => [`The accumulator holds ${state.acc}: 1 + 2 + 2.`, `O acumulador guarda ${state.acc}: 1 + 2 + 2.`]
      }),
    talk(['The orders sat in a column, one per line, and the machine ran them all.', 'As ordens ficaram numa coluna, uma por linha, e a máquina rodou todas.'],
      ['In what order did the machine carry out the lines?', 'Em que ordem a máquina cumpriu as linhas?'],
      [choice('top', 'From top to bottom, one at a time', 'De cima para baixo, uma por vez'), choice('bottom', 'From bottom to top', 'De baixo para cima'),
        choice('together', 'All together', 'Todas juntas')], 'top',
      ['Top to bottom. A list of orders like this is called a program. Next, I’ll write them with lights.',
        'De cima para baixo. Uma lista de ordens assim se chama programa. Agora vou escrevê-las com luzes.'])
  ],
  challenge: {
    // The child predicts the accumulator before running a three-line program.
    program: [['SET', 2], ['ADD', 2], ['ADD', 3]],
    reached: state => state.program === 'challenge' && state.line === 0,
    lead: ['Before running it, think it through:', 'Antes de rodar, pense:'],
    ask: ['What will the accumulator hold at the end?', 'Quanto vai ter no acumulador no fim?'],
    choices: [number(4), number(7), number(5)],
    answer: '7',
    checks: ['Before running LOAD 2, ADD 2, ADD 3, the child chose 7 for the accumulator.',
      'Antes de rodar CARREGAR 2, SOMAR 2, SOMAR 3, a criança escolheu 7 para o acumulador.']
  },
  guide: ['Five moments without bits: the child predicts the accumulator and the window after LOAD, ADD and OUT; the last one asks in what order the lines ran and then names the program. A good place to stop for today and carry on tomorrow.',
    'Cinco momentos sem bits: a criança prevê o acumulador e a janela depois de CARREGAR, SOMAR e SAÍDA; o último pergunta em que ordem as linhas rodaram e depois dá o nome programa. Bom lugar para parar hoje e continuar amanhã.'],
  bridge: [
    line('Nori', 'Tico reads words. But inside, the station’s machine understands only lights on and off.', 'O Tico lê palavras. Mas, por dentro, a máquina da estação só entende luzes acesas e apagadas.'),
    line('Lumi', 'Then let’s write the orders in bits!', 'Então vamos escrever as ordens em bits!')
  ]
};

const route = {
  speaker: 'Tico',
  needsTest: true,
  choices: [nose.down, nose.up, nose.right],
  answer: state => facing[state.heading],
  hint: ['A turn changes where my nose points. I stay on the same square.',
    'A curva muda para onde o meu nariz aponta. Eu fico no mesmo quadrado.'],
  rounds: [
    lab(['I start with my nose to the right. The only order is “Right turn”.', 'Começo com o nariz para a direita. A única ordem é «Virar à direita».'],
      ['Where does my nose point after the turn?', 'Para onde meu nariz aponta depois da curva?'],
      ['Clear the route, plan only one right turn and walk it.', 'Limpe o caminho, planeje só uma curva à direita e caminhe.'],
      state => walked(state) && state.plan.join() === 'right',
      { results: noseNow }),
    lab(['From the start, I turn left twice.', 'Da saída, viro à esquerda duas vezes.'],
      ['Where does my nose point now?', 'Para onde meu nariz aponta agora?'],
      ['Clear the route, plan two left turns and walk them.', 'Limpe o caminho, planeje duas curvas à esquerda e caminhe.'],
      state => walked(state) && state.plan.join() === 'left,left',
      { choices: [nose.left, nose.up, nose.right], results: noseNow }),
    lab(['The marker is in column 6. I start in column 4.', 'A marca está na coluna 6. Eu começo na coluna 4.'],
      ['How many forward moves to reach column 6?', 'Quantos avanços até a coluna 6?'],
      ['Clear the route, plan only forward moves to column 6, and walk them.', 'Limpe o caminho, planeje só avanços até a coluna 6 e caminhe.'],
      state => walked(state) && state.x === 6 && state.plan.every(id => id === 'forward'),
      {
        choices: [number(2), number(6), number(4)], read: state => String(forwards(state)),
        results: state => [`${forwards(state)} forward moves took me to column ${state.x}.`, `${forwards(state)} avanços me levaram à coluna ${state.x}.`]
      }),
    talk(['My route has three buttons: forward, a turn, forward.', 'Meu caminho tem três botões: avançar, virar, avançar.'],
      ['Do I carry out all the buttons at once?', 'Eu cumpro os botões todos de uma vez?'],
      [choice('order', 'No: one at a time, in order', 'Não: um de cada vez, na ordem'), choice('together', 'Yes: all together', 'Sim: todos juntos'),
        choice('last', 'Only the last one', 'Só o último')], 'order',
      ['One at a time, in order. Each step is called an instruction.', 'Um de cada vez, na ordem. Cada passo se chama instrução.'])
  ],
  challenge: {
    // Three forward moves and one turn, ending on the marker.
    reached: state => walked(state) && state.x === 6 && state.y === 5 && state.plan.length === 4 && forwards(state) === 3,
    checks: ['Tico reached the marker with a route of three forward moves and one turn.',
      'O Tico chegou à marca com um caminho de três avanços e uma curva.']
  },
  guide: ['Three lab moments: where the nose points after one right turn and after two left turns, and how many forward moves to the marker’s column; the last one names the instruction.',
    'Três momentos no laboratório: para onde o nariz aponta depois de uma curva à direita e de duas à esquerda, e quantos avanços até a coluna da marca; o último dá o nome instrução.'],
  bridge: [
    line('Tico', 'Delivered! I followed every order, one at a time.', 'Entregue! Eu segui cada ordem, uma de cada vez.'),
    line('Nori', 'Then let’s write orders for the machine too, still in words.', 'Então vamos escrever ordens para a máquina também, ainda em palavras.')
  ],
  extra: ordersInWords
};

// Akita's codebook lab (story-labs.js) reports { bits, acc, out, last }, with `last` the order
// the machine just carried out and its number. The code table hangs on the station wall.
const codes = ['SET', 'ADD', 'OUT', 'HALT'];
const wordOf = bits => {
  const op = codes[parseInt(bits.slice(0, 2), 2)];
  return [op, codes.indexOf(op) < 2 ? parseInt(bits.slice(2), 2) : null];
};
// The order on the lights is the one the machine just carried out.
const sent = state => Boolean(state.last) && wordOf(state.bits).join() === state.last.join();
const carriedOut = state => {
  const [en, pt] = say(state.last);
  return [`The machine carried out ${en}. Accumulator: ${state.acc}.`, `A máquina cumpriu ${pt}. Acumulador: ${state.acc}.`];
};

const instructions = {
  speaker: 'Nori',
  needsTest: true,
  answer: state => state.bits,
  hint: ['The first two bits say what to do, the last two say which number. The table is on the wall.',
    'Os dois primeiros bits dizem o que fazer, os dois últimos, qual número. A tabela está na parede.'],
  rounds: [
    lab(['I read in the order book: LOAD 2.', 'Leio no caderno de ordens: CARREGAR 2.'],
      ['Which input lights make LOAD 2?', 'Quais luzes você acende na entrada para CARREGAR 2?'],
      ['Set the four bits for LOAD 2 and send them.', 'Monte os quatro bits de CARREGAR 2 e envie.'],
      sent,
      { choices: [choice('0010', '00 10', '00 10'), choice('1000', '10 00', '10 00'), choice('0100', '01 00', '01 00')], results: carriedOut }),
    lab(['The next line of the book says ADD 1.', 'A próxima linha do caderno diz SOMAR 1.'],
      ['Which lights make ADD 1?', 'Quais luzes fazem SOMAR 1?'],
      ['Set the bits for ADD 1 and send them.', 'Monte os bits de SOMAR 1 e envie.'],
      sent,
      { choices: [choice('0101', '01 01', '01 01'), choice('0110', '01 10', '01 10'), choice('1001', '10 01', '10 01')], results: carriedOut }),
    lab(['The accumulator holds 3. I send 01 10.', 'O acumulador tem 3. Eu envio 01 10.'],
      ['What will the accumulator hold?', 'Quanto vai ficar no acumulador?'],
      ['With 3 in the accumulator, send 01 10.', 'Com 3 no acumulador, envie 01 10.'],
      state => sent(state) && state.bits === '0110',
      { choices: [number(5), number(4), number(6)], read: state => String(state.acc), results: carriedOut }),
    lab(['I want the number in the window.', 'Quero o número na janela.'],
      ['Which first two bits send it to the output?', 'Quais dois primeiros bits mandam o número para a saída?'],
      ['Send the order that shows the number in the output.', 'Envie a ordem que mostra o número na saída.'],
      sent,
      {
        choices: [choice('10', '10', '10'), choice('11', '11', '11'), choice('01', '01', '01')], read: state => state.bits.slice(0, 2),
        results: state => {
          const [en, pt] = say(state.last);
          return [`The machine carried out ${en}. Output: ${state.out}.`, `A máquina cumpriu ${pt}. Saída: ${state.out}.`];
        }
      }),
    talk(['I sent 01 10, and the accumulator went from 3 to 5.', 'Eu enviei 01 10, e o acumulador foi de 3 para 5.'],
      ['In 01 10, which part says which number?', 'Em 01 10, qual parte diz com qual número?'],
      [choice('last', 'The last two: 10', 'Os dois últimos: 10'), choice('first', 'The first two: 01', 'Os dois primeiros: 01'),
        choice('all', 'All four together', 'Os quatro juntos')], 'last',
      ['The 10, which is 2. It is called the operand, and with the order it makes a machine instruction.',
        'O 10, que é o 2. Ele se chama operando, e com a ordem forma uma instrução de máquina.'])
  ],
  challenge: {
    // LOAD 2, then ADD 1 on top of it.
    setup(memory) { memory.step = 0; },
    reached(state, memory) {
      if (state.last?.join() === 'SET,2' && state.acc === 2) memory.step = 1;
      else if (memory.step === 1 && state.last?.join() === 'ADD,1' && state.acc === 3) memory.step = 2;
      return memory.step === 2;
    },
    checks: ['The machine carried out LOAD 2 and then ADD 1, and the accumulator went to 3.',
      'A máquina cumpriu CARREGAR 2 e depois SOMAR 1, e o acumulador foi a 3.']
  },
  guide: ['Four lab moments build words from the code table on the wall; the last one names the operand.',
    'Quatro momentos no laboratório montam palavras com a tabela da parede; o último dá o nome operando.'],
  bridge: [
    line('Tico', 'The machine got the order. But what happens inside it?', 'A máquina recebeu a ordem. Mas o que acontece lá dentro?'),
    line('Nori', 'Let’s watch slowly, one little step at a time.', 'Vamos olhar devagar, um passinho de cada vez.')
  ]
};

// Akita's CPU labs (labs.js) report { mode, second, pc, acc, out, phase, halted, last }, with
// `phase` the one that comes next and `last` the address of the last instruction carried out.
// “A CPU”: LOAD 2, ADD 3, STORE [0], OUT, STOP.
const phases = [choice('fetch', 'Fetch', 'Busca'), choice('decode', 'Decode', 'Decodificação'), choice('execute', 'Execute', 'Execução')];
const changed = state => state.acc !== 0 ? 'yes' : 'no';

const cpu = {
  speaker: 'Tico',
  needsTest: true,
  choices: yesNo,
  answer: changed,
  hint: ['Bringing the order in and working it out don’t change the number. Only doing it does.',
    'Trazer a ordem e entender a ordem não mudam o número. Só cumprir muda.'],
  rounds: [
    lab(['I went to the list: “I’ve got the order!”', 'Fui à lista: «Já peguei a ordem!»'],
      ['Has the accumulator changed yet?', 'O acumulador já mudou?'],
      ['Reset and take one phase step.', 'Reinicie e dê um passo de fase.'],
      state => state.pc === 1 && state.phase === 'Decode' && state.last === null,
      { results: state => [`It still holds ${state.acc}. Bringing the order in is called fetch.`, `Ainda vale ${state.acc}. Trazer a ordem se chama busca.`] }),
    lab(['“I’ve worked out the order: load 2!”', '«Já entendi a ordem: carregar 2!»'],
      ['And now, has the accumulator changed?', 'E agora, o acumulador já mudou?'],
      ['Take one more phase step.', 'Dê mais um passo de fase.'],
      state => state.pc === 1 && state.phase === 'Execute' && state.last === null,
      { results: state => [`It still holds ${state.acc}. Working out the order is called decode.`, `Ainda vale ${state.acc}. Entender a ordem se chama decodificação.`] }),
    lab(['Now I carry out the order.', 'Agora eu cumpro a ordem.'],
      ['What does the accumulator show now?', 'O que o acumulador mostra agora?'],
      ['Take one more phase step.', 'Dê mais um passo de fase.'],
      state => state.last === 0 && state.phase === 'Fetch',
      {
        choices: [number(2), number(0), number(5)], read: state => String(state.acc),
        results: state => [`It shows ${state.acc}. Carrying out the order is called execute.`, `Mostra ${state.acc}. Cumprir a ordem se chama execução.`]
      }),
    lab(['Next comes ADD 3, all three phases in one go.', 'Agora vem SOMAR 3, as três fases de uma vez.'],
      ['What will the accumulator show?', 'Quanto o acumulador vai mostrar?'],
      ['Take one instruction step.', 'Dê um passo de instrução.'],
      state => state.last === 1,
      {
        choices: [number(5), number(3), number(6)], read: state => String(state.acc),
        results: state => [`It shows ${state.acc}. The CPU fetches, decodes and executes every order.`, `Mostra ${state.acc}. A CPU busca, decodifica e executa toda ordem.`]
      })
  ],
  challenge: {
    // The first instruction, one phase at a time, then the phase where the accumulator changed.
    setup(memory) { memory.step = 0; },
    reached(state, memory) {
      const at = [state.pc, state.phase, state.last].join();
      if (at === '0,Fetch,') memory.step = 0;
      else if (at === '1,Decode,' && memory.step === 0) memory.step = 1;
      else if (at === '1,Execute,' && memory.step === 1) memory.step = 2;
      else if (at === '1,Fetch,0' && memory.step === 2) memory.step = 3;
      else if (memory.step < 3) memory.step = -1;
      return memory.step === 3;
    },
    ask: ['In which phase did the accumulator change?', 'Em qual fase o acumulador mudou?'],
    choices: phases,
    answer: 'execute',
    checks: ['The first instruction went fetch, decode, execute one phase at a time, and the child chose execute.',
      'A primeira instrução passou por busca, decodificação e execução, uma fase por vez, e a criança escolheu execução.']
  },
  guide: ['Four lab moments step phases: after fetch and decode the number hasn’t changed; at execute it has. Each phase is named after the child sees it.',
    'Quatro momentos no laboratório avançam fases: depois da busca e da decodificação o número não mudou; na execução, mudou. Cada fase ganha nome depois que a criança vê.'],
  bridge: [
    line('Lumi', 'The station wants to count down to zero.', 'A estação quer contar de trás para a frente, até zero.'),
    line('Tico', 'Without writing the same line again and again?', 'Sem escrever a mesma linha muitas vezes?')
  ]
};

// Leandro's step on numbers below zero (docs/DECISOES.md). It opens inside “Skip or go back”,
// at the moment the countdown shows ADD −1: for a child who doesn't yet know what a number with
// a dash in front is, for one who knows and walks it anyway, or as help after a missed count. Tico walks along numbered planks from −5 to
// 5, with zero marked: the number line as a path, zero as the landmark, the name only at the
// end. Akita's machine keeps no numbers below zero (its accumulator goes from 0 to 255), so the
// walk is Tico's, not the machine's. The board reports { program, start, position, back, forward }.
const behindZero = {
  name: 'behind-zero',
  board: 'path',
  title: ['Behind zero', 'Atrás do zero'],
  speaker: 'Tico',
  planks: [-5, 5],
  answer: state => String(state.position),
  hint: ['Count the steps to zero first, then the steps behind it.', 'Conte primeiro os passos até o zero, depois os passos atrás dele.'],
  rounds: [
    lab(['Each plank on the dock has a number, and zero is marked. I’m on 2.',
      'Cada tábua do cais tem um número, e o zero está marcado. Eu estou no 2.'],
      ['I take 3 steps back. Where do I stop?', 'Dou 3 passos para trás. Onde eu paro?'],
      ['Start on 2 and take 3 steps back.', 'Comece no 2 e dê 3 passos para trás.'],
      state => state.back === 3 && state.forward === 0,
      {
        start: 2, choices: [plank(-1), plank(1), plank(0)],
        results: state => [`I passed zero and stopped one plank after it, on ${signed(state.position)}.`,
          `Passei pelo zero e parei uma tábua depois dele, no ${signed(state.position)}.`]
      }),
    lab(['Now I’m on −1.', 'Agora estou no −1.'],
      ['Two more steps back. Where do I stop?', 'Mais 2 passos para trás. Onde eu paro?'],
      ['Start on −1 and take 2 steps back.', 'Comece no −1 e dê 2 passos para trás.'],
      state => state.back === 2 && state.forward === 0,
      {
        start: -1, choices: [plank(-3), plank(3), plank(1)],
        results: state => [`I stopped on ${signed(state.position)}, three planks behind zero.`,
          `Parei no ${signed(state.position)}, três tábuas atrás do zero.`]
      }),
    lab(['I’m on −4 and want to reach −2.', 'Estou no −4 e quero chegar ao −2.'],
      ['Do I walk forward or back?', 'Eu ando para a frente ou para trás?'],
      ['Start on −4 and walk to −2.', 'Comece no −4 e ande até o −2.'],
      state => state.position === -2 && state.back + state.forward > 0,
      {
        start: -4, choices: [choice('forward', 'Forward', 'Para a frente'), choice('back', 'Back', 'Para trás')],
        read: state => state.forward > state.back ? 'forward' : 'back',
        results: () => ['Forward. −2 comes after −4, so −4 is smaller.', 'Para a frente. O −2 vem depois do −4, então −4 é menor.']
      }),
    talk(['Look at two planks behind zero: −5 and −1.', 'Olhe duas tábuas atrás do zero: a −5 e a −1.'],
      ['Which is smaller, −5 or −1?', 'Qual é menor, −5 ou −1?'],
      [plank(-1), plank(-5)], '-5',
      ['−5. The further back on the planks, the smaller the number.', 'O −5. Quanto mais para trás nas tábuas, menor o número.']),
    talk(['The freezer thermometer shows numbers like these too, like −18.', 'O termômetro do congelador também mostra números assim, como −18.'],
      ['In there, is it colder or warmer than zero degrees?', 'Lá dentro está mais frio ou mais quente que zero grau?'],
      [choice('colder', 'Colder', 'Mais frio'), choice('warmer', 'Warmer', 'Mais quente')], 'colder',
      ['Colder. Numbers less than zero are called negative numbers. The − shows which side of zero.',
        'Mais frio. Números menores que zero se chamam números negativos. O − mostra o lado do zero.'])
  ],
  guide: ['Opens at ADD −1 for a child who doesn’t yet know what a number with a dash in front is, for one who knows and walks it anyway, or after a missed count. Five moments on planks from −5 to 5: passing zero going back, and comparing numbers behind zero; the last one names negative numbers. Akita’s machine keeps no negatives (it goes from 0 to 255), so the walk is Tico’s. On the machine, adding −1 is the same as adding 255 in 8 bits: 5 becomes 4, but 0 would become 255. That is why the program tests for zero before going down. Real computers use this trick to stand for negatives (two’s complement).',
    'Abre no SOMAR −1 para a criança que ainda não sabe o que é um número com tracinho na frente, para a que sabe e anda mesmo assim, ou depois de errar a contagem. Cinco momentos em tábuas de −5 a 5: passar do zero para trás e comparar números atrás do zero; o último dá o nome negativo. A máquina do Akita não guarda negativos (vai de 0 a 255), por isso a trilha é do Tico. Na máquina, somar −1 dá o mesmo que somar 255 em 8 bits: de 5 vira 4, mas de 0 viraria 255. Por isso o programa testa o zero antes de descer. Computadores de verdade usam esse truque para representar negativos (complemento de dois).'],
  // Shown when the planks are done; the countdown goes on above.
  back: [
    line('Tico', 'So ADD −1 is one step back. And the count, which was at 3?', 'Então SOMAR −1 é um passo para trás. E a contagem, que estava no 3?'),
    line('Lumi', 'Let’s go back to the station’s count! It stops at zero.', 'Vamos voltar à contagem da estação! Ela para no zero.')
  ]
};

// “Skip or go back”: 0 LOAD n, 1 IF ZERO JUMP 5, 2 OUT, 3 ADD -1, 4 JUMP 1, 5 STOP.
// Akita's listing writes ADD -1; the copy reads it as it is, and asks the child about its sign.
const nextAddress = state => [`Next address: ${state.pc}.`, `Próximo endereço: ${state.pc}.`];

const branch = {
  speaker: 'Lumi',
  needsTest: true,
  answer: state => String(state.pc),
  hint: ['Watch the next address. A jump puts a new address there.', 'Olhe o próximo endereço. Um salto põe outro endereço lá.'],
  rounds: [
    lab(['The count starts at 3. The machine reads address 1: IF ZERO, JUMP 5.', 'A contagem começa em 3. A máquina lê o endereço 1: SE ZERO, SALTE 5.'],
      ['The count isn’t zero. What is the next address?', 'A contagem não é zero. Qual é o próximo endereço?'],
      ['Start at 3 and step until address 1 is done.', 'Comece em 3 e avance até cumprir o endereço 1.'],
      state => state.last === 1 && state.second === 3 && state.acc === 3,
      { choices: [number(2), number(5), number(1)], results: nextAddress }),
    lab(['At address 4 is JUMP 1.', 'No endereço 4 está SALTE 1.'],
      ['After it, what is the next address?', 'Depois dela, qual é o próximo endereço?'],
      ['Step until address 4 is done.', 'Avance até cumprir o endereço 4.'],
      state => state.last === 4,
      {
        choices: [number(1), number(5), number(0)],
        results: state => [`Next address: ${state.pc}. The machine went back.`, `Próximo endereço: ${state.pc}. A máquina voltou.`]
      }),
    lab(['Each time round, the machine carries out address 3: ADD −1.', 'A cada volta, a máquina cumpre o endereço 3: SOMAR −1.'],
      ['Starting at 3, what is the count after the first time round?', 'Começando em 3, quanto vale a contagem depois da primeira volta?'],
      ['Start at 3 and step until address 3 is done once.', 'Comece em 3 e avance até cumprir o endereço 3 uma vez.'],
      state => state.last === 3 && state.second === 3 && state.acc === 2,
      {
        choices: [number(2), number(4), number(3)], read: state => String(state.acc),
        results: state => [`The count is ${state.acc}. ADD −1 took 1 away.`, `A contagem vale ${state.acc}. SOMAR −1 tirou 1.`],
        // Before the guess, Lumi and Tico find ADD −1 strange, and the child says whether they
        // know what a number with a dash in front is and what adding it does. “Not yet” opens
        // Tico's planks (behindZero) first; “Yes” gets Tico's invitation to walk them anyway.
        fork: {
          lines: [
            line('Lumi', 'Look at address 3: ADD −1. Huh? Doesn’t adding make a number bigger?', 'Olhe o endereço 3: SOMAR −1. Ué! Somar não deixa o número maior?'),
            line('Tico', 'That −1 has a little dash in front. Is it the same as 1?', 'Esse −1 tem um tracinho na frente. Será que é igual ao 1?')
          ],
          ask: ['Do you already know what a number with a dash in front is, and what adding it does?',
            'Você já sabe o que é um número com tracinho na frente, e o que acontece quando soma ele?'],
          choices: [choice('know', 'Yes, I know', 'Sei, sim'), choice('new', 'Not yet', 'Ainda não sei')],
          invite: {
            on: 'know',
            lines: [line('Tico', 'Nice! Want to walk the dock planks with me anyway? It’s quick, and you can check.',
              'Legal! Quer andar comigo nas tábuas do cais mesmo assim? É rapidinho, e você confere.')],
            choices: [choice('planks', 'Let’s walk the planks', 'Vamos às tábuas'), choice('count', 'Straight to the count', 'Direto para a contagem')]
          },
          opens: ['new', 'planks'],
          wait: ['Then walk with Tico on the dock planks below. Then we come back to the count.',
            'Então ande com o Tico nas tábuas do cais, aqui embaixo. Depois voltamos à contagem.'],
          help: ['The planks below can help. Walk with Tico, then we try the count again.',
            'As tábuas aqui embaixo ajudam. Ande com o Tico e depois tentamos a contagem de novo.']
        }
      }),
    lab(['The count has reached 0. The machine reads address 1 again.', 'A contagem chegou a 0. A máquina lê o endereço 1 de novo.'],
      ['Now, what is the next address?', 'E agora, qual é o próximo endereço?'],
      ['Step until address 1 is done with the count at 0.', 'Avance até cumprir o endereço 1 com a contagem em 0.'],
      state => state.last === 1 && state.acc === 0,
      {
        choices: [number(5), number(2), number(1)],
        results: state => [`Next address: ${state.pc}. The machine skipped ahead to STOP.`, `Próximo endereço: ${state.pc}. A máquina pulou para a frente, até PARE.`]
      }),
    talk(['The machine went back to address 1 again and again, until the count hit zero.', 'A máquina voltou ao endereço 1 várias vezes, até a contagem chegar a zero.'],
      ['What made the machine go back to address 1?', 'O que fez a máquina voltar ao endereço 1?'],
      [choice('jump', 'The JUMP 1 at address 4', 'O SALTE 1, no endereço 4'), choice('bell', 'The bell rang', 'O sino tocou'),
        choice('zero', 'The count reached zero', 'A contagem chegou a zero')], 'jump',
      ['The JUMP 1. Going to another address, instead of the next line, is called a jump.',
        'O SALTE 1. Ir para outro endereço, em vez da linha seguinte, se chama salto.'])
  ],
  challenge: {
    // One jump back (from address 4) and one jump ahead (from address 1 to 5).
    reached(state, memory) {
      if (state.last === 4) memory.back = true;
      if (state.last === 1 && state.pc === 5) memory.ahead = true;
      return Boolean(memory.back && memory.ahead);
    },
    checks: ['The countdown jumped back from address 4 and ahead from address 1 to address 5.',
      'A contagem saltou para trás no endereço 4 e para a frente, do endereço 1 ao 5.']
  },
  guide: ['Four lab moments ask the next address before and after each jump, and what the count is after one time round; the last one names the jump. Before the count, the child says whether they know what −1 is and what adding it does. After the challenge, a good place to stop for today.',
    'Quatro momentos no laboratório perguntam o próximo endereço antes e depois de cada salto, e quanto vale a contagem depois de uma volta; o último dá o nome salto. Antes da contagem, a criança diz se sabe o que é −1 e o que acontece quando soma. Depois do desafio, bom lugar para parar hoje.'],
  bridge: [
    line('Tico', 'The count is done. How does the station show a number?', 'A contagem acabou. Como a estação mostra um número?'),
    line('Lumi', 'There’s a window full of little squares. Do they light up?', 'Tem uma janela cheia de quadradinhos. Será que eles acendem?')
  ],
  detour: behindZero
};

// “Draw with bits”: LOAD 2, ADD 3 or 4, OUT, STOP; the window shows OUT in eight squares.
// The choices are the three squares on the right, lit (●) or dark (○).
const squares = value => [...(value % 8).toString(2).padStart(3, '0')].map(bit => bit === '1' ? '●' : '○').join(' ');
const pattern = (id, value) => choice(id, squares(value), squares(value));
const rightThree = state => (state.out % 8).toString(2).padStart(3, '0');
const windowShows = state => [`The three squares on the right: ${squares(state.out)}.`, `Os três quadrados da direita: ${squares(state.out)}.`];

const pixels = {
  speaker: 'Tico',
  needsTest: true,
  choices: [pattern('101', 5), pattern('011', 3), pattern('110', 6)],
  answer: rightThree,
  hint: ['Each lit square is a 1. From the right, the squares are worth 1, 2 and 4.',
    'Cada quadrado aceso é um 1. Da direita, os quadrados valem 1, 2 e 4.'],
  rounds: [
    lab(['I’ll run 2 + 3 to the end.', 'Vou rodar 2 + 3 até o fim.'],
      ['Which squares on the right light up?', 'Quais quadrados da direita acendem?'],
      ['Use 2 + 3 and step past OUT.', 'Use 2 + 3 e avance até passar da SAÍDA.'],
      state => state.out === 5,
      { results: windowShows }),
    // 2 + 4 stays new for the challenge; this moment brings back Nori's fourth light (chapter 2).
    talk(['The window has eight little squares. Remember Nori’s fourth light?', 'A janela tem oito quadradinhos. Lembra da quarta luz da Nori?'],
      ['How much is the fourth little square worth, counting from the right?', 'Quanto vale o quarto quadradinho, contando da direita?'],
      [number(8), number(4), number(16)], '8',
      ['8, like Nori’s light. Each little square to the left is worth double.', '8, como a luz da Nori. Cada quadradinho para a esquerda vale o dobro.']),
    lab(['I run 2 + 3 and stop right after ADD.', 'Rodo 2 + 3 e paro logo depois de SOMAR.'],
      ['Does the window show the 5 yet?', 'A janela já mostra o 5?'],
      ['Reset with 2 + 3 and step until ADD is done.', 'Reinicie com 2 + 3 e avance até cumprir SOMAR.'],
      state => state.last === 1 && state.second === 3,
      {
        choices: yesNo, read: state => state.out === 5 ? 'yes' : 'no',
        results: state => [`The window still shows ${state.out}. It changes only at OUT.`, `A janela ainda mostra ${state.out}. Ela só muda na SAÍDA.`]
      }),
    talk(['Each little square of the window lights for a 1 and stays dark for a 0.', 'Cada quadradinho da janela acende para 1 e fica apagado para 0.'],
      ['To show 3, which squares on the right light up?', 'Para mostrar 3, quais quadrados da direita acendem?'],
      [pattern('011', 3), pattern('110', 6), pattern('001', 1)], '011',
      ['The two on the right: 2 + 1. Each little square is a pixel.', 'Os dois da direita: 2 + 1. Cada quadradinho é um pixel.']),
    talk(['Lumi wants to show 7.', 'A Lumi quer mostrar 7.'],
      ['Which pixels on the right light up?', 'Quais pixels da direita acendem?'],
      [pattern('111', 7), pattern('101', 5), pattern('110', 6)], '111',
      ['All three: 4 + 2 + 1 = 7.', 'Os três: 4 + 2 + 1 = 7.'])
  ],
  challenge: {
    // 2 + 3, then 2 + 4: stop right after ADD and pick the pattern OUT will show.
    setup(memory) { memory.step = 0; },
    reached: (state, memory) => state.last === 1 && state.second === [3, 4][memory.step],
    prompt: memory => [['Run 2 + {second} and stop right after ADD.', 'Rode 2 + {second} e pare logo depois de SOMAR.'],
      { second: [3, 4][memory.step] }],
    target: memory => [3, 4][memory.step] ?? null,
    lead: ['The window hasn’t changed yet.', 'A janela ainda não mudou.'],
    ask: ['Which pattern will OUT show on the right?', 'Que padrão a SAÍDA vai mostrar na direita?'],
    choices: [pattern('101', 5), pattern('110', 6), pattern('011', 3)],
    answer: memory => (2 + [3, 4][memory.step]).toString(2).slice(-3),
    again: memory => ++memory.step < 2,
    checks: ['For 2 + 3 and then 2 + 4, the child stopped after ADD and chose the pattern before OUT.',
      'Para 2 + 3 e depois 2 + 4, a criança parou depois de SOMAR e escolheu o padrão antes da SAÍDA.']
  },
  guide: ['Two lab moments run 2 + 3 and look at the window before and after OUT; one talk moment brings back Nori’s fourth light (the fourth square is worth 8); two more light 3 and 7 and name the pixel. 2 + 4 stays new for the challenge.',
    'Dois momentos no laboratório rodam 2 + 3 e olham a janela antes e depois da SAÍDA; um momento de conversa traz de volta a quarta luz da Nori (o quarto quadradinho vale 8); outros dois acendem 3 e 7 e dão o nome pixel. O 2 + 4 fica inédito para o desafio.'],
  bridge: [
    line('Nori', 'The Glowbox got a clock and a CPU. Let’s wake it up!', 'A Caixa-Luz ganhou um relógio e uma CPU. Vamos acordá-la!')
  ]
};

// The opening review on Nori's four lights (the fourth light of chapter 2): numbers up to 15,
// and the lockers' address and content from chapter 3.
const sumOf = state => [`${state.pattern} is ${state.number}.`, `${state.pattern} é ${state.number}.`];
const review = {
  name: 'review-4',
  board: 'lights',
  title: ['Opening review', 'Revisão de abertura'],
  speaker: 'Lumi',
  lights: [8, 4, 2, 1],
  hint: ['Start with the biggest light that fits, then add the rest.', 'Comece pela maior luz que cabe, depois some o resto.'],
  rounds: [
    lab(['I need to send 13 to Tico, far away.', 'Preciso mandar 13 para o Tico, lá longe.'],
      ['Which lights do you turn on for 13?', 'Quais luzes você acende para o 13?'],
      ['Turn on the lights that add up to 13.', 'Acenda as luzes que somam 13.'],
      state => state.number === 13,
      {
        choices: [choice('1101', 'The 8, the 4 and the 1', 'A do 8, a do 4 e a do 1'), choice('1011', 'The 8, the 2 and the 1', 'A do 8, a do 2 e a do 1'),
          choice('0111', 'The 4, the 2 and the 1', 'A do 4, a do 2 e a do 1')],
        read: state => state.pattern, results: sumOf
      }),
    lab(['Tico sees 0110.', 'O Tico vê 0110.'],
      ['What number does he read?', 'Que número ele lê?'],
      ['Make 0110 with the lights.', 'Monte 0110 com as luzes.'],
      state => state.pattern === '0110',
      { choices: [number(6), number(3), number(12)], read: state => String(state.number), results: sumOf }),
    talk(['Locker 3 holds the bit 1.', 'O armário 3 guarda o bit 1.'],
      ['What is that locker’s address?', 'Qual é o endereço desse armário?'],
      [number(3), number(1), number(0)], '3',
      ['3, the number on the door. The 1 inside is the content.', '3, o número da porta. O 1 lá dentro é o conteúdo.'])
  ]
};

// Mission 4 is Akita's workbench stage 4 (board.js): the CPU reads the number in RAM, adds 1
// and sends it to the window, READ [0], ADD 1, OUT, STOP. The copy adds a phase step.
const step = (speaker, say, task, hint, ok, predict = null) => ({ speaker, say, task, hint, ok, predict });
const predict = (ask, choices, read, results) => ({ ask, choices, read, results });
const phaseChoices = [choice('Decode', 'Decode', 'Decodificação'), choice('Execute', 'Execute', 'Execução'), choice('Fetch', 'Fetch', 'Busca')];
const phaseSays = { Fetch: ['fetch', 'busca'], Decode: ['decode', 'decodificação'], Execute: ['execute', 'execução'], Stopped: ['stopped', 'parou'] };
const nextPhase = view => [`Next phase: ${phaseSays[view.cpu.phase][0]}.`, `Próxima fase: ${phaseSays[view.cpu.phase][1]}.`];
const windowNow = view => [`The window shows ${view.output ?? 'nothing yet'}.`, `A janela mostra ${view.output ?? 'nada ainda'}.`];
const cpuAt = (view, pc, phase) => view.power && view.cpu?.input === 4 && view.cpu.pc === pc && view.cpu.phase === phase;

const mission = {
  number: 4,
  after: 'pixels',
  controls: ['power', 'a', 'b', 'c', 'signal', 'memory', 'cpu'],
  start: { installed: 4, tested: 4 },
  intro: [line('Nori', 'The Glowbox’s CPU reads the number in RAM locker 0, adds 1 and shows it in the window.',
    'A CPU da Caixa-Luz lê o número do armário 0 da RAM, soma 1 e mostra na janela.')],
  steps: [
    step('Lumi', ['Let’s start with 4 on the switches.', 'Vamos começar com 4 nas chaves.'],
      ['Power on, send 4, keep it in RAM and load it into the CPU.', 'Ligue, mande 4, guarde na RAM e pegue o número da RAM.'],
      ['Four is A alone. Capture it in RAM, then load it from RAM.', 'Quatro é só a A. Capture na RAM e depois pegue da RAM.'],
      view => cpuAt(view, 0, 'Fetch'),
      predict(['Before loading: what will the CPU’s first order be?', 'Antes de pegar: qual vai ser a primeira ordem da CPU?'],
        [choice('LOAD', 'Bring in the number from RAM', 'Trazer o número da RAM'), choice('ADD', 'Add 1', 'Somar 1'),
          choice('OUT', 'Show it in the window', 'Mostrar na janela')],
        view => view.cpu.next,
        () => ['The first order is READ [0]: bring in the number from RAM. The [0] is locker 0.',
          'A primeira ordem é LER [0]: trazer o número da RAM. O [0] é o armário 0.'])),
    step('Tico', ['One phase step: “I’ve got the order!”', 'Um passo de fase: «Já peguei a ordem!»'],
      ['Take one phase step.', 'Dê um passo de fase.'],
      ['Use the phase step, not the clock pulse.', 'Use o passo de fase, não o pulso do relógio.'],
      view => cpuAt(view, 1, 'Decode'),
      predict(['After fetch, which phase comes next?', 'Depois da busca, qual fase vem?'], phaseChoices, view => view.cpu.phase, nextPhase)),
    step('Lumi', ['Two more phase steps finish READ [0].', 'Mais dois passos de fase terminam o LER [0].'],
      ['Take two more phase steps.', 'Dê mais dois passos de fase.'],
      ['Decode, then execute. Watch the accumulator.', 'Decodificação e depois execução. Olhe o acumulador.'],
      view => cpuAt(view, 1, 'Fetch'),
      predict(['What will the accumulator show?', 'O que o acumulador vai mostrar?'], [number(4), number(0), number(5)],
        view => String(view.cpu.acc), view => [`The accumulator shows ${view.cpu.acc}.`, `O acumulador mostra ${view.cpu.acc}.`])),
    step('Nori', ['Now ADD 1, all at once, with one clock pulse.', 'Agora SOMAR 1, de uma vez, com um pulso do relógio.'],
      ['Tap the clock once.', 'Dê um pulso no relógio.'],
      ['In this Glowbox, one clock pulse does the whole order: all three phases.', 'Nesta Caixa-Luz, um pulso do relógio faz a ordem inteira: as três fases.'],
      view => cpuAt(view, 2, 'Fetch'),
      predict(['Does the window show 5 yet?', 'A janela já mostra o 5?'], yesNo, view => view.output === 5 ? 'yes' : 'no', windowNow)),
    step('Tico', ['Next order: OUT. Two phase steps: fetch and decode.', 'Próxima ordem: SAÍDA. Dois passos de fase: busca e decodificação.'],
      ['Take two phase steps.', 'Dê dois passos de fase.'],
      ['Stop before the third step: execute comes next.', 'Pare antes do terceiro passo: a execução vem depois.'],
      view => cpuAt(view, 3, 'Execute'),
      predict(['Has the window changed yet?', 'A janela já mudou?'], yesNo, view => view.output === 5 ? 'yes' : 'no', windowNow)),
    step('Lumi', ['The last phase step of OUT.', 'O último passo de fase da SAÍDA.'],
      ['Take one more phase step.', 'Dê mais um passo de fase.'],
      ['Execute is when OUT copies the number to the window.', 'Na execução, a SAÍDA copia o número para a janela.'],
      view => cpuAt(view, 3, 'Fetch'),
      predict(['What number will the window show?', 'Que número a janela vai mostrar?'], [number(5), number(4), number(1)],
        view => String(view.output), windowNow))
  ]
};

export const chapter4 = {
  number: 4,
  first: 'clock',
  opening: [
    line('Lumi', 'The station remembers numbers now. But it still does nothing on its own.', 'A estação já lembra números. Mas ainda não faz nada sozinha.'),
    line('Nori', 'To work on its own, it needs a beat and orders to follow.', 'Para trabalhar sozinha, ela precisa de um ritmo e de ordens para seguir.'),
    line('Tico', 'Then let’s wake the machine, one step at a time.', 'Então vamos acordar a máquina, um passo de cada vez.')
  ],
  review,
  lessons: { clock, route, instructions, cpu, branch, pixels },
  mission,
  closing: [
    line('Tico', 'The Glowbox thought on its own: it took the 4 and showed 5!', 'A Caixa-Luz pensou sozinha: pegou o 4 e mostrou 5!'),
    line('Nori', 'Next, I want that number to tell Tico how far to walk.', 'Agora quero que esse número diga ao Tico quanto andar.')
  ]
};
