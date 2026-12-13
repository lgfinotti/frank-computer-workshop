// The practice's own small boards, as story-labs.js is for Akita's story labs: chapter 2's
// fourth light and chapter 4's opening review on the same four lights, chapter 4's orders in
// words on a small machine of Akita's (machine.js), Tico's planks and his little grid, and the
// workbench mission on a small Glowbox built with Akita's Board.
import { Board, starterProgram } from './board.js';
import { turtleDrawing } from './drawings.js';
import { escapeHTML } from './lab-ui.js';
import { t } from './i18n.js';
import { formatInstruction, instruction, Machine } from './machine.js';
import { signed } from './moments.js';
import { play } from './sound.js';
import { Challenge, Mission, Scene, boardView } from './rounds.js';
import { bring, buttons, challengeHTML, react, extras, face, missions, nextLink, pick, redoButton, remember, say, showMoment, speech, store, story, tell } from './practice-ui.js';

// A part with its own small board: chapter 2's fourth light and chapter 4's opening review on
// the same four lights, chapter 4's orders in words on a small machine of Akita's
// (machine.js), or Tico's planks in “Skip or go back”. A part after a lesson shows once the lesson's challenge is done; a review is open
// from the start; a detour (the planks) opens when the lesson's moment asks for it.
export function mountExtra(anchor, spec, { entry = null, chapter = null, where = 'afterend', open = false, onChange = null } = {}) {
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
  const html = `<section class="practice-panel practice-extra${open ? ' practice-review' : ''}" data-practice data-practice-part="${id}"${open ? '' : ' hidden'} aria-label="${say(spec.title)}">
      <p class="eyebrow">${say(spec.title)}</p>
      <div class="practice-board" role="group" aria-label="${say(spec.title)}"></div>
      <div class="practice-moment" tabindex="-1" aria-live="polite"></div>
      <div class="practice-challenge" aria-live="polite"></div>
    </section>`;
  anchor.insertAdjacentHTML(where === 'append' ? 'beforeend' : 'afterend', html);
  const section = (where === 'append' ? anchor : anchor.parentElement).querySelector(`[data-practice-part="${id}"]`);
  const board = section.querySelector('.practice-board');
  const moment = section.querySelector('.practice-moment');
  const challengeBox = section.querySelector('.practice-challenge');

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
    board.innerHTML = `<ol class="practice-orders">${lines.map(([op, value], index) =>
      `<li${index === line ? ' aria-current="step"' : ''}><code>${escapeHTML(formatInstruction(instruction(op, value ?? undefined)))}</code></li>`).join('')}</ol>
      <p class="practice-signal">${t('Accumulator')}: <strong>${machine.acc}</strong> · ${t('Output')}: <strong>${machine.out}</strong></p>
      <div class="practice-choices"><button type="button" class="button" data-practice-run${line >= lines.length || waitsForGuess() ? ' disabled' : ''}>${tell('Carry out the next order')}</button>
        <button type="button" class="button" data-practice-again>${tell('Start from the top')}</button></div>`;
  }

  function drawPlanks() {
    const [low, high] = spec.planks;
    const { position } = part;
    const cells = Array.from({ length: high - low + 1 }, (_, index) => low + index).map(n =>
      `<li class="practice-plank${n === 0 ? ' practice-zero' : ''}"${n === position ? ' aria-current="true"' : ''}>` +
      `${n === position ? face('Tico') : ''}<span>${signed(n)}</span></li>`).join('');
    const stop = waitsForGuess();
    board.innerHTML = `<ol class="practice-planks">${cells}</ol>
      <p class="practice-signal">${tell('Tico is on {number}.', { number: signed(position) })}</p>
      <div class="practice-choices"><button type="button" class="button" data-practice-step="back"${position <= low || stop ? ' disabled' : ''}>${tell('One step back')}</button>
        <button type="button" class="button" data-practice-step="forward"${position >= high || stop ? ' disabled' : ''}>${tell('One step forward')}</button>
        <button type="button" class="button" data-practice-again>${tell('Start from the top')}</button></div>`;
  }

  // Tico on a small grid, his nose an arrow; forward stops at the edge.
  function drawGrid() {
    const { x, y, heading, moves } = part.tico;
    const { columns, rows } = spec.grid;
    const arrow = ['→', '↓', '←', '↑'][heading];
    const cells = Array.from({ length: columns * rows }, (_, index) => {
      const here = index % columns === x && Math.floor(index / columns) === y;
      return `<li class="practice-cell"${here ? ' aria-current="true"' : ''}>${here ? face('Tico') + `<span class="practice-nose">${arrow}</span>` : ''}</li>`;
    }).join('');
    const said = { forward: 'Forward', right: 'Turn right', left: 'Turn left' };
    const full = moves.length >= 6;
    board.innerHTML = `<ol class="practice-grid" style="--columns: ${columns}">${cells}</ol>
      <p class="practice-signal">${moves.length ? tell('Orders: {list}', { list: moves.map(move => t(said[move])).join(', ') }) : tell('No orders yet')}</p>
      <div class="practice-choices">${['forward', 'right', 'left'].map(move =>
        `<button type="button" class="button" data-practice-move="${move}"${full ? ' disabled' : ''}>${tell(said[move])}</button>`).join('')}
        <button type="button" class="button" data-practice-again>${tell('Start from the top')}</button></div>`;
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
    board.innerHTML = `<div class="practice-choices">${spec.lights.map((weight, index) =>
      `<button type="button" class="button${bits[index] ? ' control-on' : ''}" data-practice-light="${index}" aria-pressed="${Boolean(bits[index])}">` +
      `${bits[index] ? '●' : '○'} ${escapeHTML(t('{weight} light', { weight }))}</button>`).join('')}</div>
      <p class="practice-signal">${escapeHTML(t('{bits} in binary = {number} in decimal', { bits: pattern, number }))}</p>`;
  }

  // The challenge comes after the moments, as in the lesson.
  const ready = () => scene.finished || challenge?.done || store.isDone(id);
  function check(now) {
    if (ready() && challenge?.see(now) && !store.isDone(id)) store.complete(id);
  }

  function draw() {
    if (orders || path || grid) {
      load();
      check(state());
      if (orders) drawOrders();
      else if (path) drawPlanks();
      else drawGrid();
    } else drawLights();
    showMoment(moment, scene, spec, null, Boolean(challenge));
    if (!challenge) {
      if (scene.finished && !store.isDone(id)) store.complete(id);
      // A detour (chapter 4's planks) ends with its way back to the lesson.
      challengeBox.innerHTML = !scene.finished ? '' : spec.back ? story(spec.back) : `<p class="practice-done">✓ ${tell('Review complete')}</p>`;
    } else if (challenge.done) {
      challengeBox.innerHTML = `<p class="practice-done">✓ ${tell('Challenge complete')}</p>
        <p class="eyebrow">${tell('Right after, at the station')}</p>${story(spec.bridge)}${entry ? nextLink(entry, chapter) : ''}
        <div class="practice-choices">${redoButton()}</div>`;
    } else challengeBox.innerHTML = ready() ? challengeHTML(challenge, spec) : '';
  }

  section.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const { practiceLight, practiceChoice, practiceChallenge, practiceStep, practiceMove } = button.dataset;
    const changes = practiceLight !== undefined || practiceStep !== undefined || practiceMove !== undefined || 'practiceRun' in button.dataset || 'practiceAgain' in button.dataset;
    if (practiceLight !== undefined) bits[practiceLight] = 1 - bits[practiceLight];
    else if (practiceMove !== undefined) move(practiceMove);
    else if (practiceStep !== undefined) {
      part.position += practiceStep === 'back' ? -1 : 1;
      part[practiceStep]++;
    }
    else if ('practiceRun' in button.dataset) part.machine.stepInstruction();
    else if ('practiceAgain' in button.dataset) part.key = null;
    else if (practiceChoice) scene.choose(practiceChoice, state());
    else if ('practiceNext' in button.dataset) scene.next();
    else if ('practicePass' in button.dataset) scene.pass();
    else if ('practiceSkip' in button.dataset) scene.skipToChallenge();
    else if ('practiceRestart' in button.dataset) scene.restart();
    else if (practiceChallenge) {
      challenge.answer(practiceChallenge);
      if (challenge.done && !store.isDone(id)) store.complete(id);
    } else if ('practiceRedo' in button.dataset) {
      // Straight to the challenge again; the moments can still be started over.
      challenge = part.challenge = new Challenge(spec.challenge);
      if (!scene.finished) scene.position = scene.queue.length;
      part.key = null;
    } else return;
    load();
    const phase = scene.phase;
    const finished = scene.finished;
    if (changes) {
      const now = state();
      scene.see(now);
      check(now);
    } else if (scene.finished && !finished) check(state());
    draw();
    if (changes && phase !== scene.phase) bring(moment);
    if (scene.finished && !finished) bring(challengeBox);
    const again = practiceLight !== undefined ? board.querySelector(`[data-practice-light="${practiceLight}"]`)
      : practiceStep !== undefined ? board.querySelector(`[data-practice-step="${practiceStep}"]:not([disabled])`) ?? board.querySelector('[data-practice-again]')
      : changes ? board.querySelector('[data-practice-run]:not([disabled])') ?? board.querySelector('[data-practice-again]')
        : practiceChallenge ? challengeBox.querySelector('.practice-done, button') : moment.querySelector('button:not([data-practice-restart])');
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
      (moment.querySelector('button:not([data-practice-restart])') ?? moment).focus({ preventScroll: true });
    },
    finished: () => scene.finished,
    section,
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
export function mountWorkbench(anchor, spec, id, where, closing = null, free = null) {
  const controls = spec.controls ?? ['lamp', 'power', 'a', 'b', 'rules'];
  const review = !spec.number;
  const title = review ? tell('Opening review') : tell('Workbench mission {number}', { number: spec.number });
  const kept = remember(missions, id, () => ({ board: missionBoard(spec.start), mission: new Mission(spec, store.isDone(id)) }));
  let { board, mission } = kept;
  const html = `<section class="practice-panel practice-mission${review ? ' practice-review' : ''}" data-practice aria-label="${title}">
      <p class="eyebrow">${title}</p>
      ${story(spec.intro)}
      <div class="practice-step" tabindex="-1" aria-live="polite"></div>
    </section>`;
  if (where === 'append') anchor.insertAdjacentHTML('beforeend', html);
  else anchor.insertAdjacentHTML('afterend', html);
  const section = review ? anchor.querySelector('.practice-review') : anchor.parentElement.querySelector('.practice-mission:not(.practice-review)');
  const box = section.querySelector('.practice-step');

  function draw() {
    if (mission.finished) {
      box.innerHTML = (review ? `<p class="practice-done">✓ ${tell('Review complete')}</p>`
        : `<p class="practice-done">✓ ${tell('Mission complete')}</p><p class="eyebrow">${tell('The station tonight')}</p>${story(closing)}`) +
        // After the chapter, its part goes on the child's own Glowbox, Akita's workbench.
        `<div class="practice-choices">${review ? '' : `<a class="button button-primary" href="#build" data-practice-bench>${tell('Fit the part on your Glowbox →')}</a>`}` +
        `<button type="button" class="button" data-practice-board="redo">${tell('Do it again')}</button></div>` +
        (free ? freeHTML(free) : '');
      return;
    }
    const { step } = mission;
    const view = boardView(board);
    const count = `<p class="practice-count">${tell(review ? 'Review {now} of {total}' : 'Mission {now} of {total}', { now: mission.position + 1, total: spec.steps.length })}</p>`;
    if (mission.result) {
      const { match } = mission.result;
      box.innerHTML = count + `<p class="practice-guess">${guessedText(step)}</p>` +
        speech(step.speaker, react(step.speaker, match, mission.position) + ' ' + say(step.predict.results(view))) +
        `<button type="button" class="button button-primary" data-practice-board="next">${tell('Next')}</button>`;
      return;
    }
    const toggle = (action, label, on) =>
      `<button type="button" class="button${on ? ' control-on' : ''}" data-practice-board="${action}" aria-pressed="${on}">${label}</button>`;
    const has = name => controls.includes(name);
    const pattern = [view.a, view.b, view.c].map(Number).join('');
    const cpu = view.cpu;
    const talkPart = mission.waiting
      ? speech(step.speaker, say(step.say) + ' <strong>' + say(step.predict.ask) + '</strong>') +
        `<p class="practice-label">${tell('Your guess')}</p>` + buttons('mission', step.predict.choices)
      : speech(step.speaker, say(step.say) + ' <strong>' + say(step.task) + '</strong>' + (mission.missed ? ' ' + say(step.hint) : '')) +
        (step.predict ? `<p class="practice-guess">${guessedText(step)}</p>` : '');
    box.innerHTML = count + talkPart + `
      <div class="practice-board">
        ${has('lamp') ? `<p class="practice-lamp${view.lamp ? ' practice-lamp-on' : ''}"><span class="lamp-gem${view.lamp ? ' glowing' : ''}" aria-hidden="true">✦</span>
          ${tell('Lamp')}: <strong>${tell(view.lamp ? 'shining' : 'dark')}</strong></p>` : ''}
        ${has('signal') ? `<p class="practice-signal">${tell('Signal')}: <strong>${pattern} = ${view.signal}</strong></p>` : ''}
        <div class="practice-choices">${has('power') ? toggle('power', tell('Power'), view.power) : ''}${['a', 'b', 'c'].filter(has).map(key =>
          toggle(key, key.toUpperCase(), view[key])).join('')}</div>
        ${has('memory') ? `<p class="practice-signal">${t('Working RAM')}: <strong>${view.ram ?? '—'}</strong> · ${t('Previous saved signal')}: <strong>${view.flash ?? '—'}</strong></p>
          <div class="practice-choices" role="group" aria-label="${t('Memory drawer')}">${drawer.map(([action, label]) =>
            `<button type="button" class="button" data-practice-board="${action}">${t(label)}</button>`).join('')}</div>` : ''}
        ${has('rules') ? `<div class="practice-choices" role="group" aria-label="${tell('Lamp rule')}">${Object.entries(rules).map(([key, label]) =>
          toggle('rule-' + key, t(label), view.rule === key)).join('')}</div>` : ''}
        ${has('drawing') ? drawingHTML(board, view) : ''}
        ${has('cpu') ? `<p class="practice-signal">${t('Accumulator')}: <strong>${cpu?.acc ?? '—'}</strong> · ${t('CPU output')}: <strong>${view.output ?? '—'}</strong></p>
          <p class="practice-signal">${t('Next instruction')}: <strong>${cpu && !cpu.halted ? escapeHTML(formatInstruction(board.cpu.current ?? board.cpu.program[board.cpu.pc])) : '—'}</strong> ·
            ${escapeHTML(t('Next phase: {phase}', { phase: t(cpu?.phase ?? 'Fetch') }))}</p>
          <div class="practice-choices" role="group" aria-label="${t('Clock & CPU')}">${cpuButtons.map(([action, label]) =>
            `<button type="button" class="button" data-practice-board="${action}">${t(label)}</button>`).join('')}</div>` : ''}
        ${mission.waiting ? '' : `<button type="button" class="button button-primary" data-practice-board="show">${tell('Ready, check it')}</button>`}
      </div>`;
  }

  function guessedText(step) {
    return tell('Your guess: {choice}', { choice: pick(step.predict.choices.find(option => option.id === mission.guess).text) });
  }

  section.addEventListener('click', event => {
    const guess = event.target.closest('button[data-practice-mission]')?.dataset.practiceMission;
    if (guess) {
      mission.choose(guess);
      draw();
      (box.querySelector('[data-practice-board]') ?? box).focus({ preventScroll: true });
      return;
    }
    const action = event.target.closest('button[data-practice-board]')?.dataset.practiceBoard;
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
    if (action === 'phase') board.stepCPUPhase();
    if (action === 'clock') { board.stepCPU(); play('tick'); }
    if (action === 'draw-load') board.loadDrawing(starterProgram());
    if (action === 'draw-command') board.stepDrawing(true);
    if (action === 'show' && mission.show(boardView(board)) && mission.finished) store.complete(id);
    if (action === 'next' && mission.next() && mission.finished) store.complete(id);
    draw();
    const again = box.querySelector(`[data-practice-board="${action}"]`);
    (again ?? box).focus({ preventScroll: true });
  });
  // The free project waits for a grown-up, who confirms it in the guide.
  if (free) document.addEventListener('practice-free', function redraw() {
    if (!section.isConnected) document.removeEventListener('practice-free', redraw);
    else draw();
  });
  draw();
  return { section };
}

// Akita's drawing screen: his starting drawing uses the number in the CPU's window.
function drawingHTML(board, view) {
  const { drawing } = view;
  return `<div class="practice-drawing">${board.drawing ? turtleDrawing(board.drawing, null, true) : ''}</div>
    <p class="practice-signal">${drawing ? tell('Tico on the drawing: column {x}, row {y}', { x: drawing.x, y: drawing.y }) : escapeHTML(t('Waiting for a CPU output'))}</p>
    <p class="practice-signal"><code>${escapeHTML(starterProgram().replace(/\n/g, ' · '))}</code></p>
    <div class="practice-choices" role="group" aria-label="${t('Drawing screen')}">${drawingButtons.map(([action, label]) =>
      `<button type="button" class="button" data-practice-board="${action}">${t(label)}</button>`).join('')}</div>`;
}

// The free project, after the closing: the child's letter on the station's map.
function freeHTML(free) {
  const confirmed = store.isDone(free.name);
  return `<div class="practice-free" data-practice-free><p class="eyebrow">${say(free.title)}</p>${story(free.lines)}
    <p class="${confirmed ? 'practice-done' : 'practice-count'}">${confirmed ? '✓ ' + say(free.confirmed) : say(free.waiting)}</p></div>`;
}
