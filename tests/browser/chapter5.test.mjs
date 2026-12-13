// Chapter 5 in the browser, the way a child plays it: the opening review on Tico's little grid,
// the moments on Akita's text desk (typed in Portuguese), the challenges, the bridges, the
// REPEAT question for a child who already knows how to repeat orders, mission 5 with the
// Glowbox's drawing screen, and the free project a grown-up releases in the guide.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { root, site } from '../helpers/paths.mjs';
import { serve, openBrowser, freshPage, viewports, browserMissing, readOpening } from '../helpers/browser.mjs';

const { chapter5 } = await import(site('moments.js'));
const missing = await browserMissing();
const shots = join(root, 'tests', 'artifacts', 'screens');
const ids = Object.keys(chapter5.lessons);
const review = `[data-practice-part="${chapter5.review.name}"]`;
const key = 'computer-workshop:challenges';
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

async function presses(page, list) {
  for (const action of list) await press(page, action);
}

// Akita's text desk: Run steps on a timer, so wait until the program has stopped.
async function run(page) {
  await press(page, 'run');
  await page.waitForSelector('section.lab [data-action="run"]:disabled');
}
async function typed(page, text) {
  await page.fill('section.lab textarea', text);
  await page.click('section.lab [data-action="load"]');
  await run(page);
}
const reset = page => press(page, 'reset');
const steps = n => Array(n).fill('step');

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

const grid = (page, moves) => moves.reduce((done, move) =>
  done.then(() => page.click(`${review} [data-practice-move="${move}"]`)), Promise.resolve());

// Each moment: the guess, then what to do on the lab, and what to do before the guess.
const moments = {
  turtle: [['6', async page => { await reset(page); await press(page, 'command'); }], ['no', page => press(page, 'command')],
    ['6,5', async page => { await reset(page); await run(page); }], ['6,3', page => typed(page, 'avance 2\nesquerda 90\navance 1')],
    [chapter5.lessons.turtle.rounds[4].answer]],
  repeat: [['16', async page => { await reset(page); await run(page); }, page => page.click('.practice-moments [data-practice-way="new"]')],
    ['all', page => typed(page, 'REPITA 4 [ AVANCE 2 DIREITA 90 ]')], ['no', page => typed(page, 'REPITA 3 [\n AVANCE 4\n DIREITA 90\n]')],
    ['forward-2', page => typed(page, 'REPITA 4 [ AVANCE 4 DIREITA 90 AVANCE 2 ]')], [chapter5.lessons.repeat.rounds[4].answer]],
  capstone: [['none', page => presses(page, ['reset', 'step'])], ['ram', page => presses(page, steps(2))],
    ['screen', page => presses(page, steps(4))], ['no', page => press(page, 'command')]],
  review: [['down', page => grid(page, ['forward', 'right', 'forward'])], ['left', page => grid(page, ['right', 'right', 'forward'])],
    [chapter5.review.rounds[2].answer]]
};

async function playMoments(page, id, scope = '.practice-moments') {
  for (const [guess, act, first] of moments[id]) {
    if (first) await first(page);
    await page.click(`${scope} [data-practice-choice="${guess}"]`);
    if (act) await act(page);
    await page.waitForSelector(`${scope} [data-practice-next]`);
    const said = await page.locator(`${scope} .practice-moment`).textContent();
    assert.ok(!said.includes('That one comes back later') && !said.includes('Essa volta'), `${id}: every guess matched`);
    await page.click(`${scope} [data-practice-next]`);
  }
  await page.waitForSelector(`${scope} [data-practice-restart]`);
}

const answer = (page, choice) => page.click(`.practice-moments .practice-challenge [data-practice-challenge="${choice}"]`);

const challenges = {
  async turtle(page) { await typed(page, 'avance 3\ndireita 90\navance 1'); await answer(page, '7,5'); },
  async repeat(page) {
    await typed(page, 'REPITA 4 [ AVANCE 2 DIREITA 90 ]');
    await typed(page, 'REPITA 4 [ AVANCE 3 DIREITA 90 ]');
    await answer(page, '4');
  },
  async capstone(page) { await presses(page, ['reset', ...steps(7)]); await answer(page, '7'); }
};

// Mission 5: the guess first, then the buttons on the Glowbox, then Show.
const clock = Array(4).fill('clock');
const missionMoves = [['3', ['power', 'b', 'capture', 'load-cpu', ...clock]], ['3', ['draw-load']], ['7', ['draw-command']],
  ['no', ['draw-command']], ['6', ['draw-command']], ['5', ['b', 'a', 'capture', 'load-cpu', ...clock, 'draw-load', 'draw-command']]];

