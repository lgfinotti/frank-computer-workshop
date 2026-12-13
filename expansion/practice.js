// The practice of Leandro's copy, drawn around Akita's lessons: the opening scene, the
// moments inside each scene, the “Challenge complete” sign, the story bridges, the
// workbench mission, the closing scene and the optional lock. Everything added to the page
// carries data-expansion, so the tests can set it aside and compare the rest with the original.
import { lessons } from '../lessons.js';
import { Board } from '../board.js';
import { escapeHTML } from '../lab-ui.js';
import { getLanguage, t } from '../i18n.js';
import { chapter1 } from './chapter1.js';
import { chapter2 } from './chapter2.js';
import { chapter3 } from './chapter3.js';
import { Challenge, Mission, Scene, boardView } from './rounds.js';
import { createStore } from './store.js';
import { fill, pick, reactions, ui } from './text.js';

const chapters = [chapter1, chapter2, chapter3];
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
  return `<div class="x-choices">${options.map(option =>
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

// One moment of a scene: the question, the guess, then what the lab showed.
function showMoment(moment, scene, data) {
  const speaker = data.speaker;
  if (scene.finished) {
    moment.innerHTML = speech(speaker, say(ui.allDone)) +
      `<button type="button" class="text-button" data-x-restart>${say(ui.restart)}</button>`;
    return;
  }
  const { round } = scene;
  const count = `<p class="x-count">${say(ui.roundOf, { now: Math.min(scene.position + 1, scene.queue.length), total: scene.queue.length })}</p>`;
  const guessed = scene.guess && say(ui.guessed, { choice: pick(scene.choices.find(option => option.id === scene.guess).text) });
  if (scene.phase === 'ask') {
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
      `<button type="button" class="button button-primary" data-x-next>${say(ui.next)}</button>`;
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
    if (chapter.review) mountWorkbench(lesson.querySelector('.x-scene'), chapter.review, chapter.review.name, 'append');
  }

  const scene = remember(scenes, entry.id, () => new Scene(data));
  const challenge = remember(challenges, entry.id, () => new Challenge(data.challenge, store.isDone(entry.id)));
  if (store.isDone(entry.id) && !challenge.done) challenge.done = challenge.reached = true;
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

  const drawMoment = () => showMoment(moment, scene, data);
  const extraPart = data.extra ? mountExtra(lab, data.extra, entry, chapter) : null;

  function drawChallenge() {
    asideDone.hidden = !challenge.done;
    if (challenge.done) {
      // With a part after the lesson (chapter 2's fourth light), the way on is at its end.
      challengeBox.innerHTML = `<p class="x-done">✓ ${say(ui.done)}</p>
        <p class="eyebrow">${say(ui.bridge)}</p>${story(data.bridge)}` + (data.extra ? '' : nextLink(entry, chapter));
      extraPart?.show();
      return;
    }
    if (!challenge.reached && challenge.prompt) {
      challengeBox.innerHTML = showPrompt(challenge, data.speaker);
      return;
    }
    if (!challenge.reached || !data.challenge.ask) {
      challengeBox.innerHTML = '';
      return;
    }
    challengeBox.innerHTML = `<p class="eyebrow">${say(ui.challenge)}</p>` +
      speech(data.speaker, say(ui.challengeAsk) + ' <strong>' + say(data.challenge.ask) + '</strong>' +
        (challenge.missed ? ' ' + say(data.hint) : '')) + buttons('challenge', data.challenge.choices);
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
    else if ('xNext' in button.dataset) scene.next();
    else if ('xRestart' in button.dataset) scene.restart();
    else if (button.dataset.xChallenge) {
      challenge.answer(button.dataset.xChallenge);
      finishChallenge();
      drawChallenge();
      challengeBox.querySelector('.x-done, button')?.focus?.();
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

  if (chapter.mission.after === entry.id) mountWorkbench(lab, chapter.mission, 'mission-' + chapter.mission.number, 'afterend', chapter.closing);
  drawMoment();
  drawChallenge();
}

function nextLink(entry, chapter) {
  const next = lessons[lessons.indexOf(entry) + 1];
  return next && chapter.mission.after !== entry.id ? `<a class="button" href="#${next.id}">${say(ui.nextLesson)} →</a>` : '';
}

// A challenge that asks one thing at a time; the page reads data-x-target, like the tests do.
function showPrompt(challenge, speaker) {
  const [text, values] = challenge.prompt;
  return `<p class="eyebrow">${say(ui.challenge)}</p>` +
    `<div data-x-target="${challenge.target ?? ''}">${speech(speaker, '<strong>' + say(text, values) + '</strong>')}</div>`;
}

// A part after the lesson, with its own small board of lights (chapter 2's fourth light,
// the plan's lesson 7b kept inside “Bits”). It shows once the lesson's challenge is done.
function mountExtra(lab, spec, entry, chapter) {
  const id = spec.name;
  const part = remember(extras, id, () => ({
    scene: new Scene(spec), challenge: new Challenge(spec.challenge, store.isDone(id)), bits: spec.lights.map(() => 0)
  }));
  const { scene, challenge, bits } = part;
  lab.insertAdjacentHTML('afterend', `<section class="x-panel x-extra" data-expansion hidden aria-label="${say(spec.title)}">
      <p class="eyebrow">${say(spec.title)}</p>
      <div class="x-board" role="group" aria-label="${say(spec.title)}"></div>
      <div class="x-moment" tabindex="-1" aria-live="polite"></div>
      <div class="x-challenge" aria-live="polite"></div>
    </section>`);
  const section = lab.parentElement.querySelector('.x-extra');
  const board = section.querySelector('.x-board');
  const moment = section.querySelector('.x-moment');
  const challengeBox = section.querySelector('.x-challenge');
  const state = () => {
    const pattern = bits.join('');
    return { pattern, number: bits.reduce((total, bit, index) => total + bit * spec.lights[index], 0) };
  };

  function draw() {
    const { pattern, number } = state();
    board.innerHTML = `<div class="x-choices">${spec.lights.map((weight, index) =>
      `<button type="button" class="button${bits[index] ? ' control-on' : ''}" data-x-light="${index}" aria-pressed="${Boolean(bits[index])}">` +
      `${bits[index] ? '●' : '○'} ${escapeHTML(t('{weight} light', { weight }))}</button>`).join('')}</div>
      <p class="x-signal">${escapeHTML(t('{bits} in binary = {number} in decimal', { bits: pattern, number }))}</p>`;
    showMoment(moment, scene, spec);
    if (challenge.done) {
      challengeBox.innerHTML = `<p class="x-done">✓ ${say(ui.done)}</p>
        <p class="eyebrow">${say(ui.bridge)}</p>${story(spec.bridge)}${nextLink(entry, chapter)}`;
    } else challengeBox.innerHTML = showPrompt(challenge, spec.speaker);
  }

  section.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const { xLight, xChoice } = button.dataset;
    if (xLight !== undefined) {
      bits[xLight] = 1 - bits[xLight];
      const now = state();
      scene.see(now);
      if (challenge.see(now) && !store.isDone(id)) store.complete(id);
    } else if (xChoice) scene.choose(xChoice, state());
    else if ('xNext' in button.dataset) scene.next();
    else if ('xRestart' in button.dataset) scene.restart();
    else return;
    draw();
    const again = xLight !== undefined ? board.querySelector(`[data-x-light="${xLight}"]`) : moment.querySelector('button');
    (again ?? moment).focus({ preventScroll: true });
  });
  draw();
  return { show() { section.hidden = false; } };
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

// A workbench session on that Glowbox: chapter 1's mission, the opening reviews and the
// missions of chapters 2 and 3. The spec says which controls the child gets (chapter 1 used the first five).
function mountWorkbench(anchor, spec, id, where, closing = null) {
  const controls = spec.controls ?? ['lamp', 'power', 'a', 'b', 'rules'];
  const review = !spec.number;
  const title = review ? say(ui.review) : say(ui.mission, { number: spec.number });
  const { board, mission } = remember(missions, id, () => ({ board: missionBoard(spec.start), mission: new Mission(spec, store.isDone(id)) }));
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
      box.innerHTML = review ? `<p class="x-done">✓ ${say(ui.reviewDone)}</p>`
        : `<p class="x-done">✓ ${say(ui.missionDone)}</p><p class="eyebrow">${say(ui.closing)}</p>${story(closing)}`;
      return;
    }
    const { step } = mission;
    const view = boardView(board);
    const toggle = (action, label, on) =>
      `<button type="button" class="button${on ? ' control-on' : ''}" data-x-board="${action}" aria-pressed="${on}">${label}</button>`;
    const has = name => controls.includes(name);
    const pattern = [view.a, view.b, view.c].map(Number).join('');
    box.innerHTML = `<p class="x-count">${say(review ? ui.reviewMoment : ui.missionMoment, { now: mission.position + 1, total: spec.steps.length })}</p>` +
      speech(step.speaker, say(step.say) + ' <strong>' + say(step.task) + '</strong>' + (mission.missed ? ' ' + say(step.hint) : '')) + `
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
        <button type="button" class="button button-primary" data-x-board="show">${say(ui.show)}</button>
      </div>`;
  }

  section.addEventListener('click', event => {
    const action = event.target.closest('button[data-x-board]')?.dataset.xBoard;
    if (!action) return;
    if (action === 'power') board.flipPower();
    const bit = ['a', 'b', 'c'].indexOf(action);
    if (bit >= 0) board.flipBit(bit);
    if (action.startsWith('rule-')) board.setRule(action.slice(5));
    if (action === 'capture') board.capture();
    if (action === 'flash') board.saveToFlash();
    if (action === 'restore') board.restoreFlash();
    if (action === 'show' && mission.show(boardView(board)) && mission.finished) store.complete(id);
    draw();
    const again = box.querySelector(`[data-x-board="${action}"]`);
    (again ?? box).focus({ preventScroll: true });
  });
  draw();
}

// The adult guide: the lock switch, and for chapter lessons what the moments and the check do.
function extendGuide(content) {
  if (!content || content.querySelector('.x-guide')) return;
  const id = location.hash.slice(1);
  const data = chapterOf(id)?.lessons[id];
  content.insertAdjacentHTML('beforeend', `<section class="x-guide" data-expansion>
    ${data ? `<h4>${say(ui.guideRounds)}</h4><p>${say(data.guide)}</p>
      <h4>${say(ui.guideCheck)}</h4><p>${say(data.challenge.checks)}</p>` : ''}
    ${data?.extra ? `<h4>${say(data.extra.title)}</h4><p>${say(data.extra.guide)}</p>
      <p>${say(data.extra.challenge.checks)}</p>` : ''}
    <h4>${say(ui.lockTitle)}</h4>
    <label class="x-lock"><input type="checkbox"${store.locked ? ' checked' : ''}> ${say(ui.lockLabel)}</label>
    <p>${say(ui.lockNote)}</p></section>`);
  content.querySelector('.x-lock input').addEventListener('change', event => {
    store.locked = event.target.checked;
  });
}

const guideContent = document.querySelector('#guide-content');
if (guideContent) {
  new MutationObserver(() => extendGuide(guideContent)).observe(guideContent, { childList: true });
}
