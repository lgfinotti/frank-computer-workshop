// The practice of Leandro's copy, drawn around Akita's lessons: the opening scene, the
// moments inside each scene, the “Challenge complete” sign, the story bridges, the
// workbench mission, the closing scene and the optional lock. Everything added to the page
// carries data-expansion, so the tests can set it aside and compare the rest with the original.
import { lessons } from '../lessons.js';
import { Board, starterProgram } from '../board.js';
import { turtleDrawing } from '../drawings.js';
import { escapeHTML } from '../lab-ui.js';
import { getLanguage, t } from '../i18n.js';
import { formatInstruction, instruction, Machine } from '../machine.js';
import { chapter1 } from './chapter1.js';
import { chapter2 } from './chapter2.js';
import { chapter3 } from './chapter3.js';
import { chapter4 } from './chapter4.js';
import { chapter5 } from './chapter5.js';
import { Challenge, Mission, Scene, arranged, boardView, stepCPUPhase } from './rounds.js';
import { createStore } from './store.js';
import { fill, pick, reactions, ui } from './text.js';

const chapters = [chapter1, chapter2, chapter3, chapter4, chapter5];
const speakers = { Lumi: 'Lumi the firefly', Tico: 'Tico the turtle', Nori: 'Nori the otter' };
let browserStorage;
try { browserStorage = window.localStorage; } catch { /* Practice still works for this visit. */ }
const store = createStore(browserStorage);
const scenes = new Map();
const challenges = new Map();
const missions = new Map();
const extras = new Map();

const say = (pair, values = {}) => escapeHTML(fill(pick(pair), values));
const chapterOf = id => chapters.find(chapter => chapter.lessons[id]);
const nameOf = id => lessons.find(item => item.id === id).localize(getLanguage()).name;

function remember(map, id, make) {
  if (!map.has(id)) map.set(id, make());
  return map.get(id);
}

function face(speaker) {
  return `<svg viewBox="0 0 80 80" aria-hidden="true"><use href="./assets/crew.svg#${speaker.toLowerCase()}"/></svg>`;
}

function speech(speaker, html) {
  return `<div class="x-line">${face(speaker)}<div><span class="mission-speaker">${t(speakers[speaker])}</span>
    <p>${html}</p></div></div>`;
}

const story = lines => lines.map(({ speaker, text }) => speech(speaker, say(text))).join('');

function buttons(kind, options) {
  // Lumi's “do you already know?” keeps its order; every guess gets the arranged one.
  const shown = kind === 'way' ? options : arranged(options);
  return `<div class="x-choices">${shown.map(option =>
    `<button type="button" class="button" data-x-${kind}="${option.id}">${say(option.text)}</button>`).join('')}</div>`;
}

function link(stylesheet) {
  if (document.querySelector('link[data-expansion]')) return;
  document.head.insertAdjacentHTML('beforeend',
    `<link rel="stylesheet" href="${new URL(stylesheet, import.meta.url)}" data-expansion>`);
}

// Lock mode: the lesson after a checked challenge opens only once it is complete.
function blockedBy(entry) {
  const previous = lessons[lessons.indexOf(entry) - 1];
  if (!store.locked || !previous || !chapterOf(previous.id)) return null;
  return store.isDone(previous.id) ? null : previous;
}

// One moment of a scene: the question, the guess, then what the lab showed. `wait` is what
// the speaker says while Tico's planks (chapter 4's detour) are open below.
function showMoment(moment, scene, data, wait = null) {
  const speaker = data.speaker;
  if (scene.finished) {
    moment.innerHTML = speech(speaker, say(ui.allDone)) +
      `<button type="button" class="text-button" data-x-restart>${say(ui.restart)}</button>`;
    return;
  }
  const { round } = scene;
  // Once a moment is behind, the child can start the scene over at any time.
  const over = scene.position > 0 ? ` <button type="button" class="text-button" data-x-restart>${say(ui.restartNow)}</button>` : '';
  const count = `<p class="x-count">${say(ui.roundOf, { now: Math.min(scene.position + 1, scene.queue.length), total: scene.queue.length })}${over}</p>`;
  const guessed = scene.guess && say(ui.guessed, { choice: pick(scene.choices.find(option => option.id === scene.guess).text) });
  if (scene.forking) {
    const { fork } = round;
    moment.innerHTML = count + (scene.inviting ? story(fork.invite.lines) + buttons('way', fork.invite.choices)
      : story(fork.lines) + speech(speaker, '<strong>' + say(fork.ask) + '</strong>') + buttons('way', fork.choices));
  } else if (scene.phase === 'ask' && wait) {
    moment.innerHTML = count + speech(speaker, say(wait));
  } else if (scene.phase === 'ask') {
    moment.innerHTML = count + speech(speaker, say(round.say) + ' <strong>' + say(round.ask) + '</strong>') +
      `<p class="x-label">${say(ui.yourGuess)}</p>` + buttons('choice', scene.choices);
  } else if (scene.phase === 'test') {
    moment.innerHTML = count + speech(speaker, say(round.say) + ' <strong>' + say(round.ask) + '</strong>') +
      `<p class="x-guess">${guessed}</p><p class="x-task">${say(round.set)} ${say(ui.testIt)}</p>`;
  } else {
    const { actual, match, again } = scene.result;
    const shown = !scene.inLab ? say(round.explain)
      : say(round.results ? round.results(scene.seen) : data.results[actual]);
    const extra = !match && scene.inLab ? ' ' + say(data.hint) : '';
    moment.innerHTML = count + `<p class="x-guess">${guessed}</p>` +
      speech(speaker, say(reactions[speaker][match ? 'match' : 'differ']) + ' ' + shown + extra) +
      (again ? `<p class="x-count">${say(ui.again)}</p>` : '') +
      (wait ? speech(speaker, say(wait)) : `<button type="button" class="button button-primary" data-x-next>${say(ui.next)}</button>`);
  }
}

