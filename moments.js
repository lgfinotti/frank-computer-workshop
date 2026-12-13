// The practice inside each lesson of the copy, written like lessons.js: every text is a pair,
// [English, Portuguese], with at most about 20 words, and only Lumi, Tico and Nori speak.
// One block per chapter (lights, signals, memory, machine, trail): the moments inside each
// scene, the checked challenges, the opening review, the workbench mission and the story
// between the lessons. The lore rules are in docs/HISTORIA.md; rounds.js plays these shapes.
import { compileTurtle } from './machine.js';

// The small shapes the chapters are written in.
const choice = (id, en, pt) => ({ id, text: [en, pt] });
const line = (speaker, en, pt) => ({ speaker, text: [en, pt] });
// Lab moments: the character sets a scene, the child guesses, then sets the case in the lab.
// `when` says the case is on the lab; `answer` reads what the lab shows.
// A lab moment may also read the lab its own way (`read`) and say what it saw (`results`).
const lab = (say, ask, set, when, more = {}) => ({ say, ask, set, when, ...more });
// Talk moments: a question about the scene, answered with an explanation.
const talk = (say, ask, choices, answer, explain) => ({ say, ask, choices, answer, explain });
const number = n => choice(String(n), String(n), String(n));
// A number on Tico's planks, with the minus sign a child writes.
export const signed = n => n < 0 ? '−' + -n : String(n);
// A workbench mission step; a step with `predict` first takes a guess (chapters 4 and 5).
const step = (speaker, say, task, hint, ok, predict = null) => ({ speaker, say, task, hint, ok, predict });
const predict = (ask, choices, read, results) => ({ ask, choices, read, results });
// Shared by chapters 4 and 5: the window of the CPU, and Tico's nose on his grid.
const windowNow = view => [`The window shows ${view.output ?? 'nothing yet'}.`, `A janela mostra ${view.output ?? 'nada ainda'}.`];
const facing = ['right', 'down', 'left', 'up'];
const nose = {
  right: choice('right', 'To the right', 'Para a direita'), down: choice('down', 'Down', 'Para baixo'),
  left: choice('left', 'To the left', 'Para a esquerda'), up: choice('up', 'Up', 'Para cima')
};


// Chapter 1, “Light the station”: the moments inside each scene, the checked challenges,
// and the story between the lessons. Every text is a pair, [English, Portuguese], with
// at most about 20 words. The lore rules are in docs/HISTORIA.md.
const tested = (a, b) => state => state.outcome !== null && state.a === a && (b === undefined || state.b === b);
const testedAll = (...keys) => state => keys.every(key => state.tested.includes(key));

const power = {
  speaker: 'Lumi',
  choices: [choice('lit', 'It lights up', 'Acende'), choice('dark', 'It stays dark', 'Fica apagada')],
  answer: state => state.lit ? 'lit' : 'dark',
  results: { lit: ['The bulb lit up.', 'A lâmpada acendeu.'], dark: ['The bulb stayed dark.', 'A lâmpada ficou apagada.'] },
  hint: ['Follow the path with your finger. Is there a gap anywhere?', 'Siga o caminho com o dedo. Tem alguma abertura?'],
  rounds: [
    lab(['Nori hooked up the battery, but the switch is still open.', 'Nori ligou a bateria, mas o interruptor ainda está aberto.'],
      ['Does the bulb light up?', 'A lâmpada acende?'],
      ['Leave the battery connected and the switch open.', 'Deixe a bateria ligada e o interruptor aberto.'],
      state => state.connected && !state.closed),
    lab(['Now the switch is closed and the battery is connected.', 'Agora o interruptor está fechado e a bateria está ligada.'],
      ['Does the bulb light up?', 'A lâmpada acende?'],
      ['Close the switch with the battery connected.', 'Feche o interruptor com a bateria ligada.'],
      state => state.connected && state.closed),
    lab(['The switch is closed, but a battery wire came loose.', 'O interruptor está fechado, mas um fio da bateria se soltou.'],
      ['Does the bulb light up?', 'A lâmpada acende?'],
      ['Keep the switch closed and disconnect the battery.', 'Deixe o interruptor fechado e desconecte a bateria.'],
      state => !state.connected && state.closed),
    lab(['Two gaps now: the switch is open and the battery is loose.', 'Agora são duas aberturas: o interruptor aberto e a bateria solta.'],
      ['Does the bulb light up?', 'A lâmpada acende?'],
      ['Open the switch and disconnect the battery.', 'Abra o interruptor e desconecte a bateria.'],
      state => !state.connected && !state.closed)
  ],
  challenge: {
    // Lit first, then dark again because the circuit opened.
    reached: (state, memory) => {
      if (state.lit) memory.lit = true;
      return Boolean(memory.lit) && !state.lit;
    },
    checks: ['The bulb was lit, then went dark because the circuit opened.', 'A lâmpada acendeu e depois apagou porque o circuito abriu.']
  },
  guide: ['Four moments put the gap in different places. Ask for the guess before any button is pressed.',
    'Quatro momentos põem a abertura em lugares diferentes. Peça o palpite antes de qualquer botão.'],
  bridge: [
    line('Tico', 'The light is on! Now I want to call you from the dock.', 'A luz acendeu! Agora quero chamar vocês lá do cais.'),
    line('Nori', 'A bell could ring here when you press a button there.', 'Uma campainha podia tocar aqui quando você apertar um botão lá.')
  ]
};

const relayChoices = [
  choice('both', 'The arm moves and the bell rings', 'O braço mexe e a campainha toca'),
  choice('arm', 'The arm moves, but the bell stays quiet', 'O braço mexe, mas a campainha não toca'),
  choice('none', 'Nothing moves', 'Nada se mexe')
];

const relay = {
  speaker: 'Nori',
  choices: relayChoices,
  answer: state => !state.signal ? 'none' : state.power ? 'both' : 'arm',
  results: {
    both: ['The relay arm moved and the bell rang.', 'O braço do relé mexeu e a campainha tocou.'],
    arm: ['The relay arm moved, but the bell had no battery.', 'O braço do relé mexeu, mas a campainha estava sem bateria.'],
    none: ['The relay arm stayed still.', 'O braço do relé ficou parado.']
  },
  hint: ['Watch the little relay arm. The button moves it, even with no bell battery.',
    'Olha o bracinho do relé! O botão mexe nele, mesmo sem bateria na campainha.'],
  rounds: [
    lab(['Tico presses the dock button. The bell battery is connected.', 'Tico aperta o botão do cais. A bateria da campainha está ligada.'],
      ['Does the relay arm move? Does the bell ring?', 'O braço do relé se move? A campainha toca?'],
      ['Press the dock button with the bell battery on.', 'Aperte o botão do cais com a bateria da campainha ligada.'],
      state => state.signal && state.power),
    lab(['Tico presses again, but someone unplugged the bell battery.', 'Tico aperta de novo, mas alguém tirou a bateria da campainha.'],
      ['Does the relay arm move? Does the bell ring?', 'O braço do relé se move? A campainha toca?'],
      ['Press the dock button with the bell battery off.', 'Aperte o botão do cais com a bateria da campainha desligada.'],
      state => state.signal && !state.power),
    lab(['Tico lets go of the button. The bell battery is connected.', 'Tico soltou o botão. A bateria da campainha está ligada.'],
      ['Does the relay arm move? Does the bell ring?', 'O braço do relé se move? A campainha toca?'],
      ['Release the dock button and turn the bell battery on.', 'Solte o botão do cais e ligue a bateria da campainha.'],
      state => !state.signal && state.power),
    lab(['No button, no bell battery. Tico went for a snack.', 'Nem botão, nem bateria na campainha. Tico foi lanchar.'],
      ['Does the relay arm move? Does the bell ring?', 'O braço do relé se move? A campainha toca?'],
      ['Release the button and turn the bell battery off.', 'Solte o botão e desligue a bateria da campainha.'],
      state => !state.signal && !state.power)
  ],
  challenge: {
    reached: state => state.signal && !state.power,
    ask: ['You sent the signal with the bell battery off. What happened?', 'Você mandou o sinal com a bateria da campainha desligada. O que aconteceu?'],
    choices: relayChoices,
    answer: 'arm',
    checks: ['The signal went with the bell battery off, and the child chose “the arm moved, the bell stayed quiet”.',
      'O sinal foi com a bateria da campainha desligada, e a criança escolheu «o braço mexe, mas a campainha não toca».']
  },
  guide: ['Four moments cover every mix of button and bell battery. The arm is the signal; the bell needs its own power.',
    'Quatro momentos cobrem todas as combinações de botão e bateria. O braço é o sinal; a campainha precisa da própria energia.'],
  bridge: [
    line('Lumi', 'The bell rings all the way from the dock!', 'A campainha toca lá do cais!'),
    line('Nori', 'Next, the dock gate. Who gets to open it?', 'Agora, o portão do cais. Quem pode abrir?')
  ]
};

