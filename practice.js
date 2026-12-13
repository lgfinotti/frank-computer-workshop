// The practice of this copy, called by Akita's lesson page (app.js): the opening scene, the
// moments inside each scene, the “Challenge complete” sign, the story bridges, the workbench
// mission, the closing scene, the optional lock and the notes in the adult guide.
import { lessons } from './lessons.js';
import { t } from './i18n.js';
import { Challenge, Scene } from './rounds.js';
import { mountExtra, mountWorkbench } from './practice-boards.js';
import { challengeHTML, challenges, chapterOf, nameOf, nextLink, pick, redoButton, remember, say, scenes, showMoment, store, story, tell } from './practice-ui.js';

// Lock mode: the lesson after a checked challenge opens only once it is complete.
function blockedBy(entry) {
  const previous = lessons[lessons.indexOf(entry) - 1];
  if (!store.locked || !previous || !chapterOf(previous.id)) return null;
  return store.isDone(previous.id) ? null : previous;
}

// Akita's lesson calls this before mounting its lab. It returns true when the lock keeps the
// lesson closed, and then his lab is not mounted.
export function mountPractice(lesson, challengeAside, entry) {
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
  if (entry.id === chapter.first) {
    lesson.querySelector('.eyebrow').insertAdjacentHTML('beforebegin', `<section class="practice-panel practice-scene" data-practice>
      <p class="eyebrow">${tell('Before we start')}</p>${story(chapter.opening)}</section>`);
    const opening = lesson.querySelector('.practice-scene');
    // Chapter 4's review is played on Nori's four lights, chapter 5's on Tico's little grid;
    // the others on the Glowbox.
    if (chapter.review?.board) mountExtra(opening, chapter.review, { where: 'append', open: true });
    else if (chapter.review) mountWorkbench(opening, chapter.review, chapter.review.name, 'append');
  }

  const scene = remember(scenes, entry.id, () => new Scene(data));
  let challenge = remember(challenges, entry.id, () => new Challenge(data.challenge, store.isDone(entry.id)));
  if (store.isDone(entry.id) && !challenge.done && !challenge.retry) challenge.done = challenge.reached = true;
  let state = null;

  lab.insertAdjacentHTML('beforebegin', `<section class="practice-panel practice-moments" data-practice aria-label="${tell('At the station')}">
      <p class="eyebrow">${tell('At the station')}</p>
      <div class="practice-moment" tabindex="-1" aria-live="polite"></div>
      <div class="practice-challenge" aria-live="polite"></div>
    </section>`);
  const panel = lesson.querySelector('.practice-moments');
  const moment = panel.querySelector('.practice-moment');
  const challengeBox = panel.querySelector('.practice-challenge');
  challengeAside.querySelector('h2 + p').insertAdjacentHTML('afterend',
    `<p class="practice-done" data-practice hidden>✓ ${tell('Challenge complete')}</p>`);
  const asideDone = challengeAside.querySelector('.practice-done');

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
      challengeBox.innerHTML = `<p class="practice-done">✓ ${tell('Challenge complete')}</p>
        <p class="eyebrow">${tell('Right after, at the station')}</p>${story(data.bridge)}` + (data.extra ? '' : nextLink(entry, chapter)) +
        `<div class="practice-choices">${redoButton()}${data.detour ? `<button type="button" class="button" data-practice-open-detour>${tell('Open “{name}”', { name: pick(data.detour.title) })}</button>` : ''}</div>`;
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
    if (button.dataset.practiceChoice) scene.choose(button.dataset.practiceChoice, state);
    else if (button.dataset.practiceWay) {
      scene.take(button.dataset.practiceWay);
      drawMoment();
      if (detourWait()) detour.focus();
      else (moment.querySelector('button:not([data-practice-restart])') ?? moment).focus({ preventScroll: true });
      return;
    }
    else if ('practiceNext' in button.dataset) scene.next();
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
    <p>${tell('Off by default. When on, “Mark complete” also waits for the challenge. Lessons without a checked challenge stay open.')}</p></section>`);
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