export function mountPractice(lesson, challengeAside, entry) {
  link('./expansion.css');
  const lab = lesson.querySelector('section.lab');
  const blocker = blockedBy(entry);
  if (blocker) {
    lab.hidden = true;
    lab.insertAdjacentHTML('beforebegin', `<section class="x-panel x-locked" data-expansion>
      <p>🔒 ${say(ui.locked, { name: nameOf(blocker.id) })}</p>
      <a class="button button-primary" href="#${blocker.id}">${say(ui.lockedLink, { name: nameOf(blocker.id) })}</a></section>`);
    return;
  }
  const chapter = chapterOf(entry.id);
  if (!chapter) return;
  const data = chapter.lessons[entry.id];
  if (entry.id === chapter.first) {
    lesson.querySelector('.eyebrow').insertAdjacentHTML('beforebegin', `<section class="x-panel x-scene" data-expansion>
      <p class="eyebrow">${say(ui.opening)}</p>${story(chapter.opening)}</section>`);
    const opening = lesson.querySelector('.x-scene');
    // Chapter 4's review is played on Nori's four lights, chapter 5's on Tico's little grid;
    // the others on the Glowbox.
    if (chapter.review?.board) mountExtra(opening, chapter.review, { where: 'append', open: true });
    else if (chapter.review) mountWorkbench(opening, chapter.review, chapter.review.name, 'append');
  }

  const scene = remember(scenes, entry.id, () => new Scene(data));
  let challenge = remember(challenges, entry.id, () => new Challenge(data.challenge, store.isDone(entry.id)));
  if (store.isDone(entry.id) && !challenge.done && !challenge.retry) challenge.done = challenge.reached = true;
  let state = null;

  lab.insertAdjacentHTML('beforebegin', `<section class="x-panel x-practice" data-expansion aria-label="${say(ui.rounds)}">
      <p class="eyebrow">${say(ui.rounds)}</p>
      <div class="x-moment" tabindex="-1" aria-live="polite"></div>
      <div class="x-challenge" aria-live="polite"></div>
    </section>`);
  const panel = lesson.querySelector('.x-practice');
  const moment = panel.querySelector('.x-moment');
  const challengeBox = panel.querySelector('.x-challenge');
  challengeAside.querySelector('h2 + p').insertAdjacentHTML('afterend',
    `<p class="x-done" data-expansion hidden>✓ ${say(ui.done)}</p>`);
  const asideDone = challengeAside.querySelector('.x-done');

  const extraPart = data.extra ? mountExtra(lab, data.extra, { entry, chapter }) : null;
  const detour = data.detour ? mountExtra(lab, data.detour, { onChange: () => drawMoment() }) : null;

  // Tico's planks open at the fork: before the guess for “Not yet” or “Let's walk the planks”,
  // after a missed guess for “Straight to the count”. The moment waits until they are done.
  function detourWait() {
    const fork = scene.round?.fork;
    if (!fork || !detour || !scene.way || scene.forking) return null;
    const opened = fork.opens.includes(scene.way);
    if (!(opened ? scene.phase === 'ask' : scene.phase === 'seen' && !scene.result.match)) return null;
    detour.show();
    return detour.finished() ? null : opened ? fork.wait : fork.help;
  }
  const drawMoment = () => showMoment(moment, scene, data, detourWait());

  function drawChallenge() {
    // The sign stays once the challenge was complete, also while the child does it again.
    asideDone.hidden = !store.isDone(entry.id);
    if (challenge.done) {
      // With a part after the lesson (chapter 2's fourth light), the way on is at its end.
      // A detour (chapter 4's planks) can be opened again from here.
      challengeBox.innerHTML = `<p class="x-done">✓ ${say(ui.done)}</p>
        <p class="eyebrow">${say(ui.bridge)}</p>${story(data.bridge)}` + (data.extra ? '' : nextLink(entry, chapter)) +
        `<div class="x-choices">${redoButton()}${data.detour ? `<button type="button" class="button" data-x-open-detour>${say(ui.openPart, { name: pick(data.detour.title) })}</button>` : ''}</div>`;
      extraPart?.show();
      return;
    }
    challengeBox.innerHTML = challengeHTML(challenge, data);
  }

  function finishChallenge() {
    if (challenge.done && !store.isDone(entry.id)) store.complete(entry.id);
  }

  lab.addEventListener('lab-state', event => {
    state = event.detail;
    const look = () => [scene.phase, challenge.reached, challenge.done, challenge.target].join();
    const before = look();
    scene.see(state);
    challenge.see(state);
    finishChallenge();
    if (before !== look()) {
      drawMoment();
      drawChallenge();
    }
  });

  panel.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.xChoice) scene.choose(button.dataset.xChoice, state);
    else if (button.dataset.xWay) {
      scene.take(button.dataset.xWay);
      drawMoment();
      if (detourWait()) detour.focus();
      else (moment.querySelector('button') ?? moment).focus({ preventScroll: true });
      return;
    }
    else if ('xNext' in button.dataset) scene.next();
    else if ('xRestart' in button.dataset) scene.restart();
    else if (button.dataset.xChallenge) {
      challenge.answer(button.dataset.xChallenge);
      finishChallenge();
      drawChallenge();
      challengeBox.querySelector('.x-done, button')?.focus?.();
      return;
    }
    else if ('xRedo' in button.dataset) {
      // A new try at the challenge (a new case where it has one); what is complete stays complete.
      challenge = new Challenge(data.challenge);
      challenge.retry = true;
      challenges.set(entry.id, challenge);
      drawChallenge();
      challengeBox.focus?.();
      return;
    }
    else if ('xOpenDetour' in button.dataset) {
      detour.open();
      return;
    }
    else return;
    drawMoment();
    (moment.querySelector('button') ?? moment).focus({ preventScroll: true });
  });

  // With the lock on, “Mark complete” waits for the challenge. Unmarking always works.
  const nav = lesson.querySelector('.lesson-nav');
  nav.insertAdjacentHTML('beforeend', `<p class="x-wait" data-expansion role="status"></p>`);
  nav.addEventListener('click', event => {
    const mark = event.target.closest('#mark-complete');
    if (!mark || !store.locked || challenge.done || mark.getAttribute('aria-pressed') === 'true') return;
    event.stopPropagation();
    nav.querySelector('.x-wait').textContent = pick(ui.markWaits);
  }, true);

  if (chapter.mission.after === entry.id) {
    mountWorkbench(lab, chapter.mission, 'mission-' + chapter.mission.number, 'afterend', chapter.closing, chapter.free);
  }
  drawMoment();
  drawChallenge();
}