const gates = {
  speaker: 'Lumi',
  needsTest: true,
  choices: [choice('open', 'The gate opens', 'O portão abre'), choice('shut', 'The gate stays shut', 'O portão fica fechado')],
  answer: state => state.outcome ? 'open' : 'shut',
  results: { open: ['The dock gate opened.', 'O portão do cais abriu.'], shut: ['The dock gate stayed shut.', 'O portão do cais ficou fechado.'] },
  hint: ['Each key closes only part of the path. One alone leaves a gap.', 'Cada chave fecha só um pedaço do caminho. Uma sozinha deixa uma abertura.'],
  rounds: [
    lab(['I got here first and turned my key. Tico isn’t here yet.', 'Cheguei primeiro e virei minha chave. O Tico ainda não chegou.'],
      ['Does my key alone open the gate?', 'Só a minha chave abre o portão?'],
      ['Turn only Lumi’s key, then test the case.', 'Vire só a chave da Lumi e teste o caso.'], tested(true, false)),
    lab(['Now Tico arrived alone and turned his key.', 'Agora o Tico chegou sozinho e virou a chave dele.'],
      ['Does the gate open?', 'O portão abre?'],
      ['Turn only Tico’s key, then test the case.', 'Vire só a chave do Tico e teste o caso.'], tested(false, true)),
    lab(['We’re both here, and we both turned our keys.', 'Estamos os dois aqui, e viramos as duas chaves.'],
      ['Does the gate open?', 'O portão abre?'],
      ['Turn both keys, then test the case.', 'Vire as duas chaves e teste o caso.'], tested(true, true)),
    lab(['Nobody turned a key. We’re just looking at the gate.', 'Ninguém virou chave. A gente só está olhando o portão.'],
      ['Does the gate open?', 'O portão abre?'],
      ['Leave both keys unturned, then test the case.', 'Deixe as duas chaves sem virar e teste o caso.'], tested(false, false)),
    talk(['Tell me before I forget!', 'Me conta, antes que eu esqueça!'],
      ['How many keys must be turned to open the gate?', 'Quantas chaves precisam estar viradas para o portão abrir?'],
      [choice('one', 'One is enough', 'Uma basta'), choice('two', 'Both of them', 'As duas')], 'two',
      ['Both keys, or nothing. Engineers call this an AND gate.', 'As duas chaves, ou nada. Os engenheiros chamam isso de porta E.'])
  ],
  challenge: {
    reached: state => state.tested.length === 4,
    ask: ['You tested all four cases. Which one opens the gate?', 'Você testou os quatro casos. Qual deles abre o portão?'],
    choices: [choice('lumi', 'Only Lumi’s key', 'Só a chave da Lumi'), choice('tico', 'Only Tico’s key', 'Só a chave do Tico'),
      choice('both', 'Both keys', 'As duas chaves'), choice('none', 'No key', 'Nenhuma chave')],
    answer: 'both',
    checks: ['All four cases were tested, and the child picked the only one that opens.', 'Os quatro casos foram testados, e a criança escolheu o único que abre.']
  },
  guide: ['Lumi and Tico arrive one at a time. The last moment names the rule only after the four cases.',
    'Lumi e Tico chegam um de cada vez. O último momento só dá o nome da regra depois dos quatro casos.'],
  bridge: [
    line('Tico', 'The gate has its rule. Now visitors come from both sides of the dock.', 'O portão tem sua regra. Agora as visitas chegam pelos dois lados do cais.')
  ]
};

const either = {
  speaker: 'Tico',
  needsTest: true,
  choices: [choice('rings', 'The bell rings', 'A campainha toca'), choice('quiet', 'The bell stays quiet', 'A campainha fica quieta')],
  answer: state => state.outcome ? 'rings' : 'quiet',
  results: { rings: ['The bell rang.', 'A campainha tocou.'], quiet: ['The bell stayed quiet.', 'A campainha ficou quieta.'] },
  hint: ['Each button has its own path to the bell. Any closed path makes it ring.',
    'Cada botão tem o próprio caminho até a campainha. Qualquer caminho fechado faz ela tocar.'],
  rounds: [
    lab(['A visitor arrives on the left side and presses that button.', 'Uma visita chega pelo lado esquerdo e aperta aquele botão.'],
      ['Does the bell ring?', 'A campainha toca?'],
      ['Press only the left button, then test the case.', 'Aperte só o botão da esquerda e teste o caso.'], tested(true, false)),
    lab(['Another visitor comes from the right side.', 'Outra visita vem pelo lado direito.'],
      ['Does the bell ring?', 'A campainha toca?'],
      ['Press only the right button, then test the case.', 'Aperte só o botão da direita e teste o caso.'], tested(false, true)),
    lab(['Two visitors arrive together, one on each side. Both press.', 'Duas visitas chegam juntas, uma de cada lado. As duas apertam.'],
      ['Does the bell ring?', 'A campainha toca?'],
      ['Press both buttons, then test the case.', 'Aperte os dois botões e teste o caso.'], tested(true, true)),
    lab(['The dock is empty. Nobody presses anything. Time for my snack!', 'O cais está vazio. Ninguém aperta nada. Hora de eu ir lanchar!'],
      ['Does the bell ring?', 'A campainha toca?'],
      ['Leave both buttons off, then test the case.', 'Deixe os dois botões desligados e teste o caso.'], tested(false, false)),
    talk(['I keep thinking about the gate with two keys.', 'Fico pensando no portão das duas chaves.'],
      ['Is this bell like that gate, or is one button enough?', 'Esta campainha é como aquele portão, ou basta um botão?'],
      [choice('gate', 'Like the gate: it needs both', 'Como o portão: precisa dos dois'), choice('one', 'One button is enough', 'Basta um botão')], 'one',
      ['One button, the other, or both. Engineers call this an OR gate.', 'Um botão, o outro, ou os dois. Os engenheiros chamam isso de porta OU.'])
  ],
  challenge: {
    reached: state => state.tested.length === 4,
    ask: ['You tested all four cases. Does the bell ring when both buttons are pressed together?',
      'Você testou os quatro casos. A campainha toca quando os dois botões são apertados juntos?'],
    choices: [choice('yes', 'Yes', 'Sim'), choice('no', 'No', 'Não')],
    answer: 'yes',
    checks: ['All four cases were tested, and the child answered that both buttons together ring.',
      'Os quatro casos foram testados, e a criança respondeu que os dois botões juntos tocam.']
  },
  guide: ['Visitors come from one side, the other, or both. Tico then compares this bell with the gate.',
    'As visitas chegam por um lado, pelo outro ou pelos dois. Depois Tico compara a campainha com o portão.'],
  bridge: [
    line('Lumi', 'The day went by fast. The sun is already setting: when it gets dark, who turns on the light?', 'O dia passou rapidinho. O sol já está indo embora: quando escurecer, quem acende a luz?')
  ]
};

const nightChoices = [choice('shines', 'The light shines', 'A luz acende'), choice('dark', 'The light stays dark', 'A luz fica apagada')];

