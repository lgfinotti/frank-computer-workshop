// The practice of this copy, called by Akita's lesson page (app.js): the opening scene, the
// moments inside each scene, the “Challenge complete” sign, the story bridges, the workbench
// mission, the closing scene, the optional lock and the notes in the adult guide.
import { lessons } from './lessons.js';
import { t } from './i18n.js';
import { Challenge, Scene } from './rounds.js';
import { chapters } from './moments.js';
import { mountExtra, mountWorkbench } from './practice-boards.js';
import { bring, challengeHTML, challenges, chapterOf, nameOf, nextLink, pick, redoButton, remember, say, scenes, showMoment, store, story, tell } from './practice-ui.js';

// Lock mode: the lesson after a checked challenge opens only once it is complete.
function blockedBy(entry) {
  const previous = lessons[lessons.indexOf(entry) - 1];
  if (!store.locked || !previous || !chapterOf(previous.id)) return null;
  return store.isDone(previous.id) ? null : previous;
}

// Akita's lesson calls this before mounting its lab. It returns true when the lock keeps the
// lesson closed, and then his lab is not mounted.
// `complete` is Akita's own “Mark complete”: a challenge done marks the lesson on the trail.
export function mountPractice(lesson, challengeAside, entry, complete = () => {}) {
  marking = null;
  const lab = lesson.querySelector('section.lab');
  const blocker = blockedBy(entry);
  if (blocker) {
    lab.hidden = true;
    lab.insertAdjacentHTML('beforebegin', `<section class="practice-panel practice-locked" data-practice>
      <p>🔒 ${tell('This lesson opens when the challenge of “{name}” is complete.', { name: nameOf(blocker.id) })}</p>
      <a class="button button-primary" href="#${blocker.id}">${tell('Go to “{name}”', { name: nameOf(blocker.id) })}</a></section>`);
    return true;
  }
  const chapter = chapterOf(entry.id);
  if (!chapter) return;
  const data = chapter.lessons[entry.id];
  // A compact chapter (chapter 1, after Luiz's first try, 13/12/2026) says one line at a time,
  // in one place right above the lab, and lights the one thing to do now.
  const compact = Boolean(chapter.compact);
  const opens = compact && entry.id === chapter.first;
  if (entry.id === chapter.first && !compact) {
    lesson.querySelector('.eyebrow').insertAdjacentHTML('beforebegin', `<section class="practice-panel practice-scene" data-practice>
      <p class="eyebrow">${tell('Before we start')}</p><div class="practice-opening" aria-live="polite"></div></section>`);
    const opening = lesson.querySelector('.practice-scene');
    // Chapter 4's review is played on Nori's four lights, chapter 5's on Tico's little grid;
    // the others on the Glowbox. It waits until the opening is read.
    const review = !chapter.review ? null : chapter.review.board
      ? mountExtra(opening, chapter.review, { where: 'append', open: true })
      : mountWorkbench(opening, chapter.review, chapter.review.name, 'append');
    showOpening(opening.querySelector('.practice-opening'), chapter, review);
  }

  const scene = remember(scenes, entry.id, () => new Scene(data));
  let challenge = remember(challenges, entry.id, () => new Challenge(data.challenge, store.isDone(entry.id)));
  if (store.isDone(entry.id) && !challenge.done && !challenge.retry) challenge.done = challenge.reached = true;
  let state = null;

  lab.insertAdjacentHTML('beforebegin', `<section class="practice-panel practice-moments${compact ? ' practice-compact' : ''}" data-practice aria-label="${tell('At the station')}">
      <p class="eyebrow">${tell('At the station')}</p>${opens ? `
      <div class="practice-scene"><div class="practice-opening" aria-live="polite"></div></div>` : ''}
      <div class="practice-moment" tabindex="-1" aria-live="polite"></div>
      <div class="practice-challenge" aria-live="polite"></div>
    </section>`);
  const panel = lesson.querySelector('.practice-moments');
  const moment = panel.querySelector('.practice-moment');
  const challengeBox = panel.querySelector('.practice-challenge');
  challengeAside.querySelector('h2 + p').insertAdjacentHTML('afterend',
    `<p class="practice-done" data-practice hidden>✓ ${tell('Challenge complete')}</p>`);
  const asideDone = challengeAside.querySelector('.practice-done');

  // In a compact chapter the panel comes to the top of the screen, with the lab right under it.
  const show = element => compact ? bring(panel, 'start') : bring(element);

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
  const drawMoment = () => showMoment(moment, scene, data, detourWait(), true);
  // The challenge comes at the end of the scene, after its moments; it is open from the start
  // once it was complete, and when the child does it again.
  const open = () => scene.finished || challenge.done || challenge.retry || store.isDone(entry.id);

  function drawChallenge() {
    // The sign stays once the challenge was complete, also while the child does it again.
    asideDone.hidden = !store.isDone(entry.id);
    if (challenge.done) {
      // With a part after the lesson (chapter 2's fourth light), the way on is at its end.
      // A detour (chapter 4's planks) can be opened again from here.
      challengeBox.innerHTML = `<p class="practice-done">✓ ${tell('Challenge complete')}</p>
        <p class="eyebrow">${tell('Right after, at the station')}</p>${story(data.bridge)}` + (data.extra ? '' : nextLink(entry, chapter)) +
        `<div class="practice-choices">${redoButton()}${data.detour ? `<button type="button" class="button" data-practice-open-detour>${tell('Open “{name}”', { name: pick(data.detour.title) })}</button>` : ''}</div>`;
      extraPart?.show();
      return;
    }
    challengeBox.innerHTML = open() ? challengeHTML(challenge, data) : '';
  }

  // A challenge done the first time marks the lesson on Akita's trail.
  function finishChallenge() {
    if (!challenge.done || store.isDone(entry.id)) return;
    store.complete(entry.id);
    // After Akita's page has finished drawing the lesson and its “Mark complete”.
    queueMicrotask(complete);
  }


  lab.addEventListener('lab-state', event => {
    state = event.detail;
    const look = () => [scene.phase, scene.stuck, challenge.reached, challenge.done, challenge.target].join();
    const before = look();
    const phase = scene.phase;
    scene.see(state);
    if (open()) challenge.see(state);
    finishChallenge();
    if (before !== look()) {
      drawMoment();
      drawChallenge();
      show(phase !== scene.phase || scene.stuck ? moment : challengeBox);
    }
  });

  panel.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.practiceChoice) scene.choose(button.dataset.practiceChoice, state);
    else if (button.dataset.practiceWay) {
      scene.take(button.dataset.practiceWay);
      drawMoment();
      // A way that skips the moments (chapter 5) opens the challenge at once.
      if (scene.finished) {
        if (state) challenge.see(state);
        finishChallenge();
        drawChallenge();
        show(challengeBox);
      }
      if (detourWait()) detour.focus();
      else (moment.querySelector('button:not([data-practice-restart])') ?? moment).focus({ preventScroll: true });
      return;
    }
    else if ('practiceNext' in button.dataset || 'practicePass' in button.dataset || 'practiceSkip' in button.dataset) {
      if ('practiceNext' in button.dataset) scene.next();
      else if ('practicePass' in button.dataset) scene.pass();
      else scene.skipToChallenge();
      // The last moment opens the challenge, which may already be set up on the lab.
      if (scene.finished && state) challenge.see(state);
      finishChallenge();
      drawChallenge();
      if (scene.finished) {
        drawMoment();
        show(challengeBox);
        (challengeBox.querySelector('button') ?? moment).focus({ preventScroll: true });
        return;
      }
    }
    else if ('practiceRestart' in button.dataset) scene.restart();
    else if (button.dataset.practiceChallenge) {
      challenge.answer(button.dataset.practiceChallenge);
      finishChallenge();
      drawChallenge();
      challengeBox.querySelector('.practice-done, button')?.focus?.();
      return;
    }
    else if ('practiceRedo' in button.dataset) {
      // A new try at the challenge (a new case where it has one); what is complete stays complete.
      challenge = new Challenge(data.challenge);
      challenge.retry = true;
      challenges.set(entry.id, challenge);
      drawChallenge();
      challengeBox.focus?.();
      return;
    }
    else if ('practiceOpenDetour' in button.dataset) {
      detour.open();
      return;
    }
    else return;
    drawMoment();
    (moment.querySelector('button:not([data-practice-restart])') ?? moment).focus({ preventScroll: true });
  });

  // With the lock on, “Mark complete” waits for the challenge (practiceWaits, below).
  const nav = lesson.querySelector('.lesson-nav');
  nav.insertAdjacentHTML('beforeend', `<p class="practice-wait" data-practice role="status"></p>`);
  marking = { id: entry.id, waits: () => store.locked && !challenge.done, wait: nav.querySelector('.practice-wait') };

  if (chapter.mission.after === entry.id) {
    mountWorkbench(lab, chapter.mission, 'mission-' + chapter.mission.number, 'afterend', chapter.closing, chapter.free);
  }
  drawMoment();
  drawChallenge();
  if (!compact) return;

  // The one thing to do now glows: the line's button, the guesses, the lab while it is the
  // lab's turn, “Next”, the challenge's answers, then the way to the next lesson.
  function markNow() {
    for (const old of lesson.querySelectorAll('.practice-now')) old.classList.remove('practice-now');
    const reading = panel.querySelector('[data-practice-line]');
    const pressing = moment.hidden ? [] : moment.querySelectorAll('[data-practice-next]');
    const guessing = moment.hidden ? [] : moment.querySelectorAll('[data-practice-choice], [data-practice-way]');
    const answering = challengeBox.querySelectorAll('[data-practice-challenge]');
    const now = reading ? [reading] : pressing.length ? pressing : guessing.length ? guessing : answering.length ? answering
      : challenge.done ? challengeBox.querySelectorAll('a.button')
      : scene.phase === 'test' || (scene.finished && !challenge.reached) ? [lab] : [];
    for (const element of now) element.classList.add('practice-now');
  }
  // After the page's own handlers, which run first.
  panel.addEventListener('click', markNow);
  lab.addEventListener('lab-state', markNow);
  if (opens) {
    const hide = waiting => { moment.hidden = challengeBox.hidden = waiting; };
    showOpening(panel.querySelector('.practice-opening'), chapter, null, {
      waiting: hide,
      done: () => { show(moment); (moment.querySelector('button:not([data-practice-restart])') ?? moment).focus({ preventScroll: true }); }
    });
  }
  markNow();
}