const redoButton = () => `<button type="button" class="button" data-x-redo>${say(ui.redo)}</button>`;

function nextLink(entry, chapter) {
  const next = lessons[lessons.indexOf(entry) + 1];
  return next && chapter.mission.after !== entry.id ? `<a class="button" href="#${next.id}">${say(ui.nextLesson)} →</a>` : '';
}

// What the challenge box shows while the challenge is open: what to do, then the question.
function challengeHTML(challenge, spec) {
  if (!challenge.reached && challenge.prompt) return showPrompt(challenge, spec.speaker);
  if (!challenge.reached || !spec.challenge.ask) return '';
  return `<p class="eyebrow">${say(ui.challenge)}</p>` +
    speech(spec.speaker, say(spec.challenge.lead ?? ui.challengeAsk) + ' <strong>' + say(spec.challenge.ask) + '</strong>' +
      (challenge.missed ? ' ' + say(spec.hint) : '')) + buttons('challenge', spec.challenge.choices);
}

// A challenge that asks one thing at a time; the page reads data-x-target, like the tests do.
function showPrompt(challenge, speaker) {
  const [text, values] = challenge.prompt;
  return `<p class="eyebrow">${say(ui.challenge)}</p>` +
    `<div data-x-target="${challenge.target ?? ''}">${speech(speaker, '<strong>' + say(text, values) + '</strong>')}</div>`;
}

