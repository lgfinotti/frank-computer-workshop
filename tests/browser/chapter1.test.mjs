// Chapter 1 in the browser, the way a child plays it: the moments, the challenges, the
// bridges, the workbench mission and the lock. Runs on GitHub at every push.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { root, site } from '../helpers/paths.mjs';
import { serve, openBrowser, freshPage, viewports, browserMissing } from '../helpers/browser.mjs';

const { chapter1 } = await import(site('expansion/chapter1.js'));
const missing = await browserMissing();
const shots = join(root, 'tests', 'artifacts', 'screens');
const ids = Object.keys(chapter1.lessons);
let server;
let browser;

before(async () => {
  if (missing) return;
  server = await serve();
  browser = await openBrowser();
  mkdirSync(shots, { recursive: true });
});
after(async () => {
  await browser?.close();
  await server?.close();
});

// What each lab shows when a lesson opens, and the buttons that change it.
const start = {
  power: { closed: false, connected: true },
  relay: { signal: false, power: true },
  gates: { a: false, b: false }, either: { a: false, b: false },
  invert: { a: true }, rules: { a: true, b: false }
};
const buttons = { power: { closed: 'switch', connected: 'battery' }, relay: { signal: 'signal', power: 'battery' } };

// Drives one lab to a state by pressing its own buttons, like a child would.
function labDriver(page, id) {
  const now = { ...start[id] };
  const press = action => page.click(`section.lab [data-action="${action}"]`);
  return {
    now,
    async set(target) {
      for (const [key, value] of Object.entries(target)) {
        if (!(key in now) || now[key] === value) continue;
        await press(buttons[id]?.[key] ?? key);
        now[key] = value;
      }
    },
    async test(target) {
      await this.set(target);
      await press('test');
    }
  };
}

// Opens a lesson by its address and waits for the new page, not the one still on screen.
async function openLesson(page, id) {
  const same = await page.evaluate(target => {
    if (location.hash === '#' + target) return true;
    for (const old of document.querySelectorAll('#lesson .x-practice, #lesson .x-locked')) old.dataset.old = '';
    location.hash = target;
    return false;
  }, id);
  await page.waitForSelector(same ? '#lesson .x-practice, #lesson .x-locked'
    : '#lesson .x-practice:not([data-old]), #lesson .x-locked:not([data-old])');
}

// A lab state where the moment's case is set up, and what the lab then shows.
function caseFor(id, round) {
  const both = [false, true];
  const options = id === 'power' || id === 'relay'
    ? both.flatMap(x => both.map(y => id === 'power'
      ? { closed: x, connected: y, lit: x && y } : { signal: x, power: y }))
    : both.flatMap(a => both.map(b => ({ a, b, outcome: true, tested: [] })));
  for (const state of options) {
    if (id === 'invert') state.b = false;
    if (state.outcome !== undefined) {
      const results = { gates: state.a && state.b, either: state.a || state.b, invert: !state.a, rules: !state.a && state.b };
      state.outcome = results[id];
    }
    if (round.when(state)) return state;
  }
  throw new Error(`no case for a moment of ${id}`);
}

async function playMoments(page, id, lab) {
  const lesson = chapter1.lessons[id];
  for (const round of lesson.rounds) {
    if (!round.when) {
      await page.click(`.x-practice [data-x-choice="${round.answer}"]`);
    } else {
      const state = caseFor(id, round);
      await page.click(`.x-practice [data-x-choice="${lesson.answer(state)}"]`);
      const target = id === 'power' ? { closed: state.closed, connected: state.connected }
        : id === 'relay' ? { signal: state.signal, power: state.power } : { a: state.a, ...(id === 'invert' ? {} : { b: state.b }) };
      if (lesson.needsTest) await lab.test(target);
      else await lab.set(target);
    }
    await page.waitForSelector('.x-practice [data-x-next]');
    const said = await page.locator('.x-moment').textContent();
    assert.ok(!said.includes('That one comes back later') && !said.includes('Essa volta'), `${id}: every guess matched`);
    await page.click('.x-practice [data-x-next]');
  }
  await page.waitForSelector('.x-practice [data-x-restart]');
}

// The “Try this” of each lesson, done on the lab, plus the answer when there is a question.
const challenges = {
  async power(lab) { await lab.set({ connected: true, closed: true }); await lab.set({ closed: false }); },
  async relay(lab) { await lab.set({ signal: true, power: false }); return 'arm'; },
  async gates(lab) { for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) await lab.test({ a: !!a, b: !!b }); return 'both'; },
  async either(lab) { for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) await lab.test({ a: !!a, b: !!b }); return 'yes'; },
  async invert(lab) { await lab.test({ a: true }); await lab.test({ a: false }); return 'covered'; },
  async rules(lab) { await lab.test({ a: false, b: false }); await lab.test({ a: false, b: true }); return 'darkVisitor'; }
};

async function doChallenge(page, id, lab) {
  const answer = await challenges[id](lab);
  if (answer) await page.click(`.x-practice [data-x-challenge="${answer}"]`);
  await page.waitForSelector('#challenge .x-done:not([hidden])');
}

// The mission's six steps on the small Glowbox.
const missionMoves = [
  ['power'], ['rule-both', 'a', 'b'], ['rule-either', 'a'], ['rule-dark', 'b'], ['a'], ['rule-both']
];

