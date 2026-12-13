// Chapter 1, “Light the station”: the moments inside each scene, the checked challenges,
// and the story between the lessons. Every text is a pair, [English, Portuguese], with
// at most about 20 words. The lore rules are in docs/HISTORIA.md.

const choice = (id, en, pt) => ({ id, text: [en, pt] });
const line = (speaker, en, pt) => ({ speaker, text: [en, pt] });
const tested = (a, b) => state => state.outcome !== null && state.a === a && (b === undefined || state.b === b);
const testedAll = (...keys) => state => keys.every(key => state.tested.includes(key));

// Lab moments: the character sets a scene, the child guesses, then sets the case in the lab.
// `when` says the case is on the lab; `answer` reads what the lab shows.
const lab = (say, ask, set, when) => ({ say, ask, set, when });
// Talk moments: a question about the scene, answered with an explanation.
const talk = (say, ask, choices, answer, explain) => ({ say, ask, choices, answer, explain });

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
const step = (speaker, say, task, hint, ok) => ({ speaker, say, task, hint, ok });

const mission = {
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
  opening: [
    line('Lumi', 'Night at the dock. I blink and blink, but I can’t light the whole station alone.', 'Noite no cais. Eu pisco, pisco… mas sozinha não ilumino a estação inteira.'),
    line('Nori', 'On the workbench I found a battery and a lamp, still with no wires. It’s the start of a Glowbox!', 'Achei na bancada uma bateria e uma lâmpada, ainda sem fios. É o começo de uma Caixa-Luz!'),
    line('Tico', 'With the station lit, I can find my way to the dock.', 'Com a estação acesa, eu acho o caminho do cais.')
  ],
  lessons: { power, relay, gates, either, invert, rules },
  mission,
  closing: [
    line('Lumi', 'The dock path is lit for visitors!', 'O caminho do cais está iluminado para as visitas!'),
    line('Nori', 'And the Glowbox got its lamp and its switch board.', 'E a Caixa-Luz ganhou lâmpada e painel de chaves.'),
    line('Tico', 'With light, I can find the dock. Maybe one day I’ll find my way back too.', 'Com luz, eu acho o cais. Um dia, quem sabe, acho também o meu caminho de volta.')
  ]
};