test('the whole of chapter 5 can be played in Portuguese, from the opening to the free project', { skip: missing }, async () => {
  const { page, errors, close } = await freshPage(browser);
  await page.goto(`${server.url}?lang=pt-BR#turtle`);
  await page.waitForSelector('#lesson .practice-moments');
  await readOpening(page);
  assert.match(await page.locator('.practice-scene').textContent(), /Revisão de abertura/);
  await playMoments(page, 'review', review);
  assert.match(await page.locator(review).textContent(), /Revisão feita/);
  for (const id of ids) {
    await openLesson(page, id);
    await playMoments(page, id);
    await challenges[id](page);
    await page.waitForSelector('#challenge .practice-done:not([hidden])');
    assert.match(await page.locator('.practice-moments .practice-challenge').textContent(), /Logo depois, na estação/);
    await page.screenshot({ path: join(shots, `chapter5-${id}-pt-BR.png`), fullPage: true });
  }
  for (const [index, [guess, moves]] of missionMoves.entries()) {
    assert.equal(await page.locator('.practice-mission [data-practice-board="show"]').count(), 0, 'Show waits for the guess');
    await page.click(`.practice-mission [data-practice-mission="${guess}"]`);
    for (const move of moves) await page.click(`.practice-mission [data-practice-board="${move}"]`);
    await page.click('.practice-mission [data-practice-board="show"]');
    const said = await page.locator('.practice-mission .practice-step').textContent();
    assert.match(said, /Seu palpite: /, `mission step ${index + 1} keeps the guess in view`);
    await page.click('.practice-mission [data-practice-board="next"]');
  }
  const finished = await page.locator('.practice-mission').textContent();
  assert.match(finished, /Missão cumprida/);
  assert.match(finished, /Caixa-Luz está completa/);
  assert.match(finished, /primeira letra do seu nome/, 'the free project comes after the closing');
  assert.match(finished, /adulto/);
  await page.screenshot({ path: join(shots, 'chapter5-mission-pt-BR.png'), fullPage: true });

  // A grown-up opens the guide on the last lesson and confirms the letter.
  await page.click('#open-guide');
  await page.click('#guide-content .practice-guide [data-practice-release]');
  assert.match(await page.locator('#guide-content .practice-release').textContent(), /✓/);
  await page.click('#guide [aria-label="Fechar guia"], #guide [aria-label="Close guide"]');
  await page.waitForFunction(() => document.querySelector('.practice-mission [data-practice-free] .practice-done'));
  const saved = await page.evaluate(name => JSON.parse(localStorage.getItem(name)), key);
  assert.deepEqual(saved.sort(), [...ids, 'mission-5', chapter5.review.name, chapter5.free.name, 'opening-turtle'].sort());
  await page.reload();
  await page.waitForSelector('#lesson .practice-moments');
  assert.match(await page.locator('.practice-mission [data-practice-free]').textContent(), /✓/, 'the letter stays confirmed');
  assert.deepEqual(errors, []);
  await close();
});

test('a child who already knows how to repeat orders may go straight to the square challenge', { skip: missing }, async () => {
  const { page, errors, close } = await freshPage(browser);
  await page.goto(`${server.url}?lang=pt-BR#repeat`);
  await page.waitForSelector('#lesson .practice-moments');
  assert.match(await page.locator('.practice-moments .practice-moment').textContent(), /já sabe fazer o computador repetir ordens/);
  assert.equal(await page.locator('.practice-moments [data-practice-choice]').count(), 0, 'the moment waits for the answer');
  await page.click('.practice-moments [data-practice-way="know"]');
  assert.match(await page.locator('.practice-moments .practice-moment').textContent(), /mesmo assim/, 'Tico invites to the moments anyway');
  await page.click('.practice-moments [data-practice-way="challenge"]');
  await page.waitForSelector('.practice-moments [data-practice-restart]');
  await challenges.repeat(page);
  await page.waitForSelector('#challenge .practice-done:not([hidden])');
  await page.click('.practice-moments [data-practice-restart]');
  await page.waitForSelector('.practice-moments [data-practice-way="know"]');
  assert.deepEqual(errors, []);
  await close();
});

test('a moment on the text desk waits for the program to run, and the result shows on Tico', { skip: missing }, async () => {
  const { page, errors, close } = await freshPage(browser);
  await page.goto(`${server.url}?lang=en#turtle`);
  await page.waitForSelector('#lesson .practice-moments');
  await page.click('.practice-moments [data-practice-choice="5"]');
  await page.fill('section.lab textarea', 'FORWARD 3');
  assert.equal(await page.locator('.practice-moments [data-practice-next]').count(), 0, 'typing is not running');
  await reset(page);
  await press(page, 'command');
  await page.waitForSelector('.practice-moments [data-practice-next]');
  const said = await page.locator('.practice-moments .practice-moment').textContent();
  assert.match(said, /column 6/);
  assert.doesNotMatch(said, /\b(right|wrong|correct)\b/i);
  assert.deepEqual(errors, []);
  await close();
});

test('the training buttons work on chapter 5 too', { skip: missing }, async () => {
  const { page, errors, close } = await freshPage(browser);
  await page.goto(`${server.url}?lang=pt-BR`);
  await page.evaluate(([name, list]) => localStorage.setItem(name, JSON.stringify(list)), [key, ['turtle', 'mission-5', chapter5.review.name]]);
  await page.goto(`${server.url}?lang=pt-BR#turtle`);
  await page.reload();
  await page.waitForSelector('#lesson .practice-moments');
  await page.click('.practice-moments .practice-challenge [data-practice-redo]');
  await typed(page, 'avance 3\ndireita 90\navance 1');
  await answer(page, '7,5');
  await page.waitForSelector('#challenge .practice-done:not([hidden])');
  await openLesson(page, 'capstone');
  await page.click('.practice-mission [data-practice-board="redo"]');
  assert.ok(await page.locator('.practice-mission [data-practice-mission]').count() > 0, 'the mission asks the first guess again');
  const saved = await page.evaluate(name => JSON.parse(localStorage.getItem(name)), key);
  assert.deepEqual(saved.sort(), ['turtle', 'mission-5', chapter5.review.name].sort(), 'nothing done is taken back');
  assert.deepEqual(errors, []);
  await close();
});

for (const language of ['en', 'pt-BR']) {
  test(`the three lessons fit a tablet screen with the new pieces (${language})`, { skip: missing }, async () => {
    const { page, errors, close } = await freshPage(browser, viewports.tablet);
    await page.goto(`${server.url}?lang=${language}#turtle`);
    for (const id of ids) {
      await openLesson(page, id);
      const width = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
      assert.ok(width[0] <= width[1], `${id} has no sideways scroll`);
      await page.screenshot({ path: join(shots, `chapter5-${id}-${language}-tablet.png`), fullPage: true });
    }
    assert.deepEqual(errors, []);
    await close();
  });
}