test('after “Next”, the keyboard lands on the new guess, not on “Start the moments over” (docs/ACHADOS.md 13)', { skip: missing }, async () => {
  const { page, errors, close } = await freshPage(browser);
  await page.goto(`${server.url}#power`);
  await page.waitForSelector('#lesson .x-practice');
  const lesson = chapter1.lessons.power;
  const [round] = lesson.rounds;
  const state = caseFor('power', round);
  await page.click(`.x-practice [data-x-choice="${lesson.answer(state)}"]`);
  await labDriver(page, 'power').set({ closed: state.closed, connected: state.connected });
  await page.waitForSelector('.x-practice [data-x-next]');
  await page.click('.x-practice [data-x-next]');
  await page.waitForSelector('.x-practice [data-x-restart]');
  assert.equal(await page.evaluate(() => 'xChoice' in (document.activeElement?.dataset ?? {})), true);
  assert.deepEqual(errors, []);
  await close();
});

test('the whole of chapter 1 can be played in Portuguese, from the opening to the closing', { skip: missing }, async () => {
  const { page, errors, close } = await freshPage(browser);
  await page.goto(`${server.url}?lang=pt-BR#power`);
  await page.waitForSelector('#lesson .x-practice');
  assert.match(await page.locator('.x-scene').textContent(), /Noite no cais/);
  for (const id of ids) {
    await openLesson(page, id);
    const lab = labDriver(page, id);
    await playMoments(page, id, lab);
    await doChallenge(page, id, lab);
    assert.match(await page.locator('.x-challenge').textContent(), /Logo depois, na estação/);
    await page.screenshot({ path: join(shots, `chapter1-${id}-pt-BR.png`), fullPage: true });
  }
  for (const [index, moves] of missionMoves.entries()) {
    for (const move of moves) await page.click(`.x-mission [data-x-board="${move}"]`);
    await page.click('.x-mission [data-x-board="show"]');
    if (index < missionMoves.length - 1) {
      assert.match(await page.locator('.x-mission .x-count').textContent(), new RegExp(`Missão ${index + 2} de 6`));
    }
  }
  assert.match(await page.locator('.x-mission').textContent(), /Missão cumprida.*O caminho do cais está iluminado/s);
  await page.screenshot({ path: join(shots, 'chapter1-mission-pt-BR.png'), fullPage: true });
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('computer-workshop:challenges')));
  assert.deepEqual(saved.sort(), [...ids, 'mission-1'].sort());
  await page.reload();
  await page.waitForSelector('#lesson .x-practice');
  assert.ok(await page.locator('#challenge .x-done').isVisible(), 'the sign stays after a reload');
  assert.match(await page.locator('.x-mission').textContent(), /Missão cumprida/);
  assert.deepEqual(errors, []);
  await close();
});

test('a guess that differs gets the character’s hint, and the moment comes back once', { skip: missing }, async () => {
  const { page, errors, close } = await freshPage(browser);
  await page.goto(`${server.url}?lang=en#gates`);
  await page.waitForSelector('#lesson .x-practice');
  assert.match(await page.locator('.x-count').first().textContent(), /Moment 1 of 5/);
  await page.click('.x-practice [data-x-choice="open"]');
  assert.match(await page.locator('.x-task').textContent(), /Turn only Lumi’s key/);
  await labDriver(page, 'gates').test({ a: true, b: false });
  await page.waitForSelector('.x-practice [data-x-next]');
  const said = await page.locator('.x-moment').textContent();
  assert.match(said, /not what we bet.*The dock gate stayed shut.*One alone leaves a gap/s);
  assert.doesNotMatch(said, /\b(right|wrong|correct)\b/i);
  assert.match(said, /That one comes back later/);
  await page.click('.x-practice [data-x-next]');
  assert.match(await page.locator('.x-count').first().textContent(), /Moment 2 of 6/);
  assert.deepEqual(errors, []);
  await close();
});

test('with the lock on, the next lesson and “Mark complete” wait for the challenge', { skip: missing }, async () => {
  const { page, errors, close } = await freshPage(browser);
  await page.goto(`${server.url}?lang=en#power`);
  await page.waitForSelector('#lesson .x-practice');
  await page.click('#open-guide');
  const lock = page.locator('#guide-content .x-guide input[type="checkbox"]');
  assert.equal(await lock.isChecked(), false, 'the lock starts off');
  assert.match(await page.locator('#guide-content .x-guide').textContent(), /What “Challenge complete” checks/);
  await lock.check();
  await page.click('#guide [aria-label="Close guide"]');

  await page.click('#mark-complete');
  assert.equal(await page.locator('#mark-complete').getAttribute('aria-pressed'), 'false');
  assert.match(await page.locator('.x-wait').textContent(), /Complete the challenge first/);

  await openLesson(page, 'relay');
  assert.ok(await page.locator('.x-locked').isVisible());
  assert.ok(await page.locator('section.lab').isHidden());
  await page.click('.x-locked a');
  await page.waitForSelector('#lesson .x-practice');
  await challenges.power(labDriver(page, 'power'));
  await page.waitForSelector('#challenge .x-done:not([hidden])');
  await page.click('#mark-complete');
  assert.equal(await page.locator('#mark-complete').getAttribute('aria-pressed'), 'true');

  await openLesson(page, 'relay');
  assert.equal(await page.locator('.x-locked').count(), 0);
  assert.ok(await page.locator('section.lab').isVisible());
  assert.deepEqual(errors, []);
  await close();
});

for (const language of ['en', 'pt-BR']) {
  test(`the six lessons fit a tablet screen with the new pieces (${language})`, { skip: missing }, async () => {
    const { page, errors, close } = await freshPage(browser, viewports.tablet);
    await page.goto(`${server.url}?lang=${language}#power`);
    for (const id of ids) {
      await openLesson(page, id);
      const width = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
      assert.ok(width[0] <= width[1], `${id} has no sideways scroll`);
      await page.screenshot({ path: join(shots, `chapter1-${id}-${language}-tablet.png`), fullPage: true });
    }
    assert.deepEqual(errors, []);
    await close();
  });
}