const invert = {
  speaker: 'Lumi',
  needsTest: true,
  choices: nightChoices,
  answer: state => state.outcome ? 'shines' : 'dark',
  results: { shines: ['The night light shone.', 'A luz noturna acendeu.'], dark: ['The night light stayed dark.', 'A luz noturna ficou apagada.'] },
  hint: ['The lamp learns my trick: it shines when the sensor sees no light.', 'A lâmpada aprende o meu truque: brilha quando o sensor não vê luz.'],
  rounds: [
    lab(['The sun is strong, and the sensor says “it’s bright”.', 'O sol está forte, e o sensor diz «está claro».'],
      ['Does the night light shine?', 'A luz noturna acende?'],
      ['Leave the sensor uncovered, then test the case.', 'Deixe o sensor descoberto e teste o caso.'], tested(true)),
    lab(['A cloud covers the sensor, like a hand in front of the sun.', 'Uma nuvem cobre o sensor, como uma mão na frente do sol.'],
      ['Does the night light shine?', 'A luz noturna acende?'],
      ['Cover the sensor, then test the case.', 'Cubra o sensor e teste o caso.'], tested(false)),
    talk(['The sensor sends 1 when it’s bright.', 'O sensor manda 1 quando está claro.'],
      ['A 1 goes in. What comes out to the lamp?', 'Entrou 1. O que sai para a lâmpada?'],
      [choice('one', '1: the lamp shines', '1: a lâmpada acende'), choice('zero', '0: the lamp stays dark', '0: a lâmpada fica apagada')], 'zero',
      ['The night-light circuit flips the signal: 1 in, 0 out. 0 in, 1 out.', 'O circuito da luz noturna vira o sinal ao contrário: entra 1, sai 0. Entra 0, sai 1.']),
    talk(['People say rules like this every day.', 'A gente fala regras assim todo dia.'],
      ['Which sentence works like the night light?', 'Qual frase funciona como a luz noturna?'],
      [choice('not', 'If it is not raining, we play outside.', 'Se não está chovendo, a gente brinca lá fora.'),
        choice('same', 'If it is raining, we take an umbrella.', 'Se está chovendo, a gente leva guarda-chuva.')], 'not',
      ['Doing the opposite of the signal is what engineers call a NOT gate.', 'Fazer o contrário do sinal é o que os engenheiros chamam de porta NÃO.'])
  ],
  challenge: {
    reached: testedAll('0', '1'),
    ask: ['You tested covered and uncovered. When does the lamp shine?', 'Você testou coberto e descoberto. Quando a lâmpada acende?'],
    choices: [choice('covered', 'When the sensor is covered (dark)', 'Quando o sensor está coberto (escuro)'),
      choice('uncovered', 'When the sensor is uncovered (bright)', 'Quando o sensor está descoberto (claro)')],
    answer: 'covered',
    checks: ['Both cases were tested, and the child chose “when the sensor is covered”.', 'Os dois casos foram testados, e a criança escolheu «quando o sensor está coberto».']
  },
  guide: ['Two lab moments, then “1 in, what comes out?” and an everyday sentence with NOT.',
    'Dois momentos no laboratório, depois «entrou 1, sai o quê?» e uma frase do dia a dia com NÃO.'],
  bridge: [
    line('Tico', 'The night light works! I want the path lit only when a visitor comes.', 'A luz noturna funciona! Eu queria o caminho aceso só quando chegar visita.'),
    line('Nori', 'And only if it’s dark. Two rules at once.', 'E só se estiver escuro. Duas regras ao mesmo tempo.')
  ]
};

const rules = {
  speaker: 'Nori',
  needsTest: true,
  choices: [choice('shines', 'The path lights up', 'O caminho acende'), choice('dark', 'The path stays dark', 'O caminho fica apagado')],
  answer: state => state.outcome ? 'shines' : 'dark',
  results: { shines: ['The path light shone.', 'A luz do caminho acendeu.'], dark: ['The path light stayed dark.', 'A luz do caminho ficou apagada.'] },
  hint: ['I check if it got dark. You check for a visitor. Both answers must be yes.',
    'Eu confiro se escureceu. Você confere se tem visita. As duas respostas precisam ser sim.'],
  rounds: [
    lab(['It got dark, but nobody pressed the visitor button.', 'Escureceu, mas ninguém apertou o botão de visita.'],
      ['Does the path light up?', 'O caminho acende?'],
      ['Cover the sensor, leave the visitor button off, then test the case.', 'Cubra o sensor, deixe o botão de visita desligado e teste o caso.'],
      tested(false, false)),
    lab(['It’s bright daytime, and a visitor pressed the button.', 'É dia claro, e uma visita apertou o botão.'],
      ['Does the path light up?', 'O caminho acende?'],
      ['Uncover the sensor, press the visitor button, then test the case.', 'Descubra o sensor, aperte o botão de visita e teste o caso.'],
      tested(true, true)),
    lab(['Night again, and now a visitor presses the button.', 'Noite de novo, e agora uma visita aperta o botão.'],
      ['Does the path light up?', 'O caminho acende?'],
      ['Cover the sensor, press the visitor button, then test the case.', 'Cubra o sensor, aperte o botão de visita e teste o caso.'],
      tested(false, true)),
    lab(['Bright day and an empty dock.', 'Dia claro e cais vazio.'],
      ['Does the path light up?', 'O caminho acende?'],
      ['Uncover the sensor, leave the button off, then test the case.', 'Descubra o sensor, deixe o botão desligado e teste o caso.'],
      tested(true, false)),
    talk(['Open “Look inside the circuit”. A wire goes from NOT to AND.', 'Abra «Veja o circuito por dentro». Um fio vai do NÃO até o E.'],
      ['When the sensor says “bright”, what does that middle wire say?', 'Quando o sensor diz «claro», o que esse fio do meio diz?'],
      [choice('yes', '“It’s dark: yes”', '«Está escuro: sim»'), choice('no', '“It’s dark: no”', '«Está escuro: não»')], 'no',
      ['NOT turns “bright” into “not dark”. Then AND checks darkness and the visitor.', 'O NÃO transforma «claro» em «não está escuro». Depois o E confere escuro e visita.'])
  ],
  challenge: {
    reached: testedAll('00', '01'),
    ask: ['You tested the dark dock, alone and with a visitor. Which is the only case that lights the path?',
      'Você testou o cais escuro, sozinho e com visita. Qual é o único caso que ilumina o caminho?'],
    choices: [choice('darkVisitor', 'Dark, with a visitor', 'Escuro, com visita'), choice('darkEmpty', 'Dark, nobody there', 'Escuro, sem ninguém'),
      choice('brightVisitor', 'Bright, with a visitor', 'Claro, com visita'), choice('brightEmpty', 'Bright, nobody there', 'Claro, sem ninguém')],
    answer: 'darkVisitor',
    checks: ['The dark case was tested without and with a visitor, and the child picked “dark, with a visitor”.',
      'O caso escuro foi testado sem e com visita, e a criança escolheu «escuro, com visita».']
  },
  guide: ['Darkness, a visitor, or both. Nori then asks what the wire between NOT and AND says.',
    'Escuro, visita, ou os dois. Depois Nori pergunta o que diz o fio entre o NÃO e o E.'],
  bridge: [
    line('Lumi', 'The first visitor comes tonight! The Glowbox needs everything working together.', 'A primeira visita chega hoje à noite! A Caixa-Luz precisa de tudo junto.')
  ]
};

// The workbench mission at the end of the chapter, on a Glowbox with its lamp and switch board.
// The lamp follows Akita’s own Board model; `ok` reads the lamp, the switches and the rule.

const lightsMission = {
  number: 1,
  after: 'rules',
  intro: [
    line('Nori', 'On the Glowbox, the lamp stands in for the gate, the bell and the night light.', 'Na Caixa-Luz, a lâmpada faz o papel do portão, da campainha e da luz noturna.')
  ],
  steps: [
    step('Lumi', ['The visitor is on the way. First, the Glowbox needs power.', 'A visita está a caminho. Primeiro, a Caixa-Luz precisa de energia.'],
      ['Turn the power on.', 'Ligue a energia.'],
      ['The power button comes first. Without power, nothing shines.', 'O botão de energia vem primeiro. Sem energia, nada brilha.'],
      ({ power }) => power),
    step('Nori', ['The gate rule: it opens only with key A and key B.', 'A regra do portão: abre só com a chave A e a chave B.'],
      ['Pick that rule and make the lamp shine.', 'Escolha essa regra e faça a lâmpada acender.'],
      ['Both keys, or nothing. Which rule says “Both A and B”?', 'As duas chaves, ou nada. Qual regra diz «A e B juntos»?'],
      ({ power, rule, lamp }) => power && rule === 'both' && lamp),
    step('Tico', ['The bell: a visitor may press on either side.', 'A campainha: a visita pode apertar de qualquer lado.'],
      ['Pick the rule where one button is enough, and ring it with B only.', 'Escolha a regra em que um botão basta e toque só com o B.'],
      ['Turn A off and B on. Which rule rings with just one?', 'Desligue o A e ligue o B. Qual regra toca com um só?'],
      ({ power, rule, a, b, lamp }) => power && rule === 'either' && !a && b && lamp),
    step('Lumi', ['Night is here. Switch A means “it’s bright”.', 'Chegou a noite. A chave A quer dizer «está claro».'],
      ['Pick the rule that shines when A is off, and make it shine.', 'Escolha a regra que acende quando A está desligada e faça acender.'],
      ['My trick again: shine when there is no light. A must be off.', 'O meu truque de novo: brilhar quando não tem luz. O A precisa estar desligado.'],
      ({ power, rule, a, lamp }) => power && rule === 'dark' && !a && lamp),
    step('Nori', ['What about early tomorrow? Let’s check that the night light turns off by itself.', 'E amanhã cedo? Vamos conferir se a luz noturna apaga sozinha.'],
      ['Keep the night rule and show the lamp going dark when A turns on.', 'Mantenha a regra da noite e mostre a lâmpada apagando quando A liga.'],
      ['Morning means A is on. The night light should rest.', 'Manhã quer dizer A ligado. A luz noturna deve descansar.'],
      ({ power, rule, a, lamp }) => power && rule === 'dark' && a && !lamp),
    step('Tico', ['Last one. The visitor is inside, and the gate closes for the night.', 'Última. A visita entrou, e o portão fecha para a noite.'],
      ['With the gate rule, turn just one key. Show the gate stays shut.', 'Com a regra do portão, vire só uma chave. Mostre que o portão fica fechado.'],
      ['The gate rule needs both keys. One key alone keeps it shut.', 'A regra do portão precisa das duas chaves. Uma sozinha mantém fechado.'],
      ({ power, rule, a, b, lamp }) => power && rule === 'both' && a !== b && !lamp)
  ]
};