// A part with its own small board: chapter 2's fourth light (the plan's lesson 7b, kept
// inside “Bits”) and chapter 4's opening review on the same four lights, or chapter 4's
// orders in words (the plan's lesson 14b, kept inside “Give Tico directions”), a small
// machine of Akita's (machine.js) that runs orders one at a time, or Tico's planks in “Skip or
// go back”. A part after a lesson shows once the lesson's challenge is done; a review is open
// from the start; a detour (the planks) opens when the lesson's moment asks for it.
function mountExtra(anchor, spec, { entry = null, chapter = null, where = 'afterend', open = false, onChange = null } = {}) {
  const id = spec.name;
  const part = remember(extras, id, () => ({
    scene: new Scene(spec), challenge: spec.challenge ? new Challenge(spec.challenge, store.isDone(id)) : null,
    bits: (spec.lights ?? []).map(() => 0), machine: null, lines: null, key: null,
    start: null, position: null, back: 0, forward: 0, tico: null
  }));
  const { scene, bits } = part;
  let { challenge } = part;
  // A review has no challenge: once played it stays done, like the mission.
  if (!challenge && store.isDone(id) && !scene.position) scene.position = scene.queue.length;
  const orders = spec.board === 'orders';
  const path = spec.board === 'path';
  const grid = spec.board === 'grid';
  const html = `<section class="x-panel x-extra${open ? ' x-review' : ''}" data-expansion data-x-part="${id}"${open ? '' : ' hidden'} aria-label="${say(spec.title)}">
      <p class="eyebrow">${say(spec.title)}</p>
      <div class="x-board" role="group" aria-label="${say(spec.title)}"></div>
      <div class="x-moment" tabindex="-1" aria-live="polite"></div>
      <div class="x-challenge" aria-live="polite"></div>
    </section>`;
  anchor.insertAdjacentHTML(where === 'append' ? 'beforeend' : 'afterend', html);
  const section = (where === 'append' ? anchor : anchor.parentElement).querySelector(`[data-x-part="${id}"]`);
  const board = section.querySelector('.x-board');
  const moment = section.querySelector('.x-moment');
  const challengeBox = section.querySelector('.x-challenge');

  // The orders on the board: each moment's own list, then the challenge's, run from the top.
  function loadOrders() {
    const key = scene.finished ? 'challenge' : String(scene.position);
    const lines = scene.finished ? spec.challenge.program : scene.round.program;
    if (part.key === key || (!lines && part.machine)) return;
    part.key = key;
    part.lines = lines ?? spec.rounds[0].program;
    part.machine = new Machine([...part.lines.map(([op, value]) => instruction(op, value ?? undefined)), instruction('HALT')]);
  }

  // Tico's planks: each moment starts him on its own plank, the challenge on its own.
  function loadPlanks() {
    const key = scene.finished ? 'challenge' : String(scene.position);
    const start = scene.finished ? spec.challenge?.start : scene.round.start;
    if (part.key === key || (start === undefined && part.position !== null)) return;
    part.key = key;
    part.start = part.position = start ?? spec.rounds[0].start;
    part.back = part.forward = 0;
  }
  // Tico's little grid (chapter 5's review): each moment starts him again in the middle.
  function loadGrid() {
    const key = String(scene.position);
    if (part.key === key && part.tico) return;
    part.key = key;
    part.tico = { x: spec.grid.x, y: spec.grid.y, heading: 0, moves: [] };
  }
  const load = () => orders ? loadOrders() : path ? loadPlanks() : grid ? loadGrid() : null;

  const state = () => {
    if (grid) {
      const { x, y, heading, moves } = part.tico;
      return { x, y, heading, moves: moves.join() };
    }
    if (path) {
      const { start, position, back, forward, key } = part;
      return { program: key === 'challenge' ? 'challenge' : 'moment', start, position, back, forward };
    }
    if (orders) {
      const { machine, lines, key } = part;
      return { program: key === 'challenge' ? 'challenge' : 'moment', line: Math.min(machine.pc, lines.length), acc: machine.acc, out: machine.out };
    }
    const pattern = bits.join('');
    return { pattern, number: bits.reduce((total, bit, index) => total + bit * spec.lights[index], 0) };
  };
  // The challenge's program is predicted before it runs.
  const waitsForGuess = () => challenge?.reached && !challenge.done;

  function drawOrders() {
    const { machine, lines } = part;
    const { line } = state();
    board.innerHTML = `<ol class="x-orders">${lines.map(([op, value], index) =>
      `<li${index === line ? ' aria-current="step"' : ''}><code>${escapeHTML(formatInstruction(instruction(op, value ?? undefined)))}</code></li>`).join('')}</ol>
      <p class="x-signal">${t('Accumulator')}: <strong>${machine.acc}</strong> · ${t('Output')}: <strong>${machine.out}</strong></p>
      <div class="x-choices"><button type="button" class="button" data-x-run${line >= lines.length || waitsForGuess() ? ' disabled' : ''}>${say(ui.runOrder)}</button>
        <button type="button" class="button" data-x-again>${say(ui.startAgain)}</button></div>`;
  }

  function drawPlanks() {
    const [low, high] = spec.planks;
    const { position } = part;
    const signed = n => n < 0 ? '−' + -n : String(n);
    const cells = Array.from({ length: high - low + 1 }, (_, index) => low + index).map(n =>
      `<li class="x-plank${n === 0 ? ' x-zero' : ''}"${n === position ? ' aria-current="true"' : ''}>` +
      `${n === position ? face('Tico') : ''}<span>${signed(n)}</span></li>`).join('');
    const stop = waitsForGuess();
    board.innerHTML = `<ol class="x-planks">${cells}</ol>
      <p class="x-signal">${say(ui.ticoOn, { number: signed(position) })}</p>
      <div class="x-choices"><button type="button" class="button" data-x-step="back"${position <= low || stop ? ' disabled' : ''}>${say(ui.stepBack)}</button>
        <button type="button" class="button" data-x-step="forward"${position >= high || stop ? ' disabled' : ''}>${say(ui.stepForward)}</button>
        <button type="button" class="button" data-x-again>${say(ui.startAgain)}</button></div>`;
  }

  // Tico on a small grid, his nose an arrow; forward stops at the edge.
  function drawGrid() {
    const { x, y, heading, moves } = part.tico;
    const { columns, rows } = spec.grid;
    const arrow = ['→', '↓', '←', '↑'][heading];
    const cells = Array.from({ length: columns * rows }, (_, index) => {
      const here = index % columns === x && Math.floor(index / columns) === y;
      return `<li class="x-cell"${here ? ' aria-current="true"' : ''}>${here ? face('Tico') + `<span class="x-nose">${arrow}</span>` : ''}</li>`;
    }).join('');
    const said = { forward: ui.moveForward, right: ui.moveRight, left: ui.moveLeft };
    const full = moves.length >= 6;
    board.innerHTML = `<ol class="x-grid" style="--columns: ${columns}">${cells}</ol>
      <p class="x-signal">${moves.length ? say(ui.movesSoFar, { list: moves.map(move => pick(said[move])).join(', ') }) : say(ui.noMoves)}</p>
      <div class="x-choices">${['forward', 'right', 'left'].map(move =>
        `<button type="button" class="button" data-x-move="${move}"${full ? ' disabled' : ''}>${say(said[move])}</button>`).join('')}
        <button type="button" class="button" data-x-again>${say(ui.startAgain)}</button></div>`;
  }

  function move(kind) {
    const tico = part.tico;
    tico.moves.push(kind);
    if (kind === 'right') tico.heading = (tico.heading + 1) % 4;
    else if (kind === 'left') tico.heading = (tico.heading + 3) % 4;
    else {
      const [dx, dy] = [[1, 0], [0, 1], [-1, 0], [0, -1]][tico.heading];
      tico.x = Math.min(Math.max(tico.x + dx, 0), spec.grid.columns - 1);
      tico.y = Math.min(Math.max(tico.y + dy, 0), spec.grid.rows - 1);
    }
  }

  function drawLights() {
    const { pattern, number } = state();
    board.innerHTML = `<div class="x-choices">${spec.lights.map((weight, index) =>
      `<button type="button" class="button${bits[index] ? ' control-on' : ''}" data-x-light="${index}" aria-pressed="${Boolean(bits[index])}">` +
      `${bits[index] ? '●' : '○'} ${escapeHTML(t('{weight} light', { weight }))}</button>`).join('')}</div>
      <p class="x-signal">${escapeHTML(t('{bits} in binary = {number} in decimal', { bits: pattern, number }))}</p>`;
  }

  function check(now) {
    if (challenge?.see(now) && !store.isDone(id)) store.complete(id);
  }

  function draw() {
    if (orders || path || grid) {
      load();
      check(state());
      if (orders) drawOrders();
      else if (path) drawPlanks();
      else drawGrid();
    } else drawLights();
    showMoment(moment, scene, spec);
    if (!challenge) {
      if (scene.finished && !store.isDone(id)) store.complete(id);
      // A detour (chapter 4's planks) ends with its way back to the lesson.
      challengeBox.innerHTML = !scene.finished ? '' : spec.back ? story(spec.back) : `<p class="x-done">✓ ${say(ui.reviewDone)}</p>`;
    } else if (challenge.done) {
      challengeBox.innerHTML = `<p class="x-done">✓ ${say(ui.done)}</p>
        <p class="eyebrow">${say(ui.bridge)}</p>${story(spec.bridge)}${entry ? nextLink(entry, chapter) : ''}
        <div class="x-choices">${redoButton()}</div>`;
    } else challengeBox.innerHTML = challengeHTML(challenge, spec);
  }

  section.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const { xLight, xChoice, xChallenge, xStep, xMove } = button.dataset;
    const changes = xLight !== undefined || xStep !== undefined || xMove !== undefined || 'xRun' in button.dataset || 'xAgain' in button.dataset;
    if (xLight !== undefined) bits[xLight] = 1 - bits[xLight];
    else if (xMove !== undefined) move(xMove);
    else if (xStep !== undefined) {
      part.position += xStep === 'back' ? -1 : 1;
      part[xStep]++;
    }
    else if ('xRun' in button.dataset) part.machine.stepInstruction();
    else if ('xAgain' in button.dataset) part.key = null;
    else if (xChoice) scene.choose(xChoice, state());
    else if ('xNext' in button.dataset) scene.next();
    else if ('xRestart' in button.dataset) scene.restart();
    else if (xChallenge) {
      challenge.answer(xChallenge);
      if (challenge.done && !store.isDone(id)) store.complete(id);
    } else if ('xRedo' in button.dataset) {
      // Straight to the challenge again; the moments can still be started over.
      challenge = part.challenge = new Challenge(spec.challenge);
      if (!scene.finished) scene.position = scene.queue.length;
      part.key = null;
    } else return;
    load();
    if (changes) {
      const now = state();
      scene.see(now);
      check(now);
    }
    draw();
    const again = xLight !== undefined ? board.querySelector(`[data-x-light="${xLight}"]`)
      : xStep !== undefined ? board.querySelector(`[data-x-step="${xStep}"]:not([disabled])`) ?? board.querySelector('[data-x-again]')
      : changes ? board.querySelector('[data-x-run]:not([disabled])') ?? board.querySelector('[data-x-again]')
        : xChallenge ? challengeBox.querySelector('.x-done, button') : moment.querySelector('button');
    (again ?? moment).focus({ preventScroll: true });
    onChange?.();
  });
  draw();
  return {
    show() { section.hidden = false; },
    // Opened again after the lesson: from the first moment if it was played to the end.
    open() {
      section.hidden = false;
      if (scene.finished) scene.restart();
      part.key = null;
      draw();
      (moment.querySelector('button') ?? moment).focus({ preventScroll: true });
    },
    finished: () => scene.finished,
    focus() { (section.querySelector('button:not([disabled])') ?? moment).focus({ preventScroll: true }); }
  };
}

