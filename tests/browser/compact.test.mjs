// Chapter 1 says one line at a time, right above the lab, and lights the one thing to do now
// (Luiz, 9, got lost in the text on 13/12/2026; Leandro: “Pode começar”). Runs on GitHub.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { root, site } from '../helpers/paths.mjs';
import { serve, openBrowser, freshPage, browserMissing, readOpening } from '../helpers/browser.mjs';

const { chapter1, chapter2 } = await import(site('moments.js'));
const missing = await browserMissing();
const shots = join(root, 'tests', 'artifacts', 'screens');
const laptop = { width: 1024, height: 768 };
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

const glowing = page => page.evaluate(() => [...document.querySelectorAll('.practice-now')].map(node =>
  node.matches('section.lab') ? 'lab' : Object.keys(node.dataset).find(key => key.startsWith('practice')) ?? node.tagName.toLowerCase()));

// Both on screen at once: the panel's first line and the lab's first button.
async function sameScreen(page) {
  return page.evaluate(() => {
    const panel = document.querySelector('.practice-moments').getBoundingClientRect();
    const button = document.querySelector('section.lab [data-action]').getBoundingClientRect();
    return panel.top >= 0 && button.bottom <= innerHeight;
  });
}

test('the opening of chapter 1 comes one line at a time, in the panel above the lab', { skip: missing }, async () => {
  const { page, errors, close } = await freshPage(browser, laptop);
  await page.goto(`${server.url}?lang=pt-BR#power`);
  await page.waitForSelector('#lesson .practice-moments');
  assert.equal(await page.locator('#lesson .practice-panel').count(), 1, 'one place for the story, not a box above the title');
  assert.equal(await page.locator('.practice-moments .practice-scene').count(), 1);
  assert.ok(await page.locator('.practice-moments > .eyebrow').isHidden(), 'no “At the station” heading');
  await page.screenshot({ path: join(shots, 'compact-opening-pt-BR.png') });
  for (const [index, line] of chapter1.opening.entries()) {
    assert.equal(await page.locator('.practice-opening .practice-line').count(), 1);
    assert.match(await page.locator('.practice-opening').textContent(), new RegExp(line.text[1].slice(0, 12)));
    assert.deepEqual(await glowing(page), ['practiceLine'], `line ${index + 1}: only its button glows`);
    assert.ok(await page.locator('.practice-moment').isHidden());
    await page.click('.practice-scene [data-practice-line]');
  }
  assert.ok(await page.locator('.practice-scene').isHidden());
  assert.ok(await page.locator('.practice-moment').isVisible());
  assert.ok(await page.locator('.practice-label').isHidden(), 'no “Your guess” label');
  assert.deepEqual([...new Set(await glowing(page))], ['practiceChoice'], 'now the guesses glow');
  await page.waitForTimeout(800);
  assert.ok(await sameScreen(page), 'the guess and the lab fit on one laptop screen');
  await page.screenshot({ path: join(shots, 'compact-moment-pt-BR.png') });
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('computer-workshop:challenges')));
  assert.ok(saved.includes('opening-power'));
  await page.reload();
  await page.waitForSelector('#lesson .practice-moments');
  assert.ok(await page.locator('.practice-scene').isHidden(), 'once read, the opening does not come back');
  assert.ok(await page.locator('.practice-moment').isVisible());
  assert.deepEqual(errors, []);
  await close();
});

test('the glow moves to the lab while it is the lab’s turn, then to “Next”', { skip: missing }, async () => {
  const { page, errors, close } = await freshPage(browser, laptop);
  await page.goto(`${server.url}?lang=pt-BR#power`);
  await page.waitForSelector('#lesson .practice-moments');
  await readOpening(page);
  const lesson = chapter1.lessons.power;
  const [round] = lesson.rounds;
  const states = [false, true].flatMap(closed => [false, true].map(connected => ({ closed, connected, lit: closed && connected })));
  const target = states.find(state => round.when(state));
  const now = { closed: false, connected: true };
  const setLab = async state => {
    for (const [key, action] of [['closed', 'switch'], ['connected', 'battery']]) {
      if (now[key] !== state[key]) { await page.click(`section.lab [data-action="${action}"]`); now[key] = state[key]; }
    }
  };
  // The lab starts away from the moment's case, so the guess leaves the lab its turn.
  await setLab(states.find(state => !round.when(state)));
  await page.click(`.practice-moments [data-practice-choice="${lesson.answer(target)}"]`);
  assert.deepEqual(await glowing(page), ['lab'], 'the lab glows while the child tests');
  await page.waitForTimeout(800);
  assert.ok(await sameScreen(page), 'the task and the lab fit on one laptop screen');
  await setLab(target);
  await page.waitForSelector('.practice-moments [data-practice-next]');
  assert.deepEqual(await glowing(page), ['practiceNext']);
  await page.screenshot({ path: join(shots, 'compact-next-pt-BR.png') });
  assert.deepEqual(errors, []);
  await close();
});

test('with less motion asked for, the glow stays still', { skip: missing }, async () => {
  const { page, errors, close } = await freshPage(browser, laptop);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`${server.url}?lang=en#power`);
  await page.waitForSelector('#lesson .practice-now');
  const style = await page.evaluate(() => {
    const look = getComputedStyle(document.querySelector('.practice-now'));
    return [look.animationName, look.boxShadow];
  });
  assert.equal(style[0], 'none');
  assert.notEqual(style[1], 'none');
  assert.deepEqual(errors, []);
  await close();
});

test('chapter 2 keeps its opening box above the title: only chapter 1 changed', { skip: missing }, async () => {
  const { page, errors, close } = await freshPage(browser, laptop);
  await page.goto(`${server.url}?lang=pt-BR#${chapter2.first}`);
  await page.waitForSelector('#lesson .practice-moments');
  assert.equal(await page.locator('#lesson > .practice-scene, #lesson .practice-panel.practice-scene').count(), 1);
  assert.equal(await page.locator('.practice-compact, .practice-now').count(), 0);
  assert.deepEqual(errors, []);
  await close();
});