// The chapter's opening, one line at a time; the opening review waits until it is read. Once
// read it shows whole on the next visit.
// In a compact chapter only the line being read shows, the moments wait under it, and once
// read the opening steps aside for them (`waiting` and `done` come from mountPractice).
function showOpening(box, chapter, review, compact = null) {
  const read = 'opening-' + chapter.first;
  let shown = store.isDone(read) ? chapter.opening.length + (compact ? 1 : 0) : 1;
  const draw = compact ? () => {
    const all = shown > chapter.opening.length;
    box.parentElement.hidden = all;
    compact.waiting(!all);
    box.innerHTML = all ? '' : story([chapter.opening[shown - 1]]) +
      `<div class="practice-choices"><button type="button" class="button button-primary" data-practice-line>${tell(shown < chapter.opening.length ? 'Next' : 'Let’s go')}</button></div>`;
  } : () => {
    const all = shown >= chapter.opening.length;
    box.innerHTML = story(chapter.opening.slice(0, shown)) +
      (all ? '' : `<div class="practice-choices"><button type="button" class="button" data-practice-line>${tell('Next')}</button></div>`);
    if (review) review.section.hidden = !all;
  };
  box.addEventListener('click', event => {
    if (!event.target.closest('[data-practice-line]')) return;
    shown++;
    if (shown >= chapter.opening.length + (compact ? 1 : 0)) store.complete(read);
    draw();
    if (compact && shown > chapter.opening.length) return compact.done();
    (box.querySelector('[data-practice-line]') ?? box.lastElementChild)?.focus?.({ preventScroll: true });
  });
  draw();
}

