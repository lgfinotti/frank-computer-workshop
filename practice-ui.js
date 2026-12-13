// What the practice pages share, as lab-ui.js is for Akita's labs: what this browser remembers,
// the words (stories as [English, Portuguese] pairs, page words through t()), a character's
// speech, the guess buttons and one moment of a scene. Everything the practice adds to the page
// carries data-practice, so the tests can set it aside and compare the rest with the original.
import { lessons } from './lessons.js';
import { escapeHTML } from './lab-ui.js';
import { getLanguage, t } from './i18n.js';
import { chapters, reactions } from './moments.js';
import { arranged, createStore } from './rounds.js';

export const speakers = { Lumi: 'Lumi the firefly', Tico: 'Tico the turtle', Nori: 'Nori the otter' };
let browserStorage;

try { browserStorage = window.localStorage; } catch { /* Practice still works for this visit. */ }
export const store = createStore(browserStorage);
export const scenes = new Map();
export const challenges = new Map();
export const missions = new Map();
export const extras = new Map();

// The stories are pairs, [English, Portuguese], as in lessons.js; the words of the page go
// through Akita's t(), with their Portuguese in the table of i18n.js.
export const pick = pair => pair[Number(getLanguage() === 'pt-BR')];
export const fill = (text, values) => text.replace(/\{(\w+)\}/g, (token, key) => values[key] ?? token);
export const say = (pair, values = {}) => escapeHTML(fill(pick(pair), values));
export const tell = (message, values = {}) => escapeHTML(t(message, values));
export const chapterOf = id => chapters.find(chapter => chapter.lessons[id]);
export const nameOf = id => lessons.find(item => item.id === id).localize(getLanguage()).name;

export function remember(map, id, make) {
  if (!map.has(id)) map.set(id, make());
  return map.get(id);
}

export function face(speaker) {
  return `<svg viewBox="0 0 80 80" aria-hidden="true"><use href="./assets/crew.svg#${speaker.toLowerCase()}"/></svg>`;
}

export function speech(speaker, html) {
  return `<div class="practice-line">${face(speaker)}<div><span class="mission-speaker">${t(speakers[speaker])}</span>
    <p>${html}</p></div></div>`;
}
export const story = lines => lines.map(({ speaker, text }) => speech(speaker, say(text))).join('');

export function buttons(kind, options) {
  // Lumi's “do you already know?” keeps its order; every guess gets the arranged one.
  const shown = kind === 'way' ? options : arranged(options);
  return `<div class="practice-choices">${shown.map(option =>
    `<button type="button" class="button" data-practice-${kind}="${option.id}">${say(option.text)}</button>`).join('')}</div>`;
}

// One moment of a scene: the question, the guess, then what the lab showed. `wait` is what
// the speaker says while Tico's planks (chapter 4's detour) are open below. A moment the child
// cannot set up on the lab gets the lesson's hint and a way past it.
// `skip` offers the child who already knows a way straight to the challenge (lesson moments only).
export function showMoment(moment, scene, data, wait = null, skip = false) {
  const speaker = data.speaker;
  if (scene.finished) {
    moment.innerHTML = speech(speaker, tell('That was every moment of this scene. The challenge is waiting.')) +
      `<button type="button" class="text-button" data-practice-restart>${tell('Play the moments again')}</button>`;
    return;
  }
  const { round } = scene;
  // Once a moment is behind, the child can start the scene over at any time.
  const over = scene.position > 0 ? ` <button type="button" class="text-button" data-practice-restart>${tell('Start the moments over')}</button>` : '';
  const count = `<p class="practice-count">${tell('Moment {now} of {total}', { now: Math.min(scene.position + 1, scene.queue.length), total: scene.queue.length })}${over}</p>`;
  const guessed = scene.guess && tell('Your guess: {choice}', { choice: pick(scene.choices.find(option => option.id === scene.guess).text) });
  if (scene.forking) {
    const { fork } = round;
    moment.innerHTML = count + (scene.inviting ? story(fork.invite.lines) + buttons('way', fork.invite.choices)
      : story(fork.lines) + speech(speaker, '<strong>' + say(fork.ask) + '</strong>') + buttons('way', fork.choices));
  } else if (scene.phase === 'ask' && wait) {
    moment.innerHTML = count + speech(speaker, say(wait));
  } else if (scene.phase === 'ask') {
    moment.innerHTML = count + speech(speaker, say(round.say) + ' <strong>' + say(round.ask) + '</strong>') +
      `<p class="practice-label">${tell('Your guess')}</p>` + buttons('choice', scene.choices) +
      (skip && scene.position === 0 ? `<button type="button" class="text-button" data-practice-skip>${tell('I already know: on to the challenge')}</button>` : '');
  } else if (scene.phase === 'test') {
    moment.innerHTML = count + speech(speaker, say(round.say) + ' <strong>' + say(round.ask) + '</strong>') +
      `<p class="practice-guess">${guessed}</p><p class="practice-task">${say(round.set)} ${tell('Now test it in the lab below.')}</p>` +
      (scene.stuck ? (data.hint ? speech(speaker, say(data.hint)) : '') +
        `<button type="button" class="button" data-practice-pass>${tell('Skip this moment')}</button>` : '');
  } else {
    const { actual, match, again } = scene.result;
    const shown = !scene.inLab ? say(round.explain)
      : say(round.results ? round.results(scene.seen) : data.results[actual]);
    const extra = !match && scene.inLab ? ' ' + say(data.hint) : '';
    moment.innerHTML = count + `<p class="practice-guess">${guessed}</p>` +
      speech(speaker, react(speaker, match, scene.position) + ' ' + shown + extra) +
      (again ? `<p class="practice-count">${tell('That one comes back later.')}</p>` : '') +
      (wait ? speech(speaker, say(wait)) : `<button type="button" class="button button-primary" data-practice-next>${tell('Next')}</button>`);
  }
}

// The new moment or the challenge comes into view, gently unless the child asked for less motion.
export const bring = (element, block = 'nearest') => element.scrollIntoView?.({ block,
  behavior: globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });

// Each character has three reactions for each case, taken in turn.
export const react = (speaker, match, turn) => say(reactions[speaker][match ? 'match' : 'differ'][turn % 3]);

export const redoButton = () => `<button type="button" class="button" data-practice-redo>${tell('Do it again')}</button>`;

export function nextLink(entry, chapter) {
  const next = lessons[lessons.indexOf(entry) + 1];
  return next && chapter.mission.after !== entry.id ? `<a class="button" href="#${next.id}">${tell('On to the next lesson')} →</a>` : '';
}

// What the challenge box shows while the challenge is open: what to do, then the question.
export function challengeHTML(challenge, spec) {
  if (!challenge.reached && challenge.prompt) return showPrompt(challenge, spec.speaker);
  if (!challenge.reached || !spec.challenge.ask) return '';
  return `<p class="eyebrow">${tell('Challenge')}</p>` +
    speech(spec.speaker, (spec.challenge.lead ? say(spec.challenge.lead) : tell('You did it in the lab. One last question:')) + ' <strong>' + say(spec.challenge.ask) + '</strong>' +
      (challenge.missed ? ' ' + say(spec.hint) : '')) + buttons('challenge', spec.challenge.choices);
}

// A challenge that asks one thing at a time; the page reads data-practice-target, like the tests do.
export function showPrompt(challenge, speaker) {
  const [text, values] = challenge.prompt;
  return `<p class="eyebrow">${tell('Challenge')}</p>` +
    `<div data-practice-target="${challenge.target ?? ''}">${speech(speaker, '<strong>' + say(text, values) + '</strong>')}</div>`;
}
