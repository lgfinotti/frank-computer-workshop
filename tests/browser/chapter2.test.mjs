// Chapter 2 in the browser, the way a child plays it: the opening review, the moments, the
// challenges (with the numbers Tico asks for), the bridges and workbench mission 2.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { root, site } from '../helpers/paths.mjs';
import { serve, openBrowser, freshPage, viewports, browserMissing, readOpening } from '../helpers/browser.mjs';

const { chapter2 } = await import(site('moments.js'));
const missing = await browserMissing();
const shots = join(root, 'tests', 'artifacts', 'screens');
const ids = Object.keys(chapter2.lessons);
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

// Akita's light board: three lights (buttons 0, 1, 2) and, in the codes lesson, two books.
function lightsDriver(page) {
  const now = { bits: [0, 0, 0], asMessage: false };
  return {
    async set(pattern, asMessage = now.asMessage) {
      for (const [index, bit] of [...pattern].map(Number).entries()) {
        if (now.bits[index] === bit) continue;
        await press(page, index);
        now.bits[index] = bit;
      }
      if (asMessage !== now.asMessage) {
        await press(page, asMessage ? 'message' : 'number');
        now.asMessage = asMessage;
      }
    }
  };
}

// Akita's parcel counter: Lumi's and Tico's parcels.
function parcelsDriver(page) {
  const now = { a: 0, b: 0 };
  return {
    async set(a, b) {
      if (now.a !== a) { await press(page, 'a'); now.a = a; }
      if (now.b !== b) { await press(page, 'b'); now.b = b; }
    }
  };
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
  bits: [['6', lab => lab.set('110')], ['011', lab => lab.set('011')], ['1', lab => lab.set('001')],
    ['3', lab => lab.set('111')], ['7']],
  codes: [['5', lab => lab.set('101', false)], ['dock', lab => lab.set('101', true)],
    ['lantern', lab => lab.set('011', true)], ['100']],
  adder: [['loose', lab => lab.set(1, 0)], ['loose', lab => lab.set(0, 1)], ['crate', lab => lab.set(1, 1)],
    ['none', lab => lab.set(0, 0)], ['10']],
  fourth: [['8', lab => lab.set('1000')], ['1001', lab => lab.set('1001')], ['8', lab => lab.set('1100')],
    ['11', lab => lab.set('1011')], ['15']]
};

async function playMoments(page, id, lab, scope = '.practice-moments') {
  for (const [guess, act] of moments[id]) {
    await page.click(`${scope} [data-practice-choice="${guess}"]`);
    if (act) await act(lab);
    await page.waitForSelector(`${scope} [data-practice-next]`);
    const said = await page.locator(`${scope} .practice-moment`).textContent();
    assert.ok(!said.includes('That one comes back later') && !said.includes('Essa volta'), `${id}: every guess matched`);
    await page.click(`${scope} [data-practice-next]`);
  }
  await page.waitForSelector(`${scope} [data-practice-restart]`);
}

// Nori's four lights, after the “Bits” challenge: buttons worth 8, 4, 2 and 1.
function fourLightsDriver(page) {
  const now = [0, 0, 0, 0];
  return {
    async set(pattern) {
      for (const [index, bit] of [...pattern].map(Number).entries()) {
        if (now[index] === bit) continue;
        await page.click(`.practice-extra [data-practice-light="${index}"]`);
        now[index] = bit;
      }
    }
  };
}

async function playFourthLight(page) {
  await page.waitForSelector('.practice-extra:not([hidden])');
  const lights = fourLightsDriver(page);
  await playMoments(page, 'fourth', lights, '.practice-extra');
  for (let turn = 0; turn < 5 && !(await page.locator('.practice-extra .practice-challenge .practice-done').count()); turn++) {
    const target = Number(await page.locator('.practice-extra [data-practice-target]').getAttribute('data-practice-target'));
    await lights.set(target.toString(2).padStart(4, '0'));
  }
  assert.match(await page.locator('.practice-extra .practice-challenge').textContent(), /Desafio cumprido.*venha ao cais/s);
  assert.equal(await page.locator('.practice-extra .practice-challenge a[href="#codes"]').count(), 1);
}

const binary = number => number.toString(2).padStart(3, '0');
const done = page => page.locator('#challenge .practice-done:not([hidden])').count();

const challenges = {
  // 5, then 7, then each number Tico asks for, read from the page as the child would.
  async bits(page, lab) {
    for (let turn = 0; turn < 10 && !(await done(page)); turn++) {
      const target = await page.locator('.practice-moments .practice-challenge [data-practice-target]').getAttribute('data-practice-target');
      if (target === '') { await lab.set(binary(5)); await lab.set(binary(7)); }
      else await lab.set(binary(Number(target)));
    }
  },
  async codes(page, lab) { await lab.set('101', false); await lab.set('101', true); return 'reading'; },
  async adder(page, lab) { for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) await lab.set(a, b); return 'crate'; }
};