// Akita's “Mark complete” asks this first; unmarking never waits.
let marking = null;

export function practiceWaits(id) {
  if (marking?.id !== id || !marking.waits()) return false;
  marking.wait.textContent = t('Complete the challenge first. Then you can mark the lesson.');
  return true;
}

// The adult guide: the lock switch, and for chapter lessons what the moments and the check do.
export function extendGuide(content, id) {
  if (content.querySelector('.practice-guide')) return;
  const chapter = chapterOf(id);
  const data = chapter?.lessons[id];
  const part = data?.extra ?? data?.detour;
  const free = chapter?.free && chapter.mission.after === id ? chapter.free : null;
  content.insertAdjacentHTML('beforeend', `<section class="practice-guide" data-practice>
    ${data ? `<h4>${tell('Moments at the station')}</h4><p>${say(data.guide)}</p>
      <h4>${tell('What “Challenge complete” checks')}</h4><p>${say(data.challenge.checks)}</p>` : ''}
    ${part ? `<h4>${say(part.title)}</h4><p>${say(part.guide)}</p>
      ${part.challenge ? `<p>${say(part.challenge.checks)}</p>` : ''}` : ''}
    ${free ? `<h4>${say(free.title)}</h4><p>${say(free.guide)}</p><p class="practice-release">${releaseHTML(free)}</p>` : ''}
    <h4>${tell('Lock mode')}</h4>
    <label class="practice-lock"><input type="checkbox"${store.locked ? ' checked' : ''}> ${tell('Open each lesson only after the previous challenge is complete')}</label>
    <p>${tell('On by default. While on, “Mark complete” also waits for the challenge. Lessons without a checked challenge stay open.')}</p></section>`);
  content.querySelector('.practice-lock input').addEventListener('change', event => {
    store.locked = event.target.checked;
  });
  content.querySelector('.practice-release')?.addEventListener('click', event => {
    if (!event.target.closest('button[data-practice-release]')) return;
    store.complete(free.name);
    event.currentTarget.innerHTML = releaseHTML(free);
    document.dispatchEvent(new CustomEvent('practice-free'));
  });
}

const releaseHTML = free => store.isDone(free.name) ? `✓ ${say(free.confirmed)}`
  : `<button type="button" class="button" data-practice-release>${say(free.release)}</button>`;

// Akita's lighthouse adventure (workbench.js): part n of the adventure is chapter n of the
// lessons. Once a part is working, the scene offers its chapter; with the lock on, the next
// part waits until every challenge of that chapter is complete (Leandro, 13/12/2026).
export function adventureWaits(part) {
  const chapter = chapters[part - 1];
  return Boolean(store.locked && chapter && Object.keys(chapter.lessons).some(id => !store.isDone(id)));
}

export function adventureLink(part) {
  const chapter = chapters[part - 1];
  if (!chapter) return '';
  const waiting = part < chapters.length && adventureWaits(part);
  return `<span class="practice-adventure" data-practice>
    <a class="scene-button scene-lessons" href="#${chapter.first}"><span class="scene-icon" aria-hidden="true">📖</span>
      <span>${tell('Practice chapter {number} in the lessons', { number: part })}</span></a>
    ${waiting ? `<span class="practice-adventure-wait">${tell('The next part opens when the challenges of chapter {number} are complete.', { number: part })}</span>` : ''}</span>`;
}
