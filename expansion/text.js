// Words for the practice rounds of Leandro's copy. Like lessons.js, every text is a
// pair: [English, Portuguese]. The story texts live in chapter1.js.
import { getLanguage } from '../i18n.js';

export const pick = pair => pair[getLanguage() === 'pt-BR' ? 1 : 0];

export const ui = {
  rounds: ['At the station', 'Na estação'],
  yourGuess: ['Your guess', 'Seu palpite'],
  testIt: ['Now test it in the lab below.', 'Agora teste no laboratório aqui embaixo.'],
  guessed: ['You guessed: {choice}', 'Você palpitou: {choice}'],
  next: ['Next', 'Seguir'],
  again: ['That one comes back later.', 'Essa volta daqui a pouco.'],
  roundOf: ['Moment {now} of {total}', 'Momento {now} de {total}'],
  allDone: ['That was every moment of this scene. The challenge is waiting.', 'Esses foram todos os momentos da cena. O desafio está esperando.'],
  restart: ['Play the moments again', 'Repetir os momentos'],
  // Training again (Leandro, 13/12/2026): nothing done is taken back.
  restartNow: ['Start the moments over', 'Recomeçar os momentos'],
  redo: ['Do it again', 'Fazer de novo'],
  openPart: ['Open “{name}”', 'Abrir «{name}»'],
  // Chapter 5: Tico's little grid in the opening review, and the drawing screen on the workbench.
  moveForward: ['Forward', 'Avance'],
  moveRight: ['Turn right', 'Vire à direita'],
  moveLeft: ['Turn left', 'Vire à esquerda'],
  movesSoFar: ['Orders: {list}', 'Ordens: {list}'],
  noMoves: ['No orders yet', 'Nenhuma ordem ainda'],
  ticoDrawing: ['Tico on the drawing: column {x}, row {y}', 'Tico no desenho: coluna {x}, linha {y}'],
  challenge: ['Challenge', 'Desafio'],
  challengeAsk: ['You did it in the lab. One last question:', 'Você fez no laboratório. Só mais uma pergunta:'],
  done: ['Challenge complete', 'Desafio cumprido'],
  opening: ['Before we start', 'Antes de começar'],
  bridge: ['Right after, at the station', 'Logo depois, na estação'],
  nextLesson: ['On to the next lesson', 'Para a próxima lição'],
  closing: ['The station tonight', 'A estação hoje à noite'],
  mission: ['Workbench mission {number}', 'Missão de bancada {number}'],
  missionMoment: ['Mission {now} of {total}', 'Missão {now} de {total}'],
  show: ['Ready, check it', 'Pronto, conferir'],
  missionDone: ['Mission complete', 'Missão cumprida'],
  review: ['Opening review', 'Revisão de abertura'],
  reviewMoment: ['Review {now} of {total}', 'Revisão {now} de {total}'],
  reviewDone: ['Review complete', 'Revisão feita'],
  signal: ['Signal', 'Sinal'],
  lamp: ['Lamp', 'Lâmpada'],
  lampOn: ['shining', 'acesa'],
  lampOff: ['dark', 'apagada'],
  power: ['Power', 'Energia'],
  rule: ['Lamp rule', 'Regra da lâmpada'],
  locked: ['This lesson opens when the challenge of “{name}” is complete.', 'Esta lição abre quando o desafio de «{name}» estiver cumprido.'],
  lockedLink: ['Go to “{name}”', 'Ir para «{name}»'],
  markWaits: ['Complete the challenge first. Then you can mark the lesson.', 'Cumpra o desafio primeiro. Depois dá para marcar a lição.'],
  lockTitle: ['Lock mode', 'Modo com trava'],
  lockLabel: ['Open each lesson only after the previous challenge is complete', 'Abrir cada lição só depois do desafio da anterior'],
  lockNote: ['Off by default. When on, “Mark complete” also waits for the challenge. Lessons without a checked challenge stay open.',
    'Desligado no começo. Ligado, o «Marcar como concluída» também espera o desafio. Lições sem desafio conferido continuam livres.'],
  guideRounds: ['Moments at the station', 'Momentos na estação'],
  guideCheck: ['What “Challenge complete” checks', 'O que o «Desafio cumprido» confere'],
  runOrder: ['Carry out the next order', 'Cumprir a próxima ordem'],
  startAgain: ['Start from the top', 'Começar do início'],
  stepBack: ['One step back', 'Um passo para trás'],
  stepForward: ['One step forward', 'Um passo para a frente'],
  ticoOn: ['Tico is on {number}.', 'O Tico está no {number}.']
};

// How each character reacts when the machine shows the result. Never “right” or “wrong”.
export const reactions = {
  Lumi: { match: ['Just like you bet!', 'Bem como você apostou!'], differ: ['Hmm, that’s not what we bet.', 'Hum, não foi o que a gente apostou.'] },
  Tico: { match: ['Exactly what you said.', 'Foi exatamente o que você disse.'], differ: ['Slowly now… the machine did something else.', 'Devagar… a máquina fez outra coisa.'] },
  Nori: { match: ['Checked: it matches your guess!', 'Conferido: bate com o seu palpite!'], differ: ['I checked: it came out different from the guess.', 'Conferi: deu diferente do palpite.'] }
};

export const fill = (text, values) => text.replace(/\{(\w+)\}/g, (token, key) => values[key] ?? token);