async function doChallenge(page, id, lab) {
  const answer = await challenges[id](page, lab);
  if (answer) await page.click(`.practice-moments [data-practice-challenge="${answer}"]`);
  await page.waitForSelector('#challenge .practice-done:not([hidden])');
}

async function playBoard(page, section, moves, counter) {
  for (const [index, list] of moves.entries()) {
    for (const move of list) await page.click(`${section} [data-practice-board="${move}"]`);
    await page.click(`${section} [data-practice-board="show"]`);
    if (index < moves.length - 1) {
      assert.match(await page.locator(`${section} .practice-count`).textContent(), new RegExp(`${counter} ${index + 2} de ${moves.length}`));
    }
  }
}

// Review: both keys; one is enough (A only); the night rule with A off. Power starts on.
const reviewMoves = [['rule-both', 'a', 'b'], ['rule-either', 'b'], ['rule-dark', 'a']];
// Mission 2: power, 5 (A C), 6 (A B), 7 (A B C), 3 (B C), 2 written 010 (B).
const missionMoves = [['power'], ['a', 'c'], ['c', 'b'], ['c'], ['a'], ['c']];

test('the whole of chapter 2 can be played in Portuguese, from the opening to the closing', { skip: missing }, async () => {
  const { page, errors, close } = await freshPage(browser);
  await page.goto(`${server.url}?lang=pt-BR#bits`);
  await page.waitForSelector('#lesson .practice-moments');
  assert.equal(await page.locator('.practice-review:not([hidden])').count(), 0, 'the review waits for the opening');
  await readOpening(page);
  assert.match(await page.locator('.practice-scene').textContent(), /Ele não me ouve mais.*Revisão de abertura/s);
  await playBoard(page, '.practice-review', reviewMoves, 'Revisão');
  assert.match(await page.locator('.practice-review').textContent(), /Revisão feita/);
  for (const id of ids) {
    await openLesson(page, id);
    const lab = id === 'adder' ? parcelsDriver(page) : lightsDriver(page);
    await playMoments(page, id, lab);
    await doChallenge(page, id, lab);
    assert.match(await page.locator('.practice-moments .practice-challenge').textContent(), /Logo depois, na estação/);
    if (id === 'bits') await playFourthLight(page);
    await page.screenshot({ path: join(shots, `chapter2-${id}-pt-BR.png`), fullPage: true });
  }
  await playBoard(page, '.practice-mission', missionMoves, 'Missão');
  assert.match(await page.locator('.practice-mission').textContent(), /Missão cumprida.*Chegou tudo certinho/s);
  await page.screenshot({ path: join(shots, 'chapter2-mission-pt-BR.png'), fullPage: true });
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('computer-workshop:challenges')));
  assert.deepEqual(saved.sort(), [...ids, 'fourth-light', 'mission-2', 'review-2', 'opening-bits'].sort());
  await page.reload();
  await page.waitForSelector('#lesson .practice-moments');
  assert.match(await page.locator('.practice-mission').textContent(), /Missão cumprida/);
  assert.deepEqual(errors, []);
  await close();
});

test('a moment shows the number the lights make, and a missed guess comes back once', { skip: missing }, async () => {
  const { page, errors, close } = await freshPage(browser);
  await page.goto(`${server.url}?lang=en#bits`);
  await page.waitForSelector('#lesson .practice-moments');
  await page.click('.practice-moments [data-practice-choice="3"]');
  assert.match(await page.locator('.practice-task').textContent(), /Light the 4 and the 2/);
  await lightsDriver(page).set('110');
  await page.waitForSelector('.practice-moments [data-practice-next]');
  const said = await page.locator('.practice-moments .practice-moment').textContent();
  assert.match(said, /The lit lights add up to 6\..*Add the values of the lights/s);
  assert.doesNotMatch(said, /\b(right|wrong|correct)\b/i);
  assert.match(said, /That one comes back later/);
  assert.deepEqual(errors, []);
  await close();
});

for (const language of ['en', 'pt-BR']) {
  test(`the three lessons fit a tablet screen with the new pieces (${language})`, { skip: missing }, async () => {
    const { page, errors, close } = await freshPage(browser, viewports.tablet);
    await page.goto(`${server.url}?lang=${language}#bits`);
    for (const id of ids) {
      await openLesson(page, id);
      const width = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
      assert.ok(width[0] <= width[1], `${id} has no sideways scroll`);
      await page.screenshot({ path: join(shots, `chapter2-${id}-${language}-tablet.png`), fullPage: true });
    }
    assert.deepEqual(errors, []);
    await close();
  });
}