// A small Glowbox with the parts the chapter fitted, using Akita's Board for the lamp and
// for the three-bit signal of its switches.
function missionBoard(start = {}) {
  let saved = JSON.stringify({ installed: 2, tested: 2, power: false, rule: 'both', switches: [0, 0, 0], ...start });
  return new Board({ getItem: () => saved, setItem: (_, value) => { saved = value; } });
}

const rules = { both: 'Both A and B', either: 'A or B, or both', dark: 'When A is off' };

// Akita's memory drawer on the workbench (workbench.js), with his own button names.
const drawer = [['capture', 'Capture signal in RAM'], ['flash', 'Save RAM to flash'], ['restore', 'Restore flash into RAM']];
// Akita's clock and CPU on the workbench, with his button names, and the phase step of his CPU lessons.
const cpuButtons = [['load-cpu', 'Load number from RAM'], ['phase', 'Step phase'], ['clock', 'Tap clock once']];
// Akita's drawing screen on the workbench (chapter 5), with his starting drawing and button names.
const drawingButtons = [['draw-load', 'Load from CPU output'], ['draw-command', 'Step a drawing command']];

// A workbench session on that Glowbox: chapter 1's mission, the opening reviews and the
// missions of chapters 2 to 4. The spec says which controls the child gets (chapter 1 used the
// first five). A step with a guess (chapter 4) asks it first and shows what came out after.
function mountWorkbench(anchor, spec, id, where, closing = null, free = null) {
  const controls = spec.controls ?? ['lamp', 'power', 'a', 'b', 'rules'];
  const review = !spec.number;
  const title = review ? say(ui.review) : say(ui.mission, { number: spec.number });
  const kept = remember(missions, id, () => ({ board: missionBoard(spec.start), mission: new Mission(spec, store.isDone(id)) }));
  let { board, mission } = kept;
  const html = `<section class="x-panel x-mission${review ? ' x-review' : ''}" data-expansion aria-label="${title}">
      <p class="eyebrow">${title}</p>
      ${story(spec.intro)}
      <div class="x-step" tabindex="-1" aria-live="polite"></div>
    </section>`;
  if (where === 'append') anchor.insertAdjacentHTML('beforeend', html);
  else anchor.insertAdjacentHTML('afterend', html);
  const section = review ? anchor.querySelector('.x-review') : anchor.parentElement.querySelector('.x-mission:not(.x-review)');
  const box = section.querySelector('.x-step');

  function draw() {
    if (mission.finished) {
      box.innerHTML = (review ? `<p class="x-done">✓ ${say(ui.reviewDone)}</p>`
        : `<p class="x-done">✓ ${say(ui.missionDone)}</p><p class="eyebrow">${say(ui.closing)}</p>${story(closing)}`) +
        `<div class="x-choices"><button type="button" class="button" data-x-board="redo">${say(ui.redo)}</button></div>` +
        (free ? freeHTML(free) : '');
      return;
    }
    const { step } = mission;
    const view = boardView(board);
    const count = `<p class="x-count">${say(review ? ui.reviewMoment : ui.missionMoment, { now: mission.position + 1, total: spec.steps.length })}</p>`;
    if (mission.result) {
      const { match } = mission.result;
      box.innerHTML = count + `<p class="x-guess">${guessedText(step)}</p>` +
        speech(step.speaker, say(reactions[step.speaker][match ? 'match' : 'differ']) + ' ' + say(step.predict.results(view))) +
        `<button type="button" class="button button-primary" data-x-board="next">${say(ui.next)}</button>`;
      return;
    }
    const toggle = (action, label, on) =>
      `<button type="button" class="button${on ? ' control-on' : ''}" data-x-board="${action}" aria-pressed="${on}">${label}</button>`;
    const has = name => controls.includes(name);
    const pattern = [view.a, view.b, view.c].map(Number).join('');
    const cpu = view.cpu;
    const talkPart = mission.waiting
      ? speech(step.speaker, say(step.say) + ' <strong>' + say(step.predict.ask) + '</strong>') +
        `<p class="x-label">${say(ui.yourGuess)}</p>` + buttons('mission', step.predict.choices)
      : speech(step.speaker, say(step.say) + ' <strong>' + say(step.task) + '</strong>' + (mission.missed ? ' ' + say(step.hint) : '')) +
        (step.predict ? `<p class="x-guess">${guessedText(step)}</p>` : '');
    box.innerHTML = count + talkPart + `
      <div class="x-board">
        ${has('lamp') ? `<p class="x-lamp${view.lamp ? ' x-lamp-on' : ''}"><span class="lamp-gem${view.lamp ? ' glowing' : ''}" aria-hidden="true">✦</span>
          ${say(ui.lamp)}: <strong>${say(view.lamp ? ui.lampOn : ui.lampOff)}</strong></p>` : ''}
        ${has('signal') ? `<p class="x-signal">${say(ui.signal)}: <strong>${pattern} = ${view.signal}</strong></p>` : ''}
        <div class="x-choices">${has('power') ? toggle('power', say(ui.power), view.power) : ''}${['a', 'b', 'c'].filter(has).map(key =>
          toggle(key, key.toUpperCase(), view[key])).join('')}</div>
        ${has('memory') ? `<p class="x-signal">${t('Working RAM')}: <strong>${view.ram ?? '—'}</strong> · ${t('Previous saved signal')}: <strong>${view.flash ?? '—'}</strong></p>
          <div class="x-choices" role="group" aria-label="${t('Memory drawer')}">${drawer.map(([action, label]) =>
            `<button type="button" class="button" data-x-board="${action}">${t(label)}</button>`).join('')}</div>` : ''}
        ${has('rules') ? `<div class="x-choices" role="group" aria-label="${say(ui.rule)}">${Object.entries(rules).map(([key, label]) =>
          toggle('rule-' + key, t(label), view.rule === key)).join('')}</div>` : ''}
        ${has('drawing') ? drawingHTML(board, view) : ''}
        ${has('cpu') ? `<p class="x-signal">${t('Accumulator')}: <strong>${cpu?.acc ?? '—'}</strong> · ${t('CPU output')}: <strong>${view.output ?? '—'}</strong></p>
          <p class="x-signal">${t('Next instruction')}: <strong>${cpu && !cpu.halted ? escapeHTML(formatInstruction(board.cpu.current ?? board.cpu.program[board.cpu.pc])) : '—'}</strong> ·
            ${escapeHTML(t('Next phase: {phase}', { phase: t(cpu?.phase ?? 'Fetch') }))}</p>
          <div class="x-choices" role="group" aria-label="${t('Clock & CPU')}">${cpuButtons.map(([action, label]) =>
            `<button type="button" class="button" data-x-board="${action}">${t(label)}</button>`).join('')}</div>` : ''}
        ${mission.waiting ? '' : `<button type="button" class="button button-primary" data-x-board="show">${say(ui.show)}</button>`}
      </div>`;
  }

  function guessedText(step) {
    return say(ui.guessed, { choice: pick(step.predict.choices.find(option => option.id === mission.guess).text) });
  }

  section.addEventListener('click', event => {
    const guess = event.target.closest('button[data-x-mission]')?.dataset.xMission;
    if (guess) {
      mission.choose(guess);
      draw();
      (box.querySelector('[data-x-board]') ?? box).focus({ preventScroll: true });
      return;
    }
    const action = event.target.closest('button[data-x-board]')?.dataset.xBoard;
    if (!action) return;
    if (action === 'redo') {
      // A new Glowbox and the first step again; the mission stays complete.
      board = kept.board = missionBoard(spec.start);
      mission = kept.mission = new Mission(spec);
    }
    if (action === 'power') board.flipPower();
    const bit = ['a', 'b', 'c'].indexOf(action);
    if (bit >= 0) board.flipBit(bit);
    if (action.startsWith('rule-')) board.setRule(action.slice(5));
    if (action === 'capture') board.capture();
    if (action === 'flash') board.saveToFlash();
    if (action === 'restore') board.restoreFlash();
    if (action === 'load-cpu') board.startCPU();
    if (action === 'phase') stepCPUPhase(board);
    if (action === 'clock') board.stepCPU();
    if (action === 'draw-load') board.loadDrawing(starterProgram());
    if (action === 'draw-command') board.stepDrawing(true);
    if (action === 'show' && mission.show(boardView(board)) && mission.finished) store.complete(id);
    if (action === 'next' && mission.next() && mission.finished) store.complete(id);
    draw();
    const again = box.querySelector(`[data-x-board="${action}"]`);
    (again ?? box).focus({ preventScroll: true });
  });
  // The free project waits for a grown-up, who confirms it in the guide.
  if (free) document.addEventListener('x-free', function redraw() {
    if (!section.isConnected) document.removeEventListener('x-free', redraw);
    else draw();
  });
  draw();
}