export const chapter1 = {
  number: 1,
  first: 'power',
  // One line at a time, right above the lab, with a glow on what to do now (Luiz, 9, got lost
  // in the text on 13/12/2026; Leandro: “Pode começar”, chapter 1 first).
  compact: true,
  opening: [
    line('Lumi', 'Night at the dock. I blink and blink, but I can’t light the whole station alone.', 'Noite no cais. Eu pisco, pisco… mas sozinha não ilumino a estação inteira.'),
    line('Nori', 'On the workbench I found a battery and a lamp, still with no wires. It’s the start of a Glowbox!', 'Achei na bancada uma bateria e uma lâmpada, ainda sem fios. É o começo de uma Caixa-Luz!'),
    line('Tico', 'With the station lit, I can find my way to the dock.', 'Com a estação acesa, eu acho o caminho do cais.')
  ],
  lessons: { power, relay, gates, either, invert, rules },
  mission: lightsMission,
  closing: [
    line('Lumi', 'The dock path is lit for visitors!', 'O caminho do cais está iluminado para as visitas!'),
    line('Nori', 'And the Glowbox got its lamp and its switch board.', 'E a Caixa-Luz ganhou lâmpada e painel de chaves.'),
    line('Tico', 'With light, I can find the dock. Maybe one day I’ll find my way back too.', 'Com luz, eu acho o cais. Um dia, quem sabe, acho também o meu caminho de volta.')
  ]
};


// Chapter 2, “Send a signal”: the moments inside each scene, the checked challenges, the
// opening with its three reminders of chapter 1, the story between the lessons and the
// workbench mission. Same shapes as chapter1.js; the lore rules are in docs/HISTORIA.md.
// Akita's station codebook (labs.js), by the pattern of lights.
const codebook = { '000': 'wait', '011': 'lantern', '101': 'dock', '111': 'clear' };
const messages = {
  wait: choice('wait', 'Wait at the station', 'Espere na estação'),
  lantern: choice('lantern', 'Bring a lantern', 'Traga uma lanterna'),
  dock: choice('dock', 'Meet at the dock', 'Venha ao cais'),
  clear: choice('clear', 'Dock is clear', 'O cais está livre')
};
const litSum = state => [`The lit lights add up to ${state.number}.`, `As luzes acesas somam ${state.number}.`];

const bits = {
  speaker: 'Lumi',
  hint: ['Add the values of the lights that are on: 4, 2 and 1.', 'Some o valor das luzes acesas: 4, 2 e 1.'],
  rounds: [
    lab(['Far away, Tico sees the 4 light and the 2 light on.', 'Lá longe, Tico vê acesas a luz do 4 e a luz do 2.'],
      ['What number does he read?', 'Que número ele lê?'],
      ['Light the 4 and the 2, and look at the number.', 'Acenda a luz do 4 e a do 2 e veja o número.'],
      state => state.pattern === '110',
      { choices: [number(6), number(3), number(5)], read: state => String(state.number), results: litSum }),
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
      { choices: [number(1), number(4), number(0)], read: state => String(state.number), results: litSum }),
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

// The fourth light, kept inside “Bits” so Akita's 21 lessons stay as they are. Nori's own
// small board with four lights; nothing of Akita's changes.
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
        { choices: [number(8), number(1), number(4)], read: state => String(state.number), results: litSum }),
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
        { choices: [number(11), number(13), number(7)], read: state => String(state.number), results: litSum }),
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

const signalsReview = {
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

const signalsMission = {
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
  review: signalsReview,
  lessons: { bits, codes, adder },
  mission: signalsMission,
  closing: [
    line('Tico', 'I’m back! Every number and message reached me out there, just right!', 'Voltei! Chegou tudo certinho lá longe: números e recados!'),
    line('Nori', 'Now the Glowbox’s three switches send signals, not only light the lamp.', 'Agora as três chaves da Caixa-Luz mandam sinais, não só acendem a lâmpada.'),
    line('Lumi', 'Signals reach far. Maybe one day they’ll help draw Tico’s way back.', 'Os sinais chegam longe. Um dia, quem sabe, ajudam a desenhar o caminho de volta do Tico.')
  ]
};


// Chapter 3, “Keep a message”: the moments inside each scene, the checked challenges, the
// opening with its three reminders of chapter 2, the story between the lessons and the
// workbench mission. Same shapes as chapter2.js; the lore rules are in docs/HISTORIA.md.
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
const comesBack = [choice('yes', 'Yes, it comes back', 'Sim, volta'), choice('no', 'No, it is gone', 'Não, sumiu')];

const storage = {
  speaker: 'Tico',
  needsTest: true,
  choices: comesBack,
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

const memoryReview = {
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

const memoryMission = {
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
  review: memoryReview,
  lessons: { latch, memory, storage },
  mission: memoryMission,
  closing: [
    line('Tico', 'The power is back, and the 5 came back from the flash!', 'A energia voltou, e o 5 voltou da memória flash!'),
    line('Nori', 'Now the station remembers, even after a storm.', 'Agora a estação lembra, mesmo depois de uma tempestade.'),
    line('Tico', 'A station that remembers… Could it remember my way back?', 'Uma estação que lembra… Será que ela vai lembrar o meu caminho de volta?')
  ]
};


// Chapter 4, “Wake the computer”: the moments inside each scene, the checked challenges, the
// opening review on Nori's four lights, the bridge lesson “Orders in words” kept inside
// “Give Tico directions”, the story between the lessons and the workbench mission with the
// Glowbox's clock and CPU. Same shapes as chapter3.js; the lore rules are in docs/HISTORIA.md.
const yesNotYet = [choice('yes', 'Yes', 'Sim'), choice('no', 'Not yet', 'Ainda não')];
// A number as the page writes it: below zero with the minus sign (−), as on a thermometer.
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
const noseSays = { right: ['to the right', 'para a direita'], down: ['down', 'para baixo'], left: ['to the left', 'para a esquerda'], up: ['up', 'para cima'] };
const walked = state => state.plan.length > 0 && state.next === state.plan.length;
const forwards = state => state.plan.filter(id => id === 'forward').length;
const noseNow = state => {
  const [en, pt] = noseSays[facing[state.heading]];
  return [`My nose points ${en}.`, `Meu nariz aponta ${pt}.`];
};

// Orders in words, kept inside “Give Tico directions” like the fourth light in “Bits”.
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
const orderCodes = ['SET', 'ADD', 'OUT', 'HALT'];
const wordOf = bits => {
  const op = orderCodes[parseInt(bits.slice(0, 2), 2)];
  return [op, orderCodes.indexOf(op) < 2 ? parseInt(bits.slice(2), 2) : null];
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
  choices: yesNotYet,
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

// The step on numbers below zero. It opens inside “Skip or go back”, at the moment the
// countdown shows ADD −1: for a child who doesn't yet know what a number with a dash in front
// is, for one who knows and walks it anyway, or as help after a missed count. Tico walks along
// numbered planks from −5 to 5, with zero marked: the number line as a path, zero as the
// landmark, the name only at the end. Akita's machine keeps no numbers below zero (its accumulator goes from 0 to 255), so the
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
        choices: yesNotYet, read: state => state.out === 5 ? 'yes' : 'no',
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
const patternSum = state => [`${state.pattern} is ${state.number}.`, `${state.pattern} é ${state.number}.`];
const machineReview = {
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
        read: state => state.pattern, results: patternSum
      }),
    lab(['Tico sees 0110.', 'O Tico vê 0110.'],
      ['What number does he read?', 'Que número ele lê?'],
      ['Make 0110 with the lights.', 'Monte 0110 com as luzes.'],
      state => state.pattern === '0110',
      { choices: [number(6), number(3), number(12)], read: state => String(state.number), results: patternSum }),
    talk(['Locker 3 holds the bit 1.', 'O armário 3 guarda o bit 1.'],
      ['What is that locker’s address?', 'Qual é o endereço desse armário?'],
      [number(3), number(1), number(0)], '3',
      ['3, the number on the door. The 1 inside is the content.', '3, o número da porta. O 1 lá dentro é o conteúdo.'])
  ]
};

// Mission 4 is Akita's workbench stage 4 (board.js): the CPU reads the number in RAM, adds 1
// and sends it to the window, READ [0], ADD 1, OUT, STOP. The copy adds a phase step.
const phaseChoices = [choice('Decode', 'Decode', 'Decodificação'), choice('Execute', 'Execute', 'Execução'), choice('Fetch', 'Fetch', 'Busca')];
const phaseSays = { Fetch: ['fetch', 'busca'], Decode: ['decode', 'decodificação'], Execute: ['execute', 'execução'], Stopped: ['stopped', 'parou'] };
const nextPhase = view => [`Next phase: ${phaseSays[view.cpu.phase][0]}.`, `Próxima fase: ${phaseSays[view.cpu.phase][1]}.`];
const cpuAt = (view, pc, phase) => view.power && view.cpu?.input === 4 && view.cpu.pc === pc && view.cpu.phase === phase;

const machineMission = {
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
      predict(['Does the window show 5 yet?', 'A janela já mostra o 5?'], yesNotYet, view => view.output === 5 ? 'yes' : 'no', windowNow)),
    step('Tico', ['Next order: OUT. Two phase steps: fetch and decode.', 'Próxima ordem: SAÍDA. Dois passos de fase: busca e decodificação.'],
      ['Take two phase steps.', 'Dê dois passos de fase.'],
      ['Stop before the third step: execute comes next.', 'Pare antes do terceiro passo: a execução vem depois.'],
      view => cpuAt(view, 3, 'Execute'),
      predict(['Has the window changed yet?', 'A janela já mudou?'], yesNotYet, view => view.output === 5 ? 'yes' : 'no', windowNow)),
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
  review: machineReview,
  lessons: { clock, route, instructions, cpu, branch, pixels },
  mission: machineMission,
  closing: [
    line('Tico', 'The Glowbox thought on its own: it took the 4 and showed 5!', 'A Caixa-Luz pensou sozinha: pegou o 4 e mostrou 5!'),
    line('Nori', 'Next, I want that number to tell Tico how far to walk.', 'Agora quero que esse número diga ao Tico quanto andar.')
  ]
};


