// Chapter 4 in the browser, the way a child plays it: the opening review on four lights, the
// moments on the clock, the route, the codebook and the CPU, “Orders in words”, the challenges,
// the bridges and mission 4 with the Glowbox's CPU, each step guessed before it is shown;
// at ADD −1 the child says “Not yet” and walks Tico's planks first.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { root, site } from '../helpers/paths.mjs';
import { serve, openBrowser, freshPage, viewports, browserMissing, readOpening } from '../helpers/browser.mjs';

const { chapter4 } = await import(site('moments.js'));
const missing = await browserMissing();
const shots = join(root, 'tests', 'artifacts', 'screens');
const ids = Object.keys(chapter4.lessons);
const extra = chapter4.lessons.route.extra;
const orders = `[data-practice-part="${extra.name}"]`;
const behind = chapter4.lessons.branch.detour;
const planks = `[data-practice-part="${behind.name}"]`;
const review = `[data-practice-part="${chapter4.review.name}"]`;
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

// Akita's codebook: four bit buttons, then Send.
function codebookDriver(page) {
  const bits = [0, 0, 0, 0];
  return {
    async send(word) {
      for (const [index, bit] of [...word].map(Number).entries()) {
        if (bits[index] !== bit) { await press(page, 'bit' + index); bits[index] = bit; }
      }
      await press(page, 'send');
    },
    async reset() { await press(page, 'reset'); bits.fill(0); }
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

const steps = n => Array(n).fill('step');

// Each moment: the guess, then what to do on the lab. The answers come from Akita's labs.
const moments = {
  clock: [['2', page => presses(page, ['reset', 'tick', 'tick'])], ['2', page => presses(page, ['reset', 'tick', 'hold', 'tick', 'hold', 'tick'])],
    ['0', page => presses(page, ['reset', 'hold', 'tick', 'tick', 'tick'])], [chapter4.lessons.clock.rounds[3].answer]],
  route: [['down', page => presses(page, ['clear', 'right', 'step'])], ['left', page => presses(page, ['clear', 'left', 'left', 'step', 'step'])],
    ['2', page => presses(page, ['clear', 'forward', 'forward', 'step', 'step'])], [chapter4.lessons.route.rounds[3].answer]],
  instructions: [['0010', (page, lab) => lab.send('0010')], ['0101', (page, lab) => lab.send('0101')], ['5', (page, lab) => lab.send('0110')],
    ['10', (page, lab) => lab.send('1000')], [chapter4.lessons.instructions.rounds[4].answer]],
  cpu: [['no', page => presses(page, ['reset', 'phase'])], ['no', page => presses(page, ['phase'])], ['2', page => presses(page, ['phase'])],
    ['5', page => presses(page, ['step'])]],
  branch: [['2', page => presses(page, ['reset', 'step', 'step'])], ['1', page => presses(page, steps(3))],
    ['2', page => presses(page, ['reset', ...steps(4)]), page => playBehindZero(page)], ['5', page => presses(page, steps(10))], [chapter4.lessons.branch.rounds[4].answer]],
  pixels: [['101', page => presses(page, ['reset', ...steps(3)])], [chapter4.lessons.pixels.rounds[1].answer],
    ['no', page => presses(page, ['reset', ...steps(2)])], ['011'], ['111']],
  // “Orders in words”: how many times to carry out the next order on the copy's small machine.
  orders: [['2', 1], ['3', 2], ['3', 3], ['5', 3], [extra.rounds[4].answer, 0]].map(([guess, runs]) =>
    [guess, runs && (async page => { for (let i = 0; i < runs; i++) await page.click(`${orders} [data-practice-run]`); })]),
  // “Behind zero”: Tico's steps on the planks.
  behind: [['-1', ['back', 'back', 'back']], ['-3', ['back', 'back']], ['forward', ['forward', 'forward']], ['-5'], ['colder']]
    .map(([guess, walk]) => [guess, walk && (async page => { for (const step of walk) await page.click(`${planks} [data-practice-step="${step}"]`); })]),
  // The opening review on four lights worth 8, 4, 2 and 1.
  review: [['1101', page => lights(page, '1101')], ['6', page => lights(page, '0110')], [chapter4.review.rounds[2].answer]]
};

const lit = [0, 0, 0, 0];
async function lights(page, pattern) {
  for (const [index, bit] of [...pattern].map(Number).entries()) {
    if (lit[index] !== bit) { await page.click(`${review} [data-practice-light="${index}"]`); lit[index] = bit; }
  }
}

async function playMoments(page, id, lab, scope = '.practice-moments') {
  for (const [guess, act, first] of moments[id]) {
    if (first) await first(page);
    await page.click(`${scope} [data-practice-choice="${guess}"]`);
    if (act) await act(page, lab);
    await page.waitForSelector(`${scope} [data-practice-next]`);
    const said = await page.locator(`${scope} .practice-moment`).textContent();
    assert.ok(!said.includes('That one comes back later') && !said.includes('Essa volta'), `${id}: every guess matched`);
    await page.click(`${scope} [data-practice-next]`);
  }
  await page.waitForSelector(`${scope} [data-practice-restart]`);
}

const answer = (page, choice) => page.click(`.practice-moments .practice-challenge [data-practice-challenge="${choice}"]`);

const challenges = {
  async clock(page) { await presses(page, ['reset', 'tick', 'tick', 'hold', 'tick']); await answer(page, '2'); },
  async route(page) { await presses(page, ['clear', 'forward', 'forward', 'right', 'forward', ...steps(4)]); },
  async instructions(page, lab) { await lab.reset(); await lab.send('0010'); await lab.send('0101'); },
  async cpu(page) { await presses(page, ['reset', 'phase', 'phase', 'phase']); await answer(page, 'execute'); },
  async branch(page) { await presses(page, ['reset', ...steps(14)]); },
  async pixels(page) {
    await presses(page, ['reset', 'step', 'step']);
    await answer(page, '101');
    await presses(page, ['operand', 'step', 'step']);
    await answer(page, '110');
  }
};

// “Orders in words” opens under the route once its challenge is done: the moments, then a
// prediction before the challenge's program runs.
async function playOrders(page) {
  await page.waitForSelector(`${orders}:not([hidden])`);
  await playMoments(page, 'orders', null, orders);
  assert.equal(await page.locator(`${orders} [data-practice-run]`).isDisabled(), true, 'the program waits for a guess');
  assert.match(await page.locator(`${orders} .practice-challenge`).textContent(), /Antes de rodar, pense/);
  await page.click(`${orders} .practice-challenge [data-practice-challenge="${extra.challenge.answer}"]`);
  assert.match(await page.locator(`${orders} .practice-challenge`).textContent(), /Desafio cumprido/);
  assert.equal(await page.locator(`${orders} .practice-challenge a[href="#instructions"]`).count(), 1);
}

// At ADD −1 Lumi and Tico find adding with a minus sign strange; the child says “Not yet”,
// walks Tico's planks, and the count goes on above.
async function playBehindZero(page) {
  assert.match(await page.locator('.practice-moments .practice-moment').textContent(), /Somar não deixa o número maior/);
  assert.equal(await page.locator(`${planks}:not([hidden])`).count(), 0, 'the planks wait for the answer');
  await page.click('.practice-moments [data-practice-way="new"]');
  await page.waitForSelector(`${planks}:not([hidden])`);
  assert.match(await page.locator(`${planks} .practice-signal`).textContent(), /O Tico está no 2/);
  assert.match(await page.locator('.practice-moments .practice-moment').textContent(), /tábuas do cais/);
  assert.equal(await page.locator('.practice-moments [data-practice-choice]').count(), 0, 'the count waits for the planks');
  await playMoments(page, 'behind', null, planks);
  assert.match(await page.locator(`${planks} .practice-challenge`).textContent(), /Vamos voltar à contagem/);
  await page.waitForSelector('.practice-moments [data-practice-choice="2"]');
}

// Mission 4: the guess first, then the buttons on the Glowbox, then Show.
const missionMoves = [['LOAD', ['power', 'a', 'capture', 'load-cpu']], ['Decode', ['phase']], ['4', ['phase', 'phase']],
  ['no', ['clock']], ['no', ['phase', 'phase']], ['5', ['phase']]];

test('the whole of chapter 4 can be played in Portuguese, from the opening to the closing', { skip: missing }, async () => {
  const { page, errors, close } = await freshPage(browser);
  await page.goto(`${server.url}?lang=pt-BR#clock`);
  await page.waitForSelector('#lesson .practice-moments');
  await readOpening(page);
  assert.match(await page.locator('.practice-scene').textContent(), /Revisão de abertura/);
  await playMoments(page, 'review', null, review);
  assert.match(await page.locator(review).textContent(), /Revisão feita/);
  for (const id of ids) {
    await openLesson(page, id);
    const lab = codebookDriver(page);
    await playMoments(page, id, lab);
    await challenges[id](page, lab);
    await page.waitForSelector('#challenge .practice-done:not([hidden])');
    assert.match(await page.locator('.practice-moments .practice-challenge').textContent(), /Logo depois, na estação/);
    if (id === 'route') await playOrders(page);
    await page.screenshot({ path: join(shots, `chapter4-${id}-pt-BR.png`), fullPage: true });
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
  assert.match(await page.locator('.practice-mission').textContent(), /Missão cumprida.*pensou sozinha/s);
  await page.screenshot({ path: join(shots, 'chapter4-mission-pt-BR.png'), fullPage: true });
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('computer-workshop:challenges')));
  assert.deepEqual(saved.sort(), [...ids, extra.name, behind.name, 'mission-4', chapter4.review.name, 'opening-clock'].sort());
  await page.reload();
  await page.waitForSelector('#lesson .practice-moments');
  assert.match(await page.locator('.practice-mission').textContent(), /Missão cumprida/);
  await openLesson(page, 'clock');
  assert.match(await page.locator(review).textContent(), /Revisão feita/, 'the review stays done, like the mission');
  assert.deepEqual(errors, []);
  await close();
});

test('a codebook moment waits for Send: turning bits alone does not answer it', { skip: missing }, async () => {
  const { page, errors, close } = await freshPage(browser);
  await page.goto(`${server.url}?lang=en#instructions`);
  await page.waitForSelector('#lesson .practice-moments');
  await page.click('.practice-moments [data-practice-choice="0010"]');
  await presses(page, ['bit2']);
  assert.equal(await page.locator('.practice-moments [data-practice-next]').count(), 0, 'turning a bit is not sending');
  await presses(page, ['send']);
  await page.waitForSelector('.practice-moments [data-practice-next]');
  assert.doesNotMatch(await page.locator('.practice-moments .practice-moment').textContent(), /\b(right|wrong|correct)\b/i);
  assert.deepEqual(errors, []);
  await close();
});

test('a child who knows −1 may go straight to the count, and the planks help after a miss', { skip: missing }, async () => {
  const { page, errors, close } = await freshPage(browser);
  await page.goto(`${server.url}?lang=pt-BR#branch`);
  await page.waitForSelector('#lesson .practice-moments');
  for (const [guess, act] of moments.branch.slice(0, 2)) {
    await page.click(`.practice-moments [data-practice-choice="${guess}"]`);
    await act(page);
    await page.click('.practice-moments [data-practice-next]');
  }
  await page.click('.practice-moments [data-practice-way="know"]');
  assert.match(await page.locator('.practice-moments .practice-moment').textContent(), /mesmo assim/, 'Tico invites to the planks anyway');
  await page.click('.practice-moments [data-practice-way="count"]');
  assert.equal(await page.locator(`${planks}:not([hidden])`).count(), 0, '“Direto para a contagem” goes straight on');
  await page.click('.practice-moments [data-practice-choice="4"]');
  await presses(page, ['reset', ...steps(4)]);
  await page.waitForSelector(`${planks}:not([hidden])`);
  assert.match(await page.locator('.practice-moments .practice-moment').textContent(), /tábuas aqui embaixo ajudam/);
  assert.equal(await page.locator('.practice-moments [data-practice-next]').count(), 0, 'the count waits for the planks');
  await playMoments(page, 'behind', null, planks);
  await page.waitForSelector('.practice-moments [data-practice-next]');
  assert.deepEqual(errors, []);
  await close();
});

for (const language of ['en', 'pt-BR']) {
  test(`the six lessons fit a tablet screen with the new pieces (${language})`, { skip: missing }, async () => {
    const { page, errors, close } = await freshPage(browser, viewports.tablet);
    await page.goto(`${server.url}?lang=${language}#clock`);
    for (const id of ids) {
      await openLesson(page, id);
      const width = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
      assert.ok(width[0] <= width[1], `${id} has no sideways scroll`);
      await page.screenshot({ path: join(shots, `chapter4-${id}-${language}-tablet.png`), fullPage: true });
    }
    assert.deepEqual(errors, []);
    await close();
  });
}