// Akita's drawing screen: his starting drawing uses the number in the CPU's window.
function drawingHTML(board, view) {
  const { drawing } = view;
  return `<div class="x-drawing">${board.drawing ? turtleDrawing(board.drawing, null, true) : ''}</div>
    <p class="x-signal">${drawing ? say(ui.ticoDrawing, { x: drawing.x, y: drawing.y }) : escapeHTML(t('Waiting for a CPU output'))}</p>
    <p class="x-signal"><code>${escapeHTML(starterProgram().replace(/\n/g, ' · '))}</code></p>
    <div class="x-choices" role="group" aria-label="${t('Drawing screen')}">${drawingButtons.map(([action, label]) =>
      `<button type="button" class="button" data-x-board="${action}">${t(label)}</button>`).join('')}</div>`;
}

// The plan's lesson 21b, after the closing: the child's letter on the station's map.
function freeHTML(free) {
  const confirmed = store.isDone(free.name);
  return `<div class="x-free" data-x-free><p class="eyebrow">${say(free.title)}</p>${story(free.lines)}
    <p class="${confirmed ? 'x-done' : 'x-count'}">${confirmed ? '✓ ' + say(free.confirmed) : say(free.waiting)}</p></div>`;
}

// The adult guide: the lock switch, and for chapter lessons what the moments and the check do.
function extendGuide(content) {
  if (!content || content.querySelector('.x-guide')) return;
  const id = location.hash.slice(1);
  const chapter = chapterOf(id);
  const data = chapter?.lessons[id];
  const part = data?.extra ?? data?.detour;
  const free = chapter?.free && chapter.mission.after === id ? chapter.free : null;
  content.insertAdjacentHTML('beforeend', `<section class="x-guide" data-expansion>
    ${data ? `<h4>${say(ui.guideRounds)}</h4><p>${say(data.guide)}</p>
      <h4>${say(ui.guideCheck)}</h4><p>${say(data.challenge.checks)}</p>` : ''}
    ${part ? `<h4>${say(part.title)}</h4><p>${say(part.guide)}</p>
      ${part.challenge ? `<p>${say(part.challenge.checks)}</p>` : ''}` : ''}
    ${free ? `<h4>${say(free.title)}</h4><p>${say(free.guide)}</p><p class="x-release">${releaseHTML(free)}</p>` : ''}
    <h4>${say(ui.lockTitle)}</h4>
    <label class="x-lock"><input type="checkbox"${store.locked ? ' checked' : ''}> ${say(ui.lockLabel)}</label>
    <p>${say(ui.lockNote)}</p></section>`);
  content.querySelector('.x-lock input').addEventListener('change', event => {
    store.locked = event.target.checked;
  });
  content.querySelector('.x-release')?.addEventListener('click', event => {
    if (!event.target.closest('button[data-x-release]')) return;
    store.complete(free.name);
    event.currentTarget.innerHTML = releaseHTML(free);
    document.dispatchEvent(new CustomEvent('x-free'));
  });
}

const releaseHTML = free => store.isDone(free.name) ? `✓ ${say(free.confirmed)}`
  : `<button type="button" class="button" data-x-release>${say(free.release)}</button>`;

const guideContent = document.querySelector('#guide-content');
if (guideContent) {
  new MutationObserver(() => extendGuide(guideContent)).observe(guideContent, { childList: true });
}