// Chapter 5, “Draw the way back”: the moments inside each scene, the checked challenges, the
// opening review on Tico's little grid, the story between the lessons, the workbench mission
// with the Glowbox's drawing screen and the free project, which an
// adult confirms in the guide. Same shapes as chapter4.js; the lore rules are in docs/HISTORIA.md.
const yesNo = [choice('yes', 'Yes', 'Sim'), choice('no', 'No', 'Não')];

// Akita's text desk (labs.js) reports { mode, source, x, y, heading, acc, pc, phase, halted,
// last, lit }: the loaded program, Tico's square and nose, the CPU, the last instruction and
// how many squares the screen has lit. Tico starts on column 4,
// row 4, nose to the right, with that square already lit.
const synonyms = { FD: 'FORWARD', AVANCE: 'FORWARD', RT: 'RIGHT', DIREITA: 'RIGHT', LT: 'LEFT', ESQUERDA: 'LEFT', REPITA: 'REPEAT', SINAL: 'SIGNAL' };
// A program in English words, read with the token rule of Akita's compileTurtle: “avance 2” and
// “FORWARD 2” are the same. His compiler unrolls REPEAT, and the challenges need to see it.
export const spelled = source => source.split('\n').flatMap(row => [...row.split(';')[0].matchAll(/\[|\]|[^\s[\]]+/g)]
  .map(match => synonyms[match[0].toUpperCase()] ?? match[0].toUpperCase())).join(' ');
const is = (state, program) => spelled(state.source) === program;
// Where the CPU stands once a program's first `count` commands are carried out.
const after = (program, count) => compileTurtle(program).findIndex(item => item.group > count || item.op === 'HALT');
const carried = (state, program, count) => is(state, program) && state.phase === 'Fetch' && !state.halted && state.pc === after(program, count);
const finished = (state, program) => is(state, program) && state.halted;
const at = state => [`Tico stopped on column ${state.x}, row ${state.y}.`, `O Tico parou na coluna ${state.x}, linha ${state.y}.`];
const square = (id, x, y) => choice(id, `Column ${x}, row ${y}`, `Coluna ${x}, linha ${y}`);
const where = state => `${state.x},${state.y}`;
// A program in the child's language, its orders split by “ · ” (one order per line in the lab).
const portuguese = { FORWARD: 'AVANCE', RIGHT: 'DIREITA', LEFT: 'ESQUERDA', REPEAT: 'REPITA', SIGNAL: 'SINAL' };
const shown = program => {
  const pieces = program.replace(/\[ /g, '[').replace(/ \]/g, ']').split(/ (?=FORWARD|RIGHT|LEFT|REPEAT|\])/);
  return [pieces.join(' · '), pieces.map(piece => piece.replace(/[A-Z]+/g, word => portuguese[word] ?? word)).join(' · ')];
};

const start = 'FORWARD 2 RIGHT 90 FORWARD 1';
const turnLeft = 'FORWARD 2 LEFT 90 FORWARD 1';
const longer = 'FORWARD 3 RIGHT 90 FORWARD 1';
const [startEn, startPt] = shown(start);
const [leftEn, leftPt] = shown(turnLeft);

const turtle = {
  speaker: 'Tico',
  needsTest: true,
  choices: [square('6,5', 6, 5), square('7,4', 7, 4), square('5,6', 5, 6)],
  answer: where,
  hint: ['FORWARD walks the squares ahead of my nose. A turn only moves my nose.',
    'O AVANCE anda as casas à frente do meu nariz. A curva só mexe o nariz.'],
  rounds: [
    lab(['I start on column 4, row 4, nose to the right (“Facing: East”). The first line says FORWARD 2.',
      'Começo na coluna 4, linha 4, nariz para a direita («Direção: Leste»). A primeira linha diz AVANCE 2.'],
    ['Which column do I reach?', 'Em que coluna eu chego?'],
    [`Load the starting program (${startEn}), reset and take one Step command.`,
      `Carregue o programa inicial (${startPt}), reinicie e dê um Passo de comando.`],
    state => carried(state, start, 1),
    { choices: [number(6), number(2), number(5)], read: state => String(state.x), results: at }),
    lab(['Next line: RIGHT 90.', 'Próxima linha: DIREITA 90.'],
      ['Do I move to another square?', 'Eu mudo de casa?'],
      ['Take one more Step command.', 'Dê mais um Passo de comando.'],
      state => carried(state, start, 2),
      {
        choices: yesNo, read: state => state.x === 6 && state.y === 4 ? 'no' : 'yes',
        results: state => [`Still column ${state.x}, row ${state.y}. Only my nose turned: now it points down.`,
          `Continuo na coluna ${state.x}, linha ${state.y}. Só o nariz virou: agora aponta para baixo.`]
      }),
    lab(['Now all three orders, from the start.', 'Agora as três ordens, desde o começo.'],
      ['Where do I stop?', 'Onde eu paro?'],
      ['Reset and press Run.', 'Reinicie e aperte Rodar.'],
      state => finished(state, start),
      { results: at }),
    lab(['Nori swaps one word: RIGHT 90 becomes LEFT 90.', 'A Nori troca uma palavra: DIREITA 90 vira ESQUERDA 90.'],
      ['Where do I stop now?', 'Onde eu paro agora?'],
      [`Type ${leftEn}, one order per line. Load it and run it.`, `Digite ${leftPt}, uma ordem por linha. Carregue e rode.`],
      state => finished(state, turnLeft),
      { choices: [square('6,3', 6, 3), square('6,5', 6, 5), square('5,4', 5, 4)], results: at }),
    talk(['You wrote the orders in words, and the machine followed them one line at a time.',
      'Você escreveu as ordens em palavras, e a máquina seguiu uma linha de cada vez.'],
    ['Nori already wrote a list like this in the order book. Remember its name?', 'A Nori já escreveu uma lista assim no caderno de ordens. Lembra o nome?'],
    [choice('program', 'A program', 'Um programa'), choice('pulse', 'A pulse', 'Um pulso'), choice('address', 'An address', 'Um endereço')], 'program',
    ['A program, like Nori’s. The machine turns each line into instructions in bits.',
      'Um programa, como o da Nori. A máquina traduz cada linha em instruções de bits.'])
  ],
  challenge: {
    reached: state => finished(state, longer),
    ask: ['The first distance is 3 now. Where did I stop?', 'A primeira distância agora é 3. Onde eu parei?'],
    choices: [square('7,5', 7, 5), square('6,5', 6, 5), square('7,4', 7, 4)],
    answer: '7,5',
    checks: ['The starting program ran with the first distance changed from 2 to 3, and the child chose column 7, row 5.',
      'O programa inicial rodou com a primeira distância trocada de 2 para 3, e a criança escolheu coluna 7, linha 5.']
  },
  guide: ['Four lab moments read the three-line program and say where Tico stops; the last one names the program.',
    'Quatro momentos no laboratório leem o programa de três linhas e dizem onde o Tico para; o último dá o nome programa.'],
  bridge: [
    line('Lumi', 'Look at my map: all four sides have the same two orders.', 'Olhe meu mapa: os quatro lados têm as mesmas duas ordens.'),
    line('Tico', 'Walk, turn, walk, turn… Four times the same thing. I’ll get dizzy!', 'Ando, viro, ando, viro… Quatro vezes a mesma coisa. Vou ficar tonto!')
  ]
};

