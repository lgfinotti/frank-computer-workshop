// Chapter 3 in the browser, the way a child plays it: the opening review, the moments on the
// flag, the lockers and the power-cycle bench, the challenges, the bridges and mission 3.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { root, site } from '../helpers/paths.mjs';
import { serve, openBrowser, freshPage, viewports, browserMissing, readOpening } from '../helpers/browser.mjs';

const { chapter3 } = await import(site('moments.js'));
const missing = await browserMissing();
const shots = join(root, 'tests', 'artifacts', 'screens');
const ids = Object.keys(chapter3.lessons);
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

const press = (page, action) => page.click(`section.lab [data-action="${action}"]`);

// Akita's lockers: pick a door, set the input, write.
function lockersDriver(page) {
  let input = 0;
  return {
    async door(number) { await press(page, 'address-' + number); },
    async input(bit) { if (input !== bit) { await press(page, 'input'); input = bit; } },
    async write(number, bit) { await this.door(number); await this.input(bit); await press(page, 'write'); }
  };
}

async function presses(page, list) {
  for (const action of list) await press(page, action);
}

async function openLesson(page, id) {
  const same = await page.evaluate(target => {
    if (location.hash === '#' + target) return true;
    for (const old of document.querySelectorAll('#lesson .practice-moments, #lesson .practice-locked')) old.dataset.old = '';
    location.hash = target;
    return false;
  }, id);
  await page.waitForSelector(same ? '#lesson .practice-moments, #lesson .practice-locked'
    : '#lesson .practice-moments:not([data-old]), #lesson .practice-locked:not([data-old])');
}

// Each moment: the guess, then what to do on the lab. The answers come from Akita's labs.
const moments = {
  latch: [['up', page => presses(page, ['raise'])], ['up', page => presses(page, ['release'])],
    ['down', page => presses(page, ['lower', 'release'])], ['nobody']],
  memory: [['1', (page, lab) => lab.write(2, 1)], ['1', (page, lab) => lab.write(3, 0)],
    ['same', async (page, lab) => { await lab.door(2); await lab.input(0); }], ['2', (page, lab) => lab.write(0, 1)], ['address']],
  storage: [['no', page => presses(page, ['edit', 'power', 'power'])], ['yes', page => presses(page, ['edit', 'save', 'power', 'power'])],
    ['yes', page => presses(page, ['power', 'power'])], ['flash']]
};

async function playMoments(page, id, lab) {
  for (const [guess, act] of moments[id]) {
    await page.click(`.practice-moments [data-practice-choice="${guess}"]`);
    if (act) await act(page, lab);
    await page.waitForSelector('.practice-moments [data-practice-next]');
    const said = await page.locator('.practice-moments .practice-moment').textContent();
    assert.ok(!said.includes('That one comes back later') && !said.includes('Essa volta'), `${id}: every guess matched`);
    await page.click('.practice-moments [data-practice-next]');
  }
  await page.waitForSelector('.practice-moments [data-practice-restart]');
}

const challenges = {
  async latch(page) { await presses(page, ['raise', 'release', 'lower']); },
  async memory(page, lab) { await lab.write(2, 1); await lab.door(1); await lab.door(2); return '1'; },
  async storage(page) { await presses(page, ['edit', 'save', 'edit', 'power', 'power', 'load']); return 'saved'; }
};

async function doChallenge(page, id, lab) {
  const answer = await challenges[id](page, lab);
  if (answer) await page.click(`.practice-moments [data-practice-challenge="${answer}"]`);
  await page.waitForSelector('#challenge .practice-done:not([hidden])');
}

// Plays the moves from step `from` on; `total` is the whole number of steps.
async function playBoard(page, section, moves, counter, from = 0, total = moves.length) {
  for (const [index, list] of moves.entries()) {
    for (const move of list) await page.click(`${section} [data-practice-board="${move}"]`);
    await page.click(`${section} [data-practice-board="show"]`);
    if (from + index < total - 1) {
      assert.match(await page.locator(`${section} .practice-count`).textContent(), new RegExp(`${counter} ${from + index + 2} de ${total}`));
    }
  }
}

