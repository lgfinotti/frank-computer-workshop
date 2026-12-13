// Chapter 5, “Draw the way back”: the moments inside each scene, the checked challenges, the
// opening review on Tico's little grid, the story between the lessons, the workbench mission
// with the Glowbox's drawing screen and the free project (the plan's lesson 21b), which an
// adult confirms in the guide. Same shapes as chapter4.js; the lore rules are in docs/HISTORIA.md.
import { compileTurtle } from '../machine.js';

const choice = (id, en, pt) => ({ id, text: [en, pt] });
const line = (speaker, en, pt) => ({ speaker, text: [en, pt] });
const lab = (say, ask, set, when, more = {}) => ({ say, ask, set, when, ...more });
const talk = (say, ask, choices, answer, explain) => ({ say, ask, choices, answer, explain });
const number = n => choice(String(n), String(n), String(n));
const yesNo = [choice('yes', 'Yes', 'Sim'), choice('no', 'No', 'Não')];

// Akita's text desk (labs.js) reports { mode, source, x, y, heading, acc, pc, phase, halted,
// last, lit }: the loaded program, Tico's square and nose, the CPU, the last instruction and
// how many squares the screen has lit. Tico starts on column 4,
// row 4, nose to the right, with that square already lit.
const synonyms = { FD: 'FORWARD', AVANCE: 'FORWARD', RT: 'RIGHT', DIREITA: 'RIGHT', LT: 'LEFT', ESQUERDA: 'LEFT', REPITA: 'REPEAT', SINAL: 'SIGNAL' };
// A program as Akita's compiler reads it, in English words: “avance 2” and “FORWARD 2” are the same.
export const words = source => source.split('\n').flatMap(row => [...row.split(';')[0].matchAll(/\[|\]|[^\s[\]]+/g)]
  .map(match => synonyms[match[0].toUpperCase()] ?? match[0].toUpperCase())).join(' ');
const is = (state, program) => words(state.source) === program;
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
      const program = words(state.source);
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
const nose = {
  right: choice('right', 'To the right', 'Para a direita'), down: choice('down', 'Down', 'Para baixo'),
  left: choice('left', 'To the left', 'Para a esquerda'), up: choice('up', 'Up', 'Para cima')
};
const facing = ['right', 'down', 'left', 'up'];
const noseNow = state => [`Tico’s nose points ${['to the right', 'down', 'to the left', 'up'][state.heading]}.`,
  `O nariz do Tico aponta ${['para a direita', 'para baixo', 'para a esquerda', 'para cima'][state.heading]}.`];
const review = {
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
      { results: noseNow }),
    lab(['From the start, I turn right twice and walk forward.', 'Da saída, eu viro à direita duas vezes e avanço.'],
      ['Which way do I walk?', 'Para que lado eu ando?'],
      ['Start again, then tap right, right, forward.', 'Recomece e toque direita, direita, avance.'],
      state => state.moves === 'right,right,forward',
      { choices: [nose.left, nose.right, nose.down], results: noseNow }),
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
const step = (speaker, say, task, hint, ok, predict = null) => ({ speaker, say, task, hint, ok, predict });
const predict = (ask, choices, read, results) => ({ ask, choices, read, results });
const windowNow = view => [`The window shows ${view.output ?? 'nothing yet'}.`, `A janela mostra ${view.output ?? 'nada ainda'}.`];
const ticoOn = view => [`Tico is on column ${view.drawing.x}, row ${view.drawing.y}.`, `O Tico está na coluna ${view.drawing.x}, linha ${view.drawing.y}.`];
const drew = (view, input, commands) => view.power && view.drawing?.input === input && view.drawing.done === commands;

const mission = {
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
  review,
  lessons: { turtle, repeat, capstone },
  mission,
  closing: [
    line('Lumi', 'The Glowbox is complete: signal, memory, CPU and screen working together.', 'A Caixa-Luz está completa: sinal, memória, CPU e tela trabalhando juntos.'),
    line('Tico', 'My way back is on the screen. The station can reopen!', 'Meu caminho de volta está na tela. A estação pode reabrir!')
  ],
  // The plan's lesson 21b: the child's own drawing, confirmed by an adult in the guide.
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