// A square written with REPEAT: the same side four times. Tico ends where he started.
const squareOf = side => `REPEAT 4 [ FORWARD ${side} RIGHT 90 ]`;
const twisted = 'REPEAT 4 [ FORWARD 4 RIGHT 90 FORWARD 2 ]';
const [twistedEn, twistedPt] = shown(twisted);
const home = state => state.x === 4 && state.y === 4;
// A program with its numbers taken out: two squares differ in one number when these match.
const shape = program => program.replace(/\d+/g, '#');
const sideOf = program => /^REPEAT 4 \[ FORWARD (\d+) (RIGHT|LEFT) 90 \]$/.exec(program)?.[1];

const repeat = {
  speaker: 'Lumi',
  needsTest: true,
  choices: [number(16), number(4), number(8)],
  answer: state => String(state.lit),
  hint: ['Inside the brackets is one side. REPEAT says how many times.', 'Dentro dos colchetes está um lado. O REPITA diz quantas vezes.'],
  rounds: [
    lab(['With REPEAT, I write just one side: REPEAT 4 [ FORWARD 4 RIGHT 90 ].', 'Com o REPITA, eu escrevo um lado só: REPITA 4 [ AVANCE 4 DIREITA 90 ].'],
      ['How many squares will Tico walk in all?', 'Quantas casas o Tico vai andar ao todo?'],
      ['Load the starting program, reset and press Run.', 'Carregue o programa inicial, reinicie e aperte Rodar.'],
      state => finished(state, squareOf(4)),
      {
        // Before the first moment: does the child already know how to make a computer repeat?
        fork: {
          lines: [
            line('Lumi', 'Remember the station’s count? The machine went back to address 1 and did the orders again.',
              'Lembra da contagem da estação? A máquina voltava ao endereço 1 e fazia as ordens de novo.'),
            line('Tico', 'And in the drawing, can we do something like that?', 'E no desenho, será que dá para fazer parecido?')
          ],
          ask: ['Do you already know how to make a computer repeat orders, without typing them again?',
            'Você já sabe fazer o computador repetir ordens, sem digitar tudo de novo?'],
          choices: [choice('know', 'Yes, I know', 'Sei, sim'), choice('new', 'Not yet', 'Ainda não')],
          invite: {
            on: 'know',
            lines: [line('Tico', 'Nice! Want to try REPEAT with us anyway? Or straight to the square challenge?',
              'Legal! Quer experimentar o REPITA com a gente mesmo assim? Ou direto ao desafio do quadrado?')],
            choices: [choice('moments', 'Try it with you', 'Experimentar com vocês'), choice('challenge', 'Straight to the challenge', 'Direto ao desafio')]
          },
          opens: [],
          skip: ['challenge']
        },
        results: state => [`Four sides of 4: the screen has ${state.lit} lit squares, and Tico is back at the start.`,
          `Quatro lados de 4: a tela tem ${state.lit} casas acesas, e o Tico voltou ao começo.`]
      }),
    lab(['Inside the brackets, I change the 4 to 2.', 'Dentro dos colchetes, eu troco o 4 por 2.'],
      ['Do all four sides change, or only the first?', 'Os quatro lados mudam, ou só o primeiro?'],
      [`Type ${shown(squareOf(2))[0]}, load it and run it.`, `Digite ${shown(squareOf(2))[1]}, carregue e rode.`],
      state => finished(state, squareOf(2)),
      {
        choices: [choice('all', 'All four', 'Os quatro'), choice('one', 'Only the first', 'Só o primeiro')],
        read: state => state.lit === 8 && home(state) ? 'all' : 'one',
        results: state => [`A square of 2 on every side: ${state.lit} lit squares. One number changed them all.`,
          `Um quadrado de 2 em todos os lados: ${state.lit} casas acesas. Um número mudou todos.`]
      }),
    lab(['And if REPEAT says 3 instead of 4?', 'E se o REPITA disser 3 em vez de 4?'],
      ['Does the square close?', 'O quadrado fecha?'],
      [`Type ${shown('REPEAT 3 [ FORWARD 4 RIGHT 90 ]')[0]}, load it and run it.`, `Digite ${shown('REPEAT 3 [ FORWARD 4 RIGHT 90 ]')[1]}, carregue e rode.`],
      state => finished(state, 'REPEAT 3 [ FORWARD 4 RIGHT 90 ]'),
      {
        choices: [choice('yes', 'It closes', 'Fecha'), choice('no', 'One side is missing', 'Falta um lado')],
        read: state => home(state) ? 'yes' : 'no',
        results: state => [`One side is missing: Tico stopped on column ${state.x}, row ${state.y}, away from the start.`,
          `Falta um lado: o Tico parou na coluna ${state.x}, linha ${state.y}, longe do começo.`]
      }),
    lab([`I wanted a side-4 square, but it came out twisted: ${twistedEn}.`, `Queria um quadrado de lado 4, mas saiu torto: ${twistedPt}.`],
      ['Which order is the one too many?', 'Qual ordem está sobrando?'],
      ['Type it, load it and run it. Watch Tico after each turn.', 'Digite, carregue e rode. Olhe o Tico depois de cada curva.'],
      state => finished(state, twisted),
      {
        choices: [choice('forward-2', 'FORWARD 2', 'AVANCE 2'), choice('right', 'RIGHT 90', 'DIREITA 90'), choice('forward-4', 'FORWARD 4', 'AVANCE 4')],
        read: () => 'forward-2',
        results: () => ['FORWARD 2 is too many: after every turn, Tico walks 2 extra squares. The square became a pinwheel.',
          'O AVANCE 2 sobrou: depois de cada curva, o Tico anda 2 casas a mais. Virou um cata-vento.']
      }),
    talk(['With REPEAT, two orders make all four sides, and one change reaches every side.',
      'Com o REPITA, duas ordens fazem os quatro lados, e uma troca chega a todos.'],
    ['REPEAT and the countdown that went back to address 1: what do both do?', 'O REPITA e a contagem que voltava ao endereço 1: o que os dois fazem?'],
    [choice('again', 'Run the same orders again', 'Fazem as mesmas ordens de novo'), choice('squares', 'Draw squares', 'Desenham quadrados'),
      choice('add', 'Add 1', 'Somam 1')], 'again',
    ['Both repeat. Orders that run again and again make a loop. REPEAT says how many times.',
      'Os dois repetem. Ordens que rodam de novo e de novo formam um laço. O REPITA diz quantas vezes.'])
  ],
  challenge: {
    // A closed square with REPEAT, then a bigger one with only the side changed.
    setup(memory) { memory.first = null; },
    reached(state, memory) {
      const program = spelled(state.source);
      const side = Number(sideOf(program));
      if (!state.halted || !side || !home(state)) return false;
      if (!memory.first || shape(program) !== memory.first.shape) memory.first = { shape: shape(program), side };
      else if (side > memory.first.side) return true;
      else memory.first.side = side;
      return false;
    },
    ask: ['The square grew. How many sides changed?', 'O quadrado cresceu. Quantos lados mudaram?'],
    choices: [number(4), number(1), number(2)],
    answer: '4',
    checks: ['A square ran with REPEAT, then a bigger one with only the side number changed, and the child chose 4 sides.',
      'Um quadrado rodou com REPITA e depois um maior, só com o número do lado trocado, e a criança escolheu 4 lados.']
  },
  guide: ['Before the first moment, Lumi asks whether the child already knows how to make a computer repeat orders; a child who knows can go straight to the challenge. Lumi first recalls chapter 4’s countdown, which went back to address 1. Four lab moments count the squares, change one number, drop a side and find the extra order in a square meant to have sides of 4; the last one names the loop. As Akita’s Guide says, REPEAT is unrolled when the program loads, while the countdown repeats with jumps while it runs.',
    'Antes do primeiro momento, a Lumi pergunta se a criança já sabe fazer o computador repetir ordens; quem já sabe pode ir direto ao desafio. Antes, a Lumi lembra a contagem do capítulo 4, que voltava ao endereço 1. Quatro momentos no laboratório contam as casas, trocam um número, tiram um lado e acham a ordem sobrando num quadrado que devia ter lado 4; o último dá o nome laço. Como diz o Guia do Akita, o REPITA é desdobrado quando o programa carrega; a contagem repete com saltos durante a execução.'],
  bridge: [
    line('Nori', 'The drawing works. But what happens inside the machine on each step?', 'O desenho funciona. Mas o que acontece lá dentro da máquina em cada passo?'),
    line('Tico', 'Let’s open the machine and follow one move.', 'Vamos abrir a máquina e seguir um movimento só.')
  ]
};