// Review (power on): 6 (A B), 5 (B off, C on), 2 written 010 (A off, C off, B on).
const reviewMoves = [['a', 'b'], ['b', 'c'], ['a', 'c', 'b']];
// Mission 3: power and 5, keep it in RAM, send 2, save to flash, the storm, back from flash.
const missionMoves = [['power', 'a', 'c'], ['capture'], ['a', 'c', 'b'], ['flash'], ['power'], ['power', 'restore']];

test('the whole of chapter 3 can be played in Portuguese, from the opening to the closing', { skip: missing }, async () => {
  const { page, errors, close } = await freshPage(browser);
  await page.goto(`${server.url}?lang=pt-BR#latch`);
  await page.waitForSelector('#lesson .practice-moments');
  await readOpening(page);
  assert.match(await page.locator('.practice-scene').textContent(), /patas livres.*Revisão de abertura/s);
  await playBoard(page, '.practice-review', reviewMoves, 'Revisão');
  assert.match(await page.locator('.practice-review').textContent(), /Revisão feita/);
  for (const id of ids) {
    await openLesson(page, id);
    const lab = lockersDriver(page);
    await playMoments(page, id, lab);
    await doChallenge(page, id, lab);
    assert.match(await page.locator('.practice-moments .practice-challenge').textContent(), /Logo depois, na estação/);
    await page.screenshot({ path: join(shots, `chapter3-${id}-pt-BR.png`), fullPage: true });
  }
  await playBoard(page, '.practice-mission', missionMoves.slice(0, 2), 'Missão', 0, missionMoves.length);
  assert.match(await page.locator('.practice-mission .practice-board').textContent(), /RAM de trabalho: 5/);
  await playBoard(page, '.practice-mission', missionMoves.slice(2), 'Missão', 2, missionMoves.length);
  assert.match(await page.locator('.practice-mission').textContent(), /Missão cumprida.*voltou da memória flash/s);
  await page.screenshot({ path: join(shots, 'chapter3-mission-pt-BR.png'), fullPage: true });
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('computer-workshop:challenges')));
  assert.deepEqual(saved.sort(), [...ids, 'mission-3', 'review-3', 'opening-latch'].sort());
  await page.reload();
  await page.waitForSelector('#lesson .practice-moments');
  assert.match(await page.locator('.practice-mission').textContent(), /Missão cumprida/);
  assert.deepEqual(errors, []);
  await close();
});

test('the flag moment waits for the button to be let go, and a missed guess comes back once', { skip: missing }, async () => {
  const { page, errors, close } = await freshPage(browser);
  await page.goto(`${server.url}?lang=en#latch`);
  await page.waitForSelector('#lesson .practice-moments');
  await presses(page, ['raise']);
  await page.click('.practice-moments [data-practice-choice="up"]');
  await page.click('.practice-moments [data-practice-next]');
  await page.click('.practice-moments [data-practice-choice="down"]');
  assert.equal(await page.locator('.practice-moments [data-practice-next]').count(), 0, 'holding the button is not letting go');
  await presses(page, ['release']);
  await page.waitForSelector('.practice-moments [data-practice-next]');
  const said = await page.locator('.practice-moments .practice-moment').textContent();
  assert.match(said, /flag is still up/);
  assert.doesNotMatch(said, /\b(right|wrong|correct)\b/i);
  assert.match(said, /That one comes back later/);
  assert.deepEqual(errors, []);
  await close();
});

for (const language of ['en', 'pt-BR']) {
  test(`the three lessons fit a tablet screen with the new pieces (${language})`, { skip: missing }, async () => {
    const { page, errors, close } = await freshPage(browser, viewports.tablet);
    await page.goto(`${server.url}?lang=${language}#latch`);
    for (const id of ids) {
      await openLesson(page, id);
      const width = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
      assert.ok(width[0] <= width[1], `${id} has no sideways scroll`);
      await page.screenshot({ path: join(shots, `chapter3-${id}-${language}-tablet.png`), fullPage: true });
    }
    assert.deepEqual(errors, []);
    await close();
  });
}