// “Open the machine”: Akita's inspector runs FORWARD 1, RIGHT 90, FORWARD 2. Its first move is
// READ [0], ADD (direction), STORE [0], READ [1], ADD (direction), STORE [1], PLOT.
const inside = 'FORWARD 1 RIGHT 90 FORWARD 2';
const changes = [choice('ram', 'Tico’s position in RAM', 'A posição do Tico na RAM'), choice('screen', 'The screen', 'A tela'),
  choice('none', 'Neither', 'Nenhuma das duas')];
const changeOf = state => state.last === 'STORE' ? 'ram' : state.last === 'PLOT' ? 'screen' : 'none';
const stepped = (state, pc, last) => is(state, inside) && state.phase === 'Fetch' && state.pc === pc && state.last === last;

const capstone = {
  speaker: 'Nori',
  needsTest: true,
  choices: changes,
  answer: changeOf,
  hint: ['STORE changes the position in RAM. PLOT changes the screen.', 'GRAVAR muda a posição na RAM. MARCAR muda a tela.'],
  rounds: [
    lab(['I take one Step instruction. The CPU carries out READ [0].', 'Eu dou um Passo de instrução. A CPU cumpre LER [0].'],
      ['On this step, what changes?', 'Neste passo, o que muda?'],
      ['Load the starting program, reset and take one Step instruction.', 'Carregue o programa inicial, reinicie e dê um Passo de instrução.'],
      state => stepped(state, 1, 'LOAD'),
      {
        results: state => [`READ [0] only brought ${state.acc} into the accumulator. RAM and the screen stayed the same.`,
          `LER [0] só trouxe o ${state.acc} para o acumulador. A RAM e a tela ficaram iguais.`]
      }),
    lab(['Two more instruction steps. The second one is STORE [0].', 'Mais dois passos de instrução. O segundo é GRAVAR [0].'],
      ['On STORE [0], what changes?', 'No GRAVAR [0], o que muda?'],
      ['Take two more Step instruction.', 'Dê mais dois Passos de instrução.'],
      state => stepped(state, 3, 'STORE'),
      {
        results: state => [`STORE [0] put ${state.x} in RAM: Tico’s column changed there. The screen did not.`,
          `GRAVAR [0] guardou o ${state.x} na RAM: a coluna do Tico mudou lá. A tela, não.`]
      }),
    lab(['I keep stepping until the CPU carries out PLOT.', 'Eu continuo os passos até a CPU cumprir MARCAR.'],
      ['On PLOT, what changes?', 'No MARCAR, o que muda?'],
      ['Take Step instruction until PLOT is carried out.', 'Dê Passos de instrução até cumprir MARCAR.'],
      state => stepped(state, 7, 'PLOT'),
      {
        results: state => [`PLOT lit column ${state.x}, row ${state.y} on the screen. RAM stayed the same.`,
          `MARCAR acendeu a coluna ${state.x}, linha ${state.y} na tela. A RAM ficou igual.`]
      }),
    lab(['Now the whole RIGHT 90, with one Step command.', 'Agora a DIREITA 90 inteira, com um Passo de comando.'],
      ['Does the screen light a new square on this turn?', 'A tela acende uma casa nova nessa curva?'],
      ['Take one Step command.', 'Dê um Passo de comando.'],
      state => carried(state, inside, 2),
      {
        choices: yesNo, read: state => state.lit > 2 ? 'yes' : 'no',
        results: state => [`The turn only stored the nose in RAM. The screen still has ${state.lit} lit squares.`,
          `A curva só gravou o nariz na RAM. A tela continua com ${state.lit} casas acesas.`]
      })
  ],
  challenge: {
    // FORWARD 1 from the start, one instruction at a time, up to PLOT.
    setup(memory) { memory.path = []; },
    reached(state, memory) {
      if (!is(state, inside) || state.phase !== 'Fetch') return false;
      if (state.pc === 0) memory.path = [];
      else if (state.pc === memory.path.length + 1) memory.path.push(state.last);
      else if (state.pc > 0 && state.pc <= 7) memory.path = [null];
      return memory.path.length === 7 && memory.path[6] === 'PLOT' && state.pc === 7;
    },
    ask: ['On which instruction step did the square light up?', 'Em qual passo de instrução a casa acendeu?'],
    choices: [number(7), number(3), number(1)],
    answer: '7',
    checks: ['FORWARD 1 ran one instruction at a time from the start up to PLOT, and the child chose step 7.',
      'O AVANCE 1 rodou uma instrução de cada vez, do começo até MARCAR, e a criança escolheu o passo 7.']
  },
  guide: ['Four lab moments ask, step by step, whether the position in RAM, the screen or neither changes; the turn shows that the screen stays the same. After the challenge, Tico says that his FORWARD 1 became 7 CPU instructions: one of Tico’s commands hides several instructions.',
    'Quatro momentos no laboratório perguntam, passo a passo, se muda a posição na RAM, a tela ou nenhuma das duas; a curva mostra que a tela fica igual. Depois do desafio, o Tico diz que o AVANCE 1 dele virou 7 instruções da CPU: um comando do Tico esconde várias instruções.'],
  bridge: [
    line('Tico', 'My FORWARD 1 became 7 CPU instructions! Now the Glowbox: with the drawing screen, it is complete.',
      'Meu AVANCE 1 virou 7 instruções da CPU! Agora a Caixa-Luz: com a tela de desenho, ela fica completa.'),
    line('Nori', 'The CPU’s number will tell Tico how far to walk.', 'O número da CPU vai dizer ao Tico quanto andar.')
  ]
};

// The opening review on Tico's little grid (orders from chapter 4's “Give Tico directions”),
// and the order of the CPU's phases.
const ticoNose = state => [`Tico’s nose points ${['to the right', 'down', 'to the left', 'up'][state.heading]}.`,
  `O nariz do Tico aponta ${['para a direita', 'para baixo', 'para a esquerda', 'para cima'][state.heading]}.`];
const trailReview = {
  name: 'review-5',
  board: 'grid',
  title: ['Opening review', 'Revisão de abertura'],
  speaker: 'Tico',
  grid: { columns: 5, rows: 5, x: 2, y: 2 },
  choices: [nose.down, nose.up, nose.left],
  answer: state => facing[state.heading],
  hint: ['A turn moves only my nose. Forward walks where the nose points.', 'A curva só mexe o meu nariz. O avanço anda para onde o nariz aponta.'],
  rounds: [
    lab(['My nose points to the right. Lumi says: forward, turn right, forward.', 'Meu nariz aponta para a direita. A Lumi diz: avance, vire à direita, avance.'],
      ['Where does my nose point at the end?', 'Para onde meu nariz aponta no fim?'],
      ['Tap those three orders on the grid.', 'Toque essas três ordens na grade.'],
      state => state.moves === 'forward,right,forward',
      { results: ticoNose }),
    lab(['From the start, I turn right twice and walk forward.', 'Da saída, eu viro à direita duas vezes e avanço.'],
      ['Which way do I walk?', 'Para que lado eu ando?'],
      ['Start again, then tap right, right, forward.', 'Recomece e toque direita, direita, avance.'],
      state => state.moves === 'right,right,forward',
      { choices: [nose.left, nose.right, nose.down], results: ticoNose }),
    talk(['To carry out each order, the machine goes through three phases.', 'Para cumprir cada ordem, a máquina passa por três fases.'],
      ['In what order do they come?', 'Em que ordem elas vêm?'],
      [choice('fde', 'Fetch, decode, execute', 'Busca, decodificação, execução'), choice('efd', 'Execute, fetch, decode', 'Execução, busca, decodificação'),
        choice('dfe', 'Decode, fetch, execute', 'Decodificação, busca, execução')], 'fde',
      ['Fetch, decode, execute: first take the order, then understand it, then do it.',
        'Busca, decodificação, execução: primeiro pega a ordem, depois entende, depois faz.'])
  ]
};

// Mission 5 is Akita's workbench stage 5 (board.js): his starting drawing, FORWARD SIGNAL,
// RIGHT 90, FORWARD 2, uses the number the CPU sent to the window as Tico's first distance.
// The Glowbox starts with four parts tested; drawing with the fifth completes it.
const ticoOn = view => [`Tico is on column ${view.drawing.x}, row ${view.drawing.y}.`, `O Tico está na coluna ${view.drawing.x}, linha ${view.drawing.y}.`];
const drew = (view, input, commands) => view.power && view.drawing?.input === input && view.drawing.done === commands;

const trailMission = {
  number: 5,
  after: 'capstone',
  controls: ['power', 'a', 'b', 'c', 'signal', 'memory', 'cpu', 'drawing'],
  start: { installed: 5, tested: 4 },
  intro: [line('Tico', 'The drawing screen takes the number in the window and turns it into my steps.',
    'A tela de desenho pega o número da janela e transforma nos meus passos.')],
  steps: [
    step('Lumi', ['Let’s start with 2 on the switches.', 'Vamos começar com 2 nas chaves.'],
      ['Power on, send 2, keep it in RAM, load it into the CPU and run until the window shows it.',
        'Ligue, mande 2, guarde na RAM, pegue da RAM e rode até a janela mostrar.'],
      ['Two is B alone. The CPU reads it, adds 1 and sends it to the window.', 'Dois é só a B. A CPU lê, soma 1 e manda para a janela.'],
      view => view.power && view.cpu?.input === 2 && view.output !== null,
      predict(['What number will the window show?', 'Que número a janela vai mostrar?'], [number(3), number(2), number(4)],
        view => String(view.output), windowNow)),
    step('Tico', ['My drawing starts with FORWARD SIGNAL. SIGNAL is the number in the window.', 'Meu desenho começa com AVANCE SINAL. SINAL é o número da janela.'],
      ['Load the drawing from the CPU’s number.', 'Carregue o desenho com o número da CPU.'],
      ['Use “Load from CPU output”.', 'Use «Carregar com a saída da CPU».'],
      view => drew(view, 3, 0),
      predict(['How many squares will FORWARD SIGNAL walk?', 'Quantas casas o AVANCE SINAL vai andar?'], [number(3), number(2), number(1)],
        view => String(view.drawing.signal), view => [`SIGNAL holds ${view.drawing.signal}.`, `O SINAL guarda ${view.drawing.signal}.`])),
    step('Nori', ['Tico starts on column 4, row 4, nose to the right.', 'O Tico começa na coluna 4, linha 4, nariz para a direita.'],
      ['Take one drawing command.', 'Execute um comando de desenho.'],
      ['Press “Step a drawing command” once: one command at a time.', 'Aperte «Executar um comando de desenho» uma vez: um comando de cada vez.'],
      view => drew(view, 3, 1),
      predict(['Which column does Tico reach?', 'Em que coluna o Tico chega?'], [number(7), number(6), number(5)],
        view => String(view.drawing.x), ticoOn)),
    step('Lumi', ['Next command: RIGHT 90.', 'Próximo comando: DIREITA 90.'],
      ['Take one more drawing command.', 'Execute mais um comando de desenho.'],
      ['One command: the whole turn.', 'Um comando: a curva inteira.'],
      view => drew(view, 3, 2),
      predict(['Does the screen light a new square?', 'A tela acende uma casa nova?'], yesNo,
        view => view.drawing.lit > 4 ? 'yes' : 'no', view => [`The screen still has ${view.drawing.lit} lit squares.`, `A tela continua com ${view.drawing.lit} casas acesas.`])),
    step('Tico', ['Last command: FORWARD 2, nose pointing down.', 'Último comando: AVANCE 2, nariz para baixo.'],
      ['Take one more drawing command.', 'Execute mais um comando de desenho.'],
      ['FORWARD walks where the nose points.', 'O AVANCE anda para onde o nariz aponta.'],
      view => drew(view, 3, 3),
      predict(['Which row does Tico reach?', 'Em que linha o Tico chega?'], [number(6), number(4), number(2)],
        view => String(view.drawing.y), ticoOn)),
    step('Nori', ['A longer way back: this time we put 4 on the switches.', 'Um caminho de volta mais longo: agora vamos pôr 4 nas chaves.'],
      ['Send 4, keep it, run the CPU, load the drawing and take one drawing command.',
        'Mande 4, guarde, rode a CPU, carregue o desenho e execute um comando de desenho.'],
      ['Four is A alone. The window will show one more than RAM.', 'Quatro é só a A. A janela vai mostrar um a mais que a RAM.'],
      view => drew(view, 5, 1),
      predict(['How many squares will the first FORWARD walk now?', 'Quantas casas o primeiro AVANCE vai andar agora?'], [number(5), number(4), number(6)],
        view => String(view.drawing.signal), ticoOn))
  ]
};

export const chapter5 = {
  number: 5,
  first: 'turtle',
  opening: [
    line('Tico', 'The machine follows orders now. Can it draw my way back?', 'A máquina já segue ordens. Será que ela desenha o meu caminho de volta?'),
    line('Lumi', 'Only if we write the orders for it, one per line.', 'Só se a gente escrever as ordens para ela, uma por linha.'),
    line('Nori', 'Then I’ll take the keyboard. Tico, get that nose ready!', 'Então eu cuido do teclado. Tico, prepara esse nariz!')
  ],
  review: trailReview,
  lessons: { turtle, repeat, capstone },
  mission: trailMission,
  closing: [
    line('Lumi', 'The Glowbox is complete: signal, memory, CPU and screen working together.', 'A Caixa-Luz está completa: sinal, memória, CPU e tela trabalhando juntos.'),
    line('Tico', 'My way back is on the screen. The station can reopen!', 'Meu caminho de volta está na tela. A estação pode reabrir!')
  ],
  // The free project: the child's own drawing, confirmed by an adult in the guide.
  free: {
    name: 'free-5',
    title: ['Free project', 'Projeto livre'],
    lines: [
      line('Nori', 'Before the station reopens, leave your mark on its map, so everyone knows who helped.',
        'Antes de a estação reabrir, deixe sua marca no mapa dela, para todo mundo saber quem ajudou.'),
      line('Lumi', 'Draw the first letter of your name in the lab above.', 'Desenhe a primeira letra do seu nome no laboratório lá em cima.'),
      line('Tico', 'Then call a grown-up to see it. They confirm it.', 'Depois chame um adulto para ver. É ele quem confere.')
    ],
    waiting: ['Waiting for a grown-up to look.', 'Esperando um adulto olhar.'],
    confirmed: ['A grown-up saw your letter on the station’s map.', 'Um adulto viu sua letra no mapa da estação.'],
    guide: ['The child draws the first letter of their name in the “Open the machine” lab. Tico only turns at right angles: letters with a diagonal (A, M, N, V…) come out as steps, and that is fine. Look at it together, then confirm it here.',
      'A criança desenha a primeira letra do nome no laboratório de «Abra a máquina». O Tico só vira em ângulo reto: letras com diagonal (A, M, N, V…) saem em degraus, e tudo bem. Olhem juntos e confirme aqui.'],
    release: ['I saw the letter', 'Vi a letra']
  }
};


// How each character reacts when the machine shows the result, three ways each, taken in turn.
// Never “right” or “wrong”.
export const reactions = {
  Lumi: {
    match: [['Just like you bet!', 'Bem como você apostou!'], ['You won the bet!', 'Ganhou a aposta!'], ['I knew you knew!', 'Eu sabia que você sabia!']],
    differ: [['Hmm, that’s not what we bet.', 'Hum, não foi o que a gente apostou.'], ['Huh! The machine thought differently.', 'Ué! A máquina pensou diferente.'],
      ['Oh! The lab surprised us this time.', 'Opa! O laboratório surpreendeu a gente desta vez.']]
  },
  Tico: {
    match: [['Exactly what you said.', 'Foi exatamente o que você disse.'], ['Slow and steady, just as you said.', 'Devagar e sem pressa, como você disse.'],
      ['Your guess and the machine walked together.', 'Seu palpite e a máquina andaram juntos.']],
    differ: [['Slowly now… the machine did something else.', 'Devagar… a máquina fez outra coisa.'], ['Hmm… let’s look calmly at what happened.', 'Hmm… vamos olhar com calma o que aconteceu.'],
      ['I didn’t expect that either. Let’s see why.', 'Eu também não esperava. Vamos ver por quê.']]
  },
  Nori: {
    match: [['Checked: it matches your guess!', 'Conferido: bate com o seu palpite!'], ['Checked twice: it matches!', 'Conferi duas vezes: bateu!'],
      ['Noted: your guess and the machine agree.', 'Anotado: seu palpite e a máquina concordam.']],
    differ: [['I checked: it came out different from the guess.', 'Conferi: deu diferente do palpite.'], ['Noted. The machine did something else, look.', 'Anotado. A máquina fez outra coisa, olha só.'],
      ['Interesting! Let me write down what the machine did.', 'Interessante! Vou anotar o que a máquina fez.']]
  }
};

export const chapters = [chapter1, chapter2, chapter3, chapter4, chapter5];
