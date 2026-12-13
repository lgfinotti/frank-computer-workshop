// Training again (Leandro, 13/12/2026): in each lesson the child can start the moments over,
// do a complete challenge again, open Tico's planks again and play a mission or review again.
// Nothing done is taken back: the saved list stays the same.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { serve, openBrowser, freshPage, browserMissing } from '../helpers/browser.mjs';
import { site } from '../helpers/paths.mjs';

const { chapter4 } = await import(site('moments.js'));
const missing = await browserMissing();
const key = 'computer-workshop:challenges';
let server;
let browser;

before(async () => {
  if (missing) return;
  server = await serve();
  browser = await openBrowser();
});
after(async () => {
  await browser?.close();
  await server?.close();
});

const press = (page, action) => page.click(`section.lab [data-action="${action}"]`);
const saved = page => page.evaluate(name => JSON.parse(localStorage.getItem(name) ?? '[]'), key);

// Opens a lesson with some steps already complete, as a child who played them before.
async function openWith(page, done, hash) {
  await page.goto(`${server.url}?lang=pt-BR`);
  await page.evaluate(([name, list]) => localStorage.setItem(name, JSON.stringify(list)), [key, done]);
  // Only the hash changes, so the page has to load again to read the saved list.
  await page.goto(`${server.url}?lang=pt-BR#${hash}`);
  await page.reload();
  await page.waitForSelector('#lesson .practice-moments');
}

test('the moments can start over once one is behind', { skip: missing }, async () => {
  const { page, errors, close } = await freshPage(browser);
  await openWith(page, [], 'clock');
  const count = '.practice-moments .practice-moment .practice-count';
  assert.equal(await page.locator('.practice-moments [data-practice-restart]').count(), 0, 'nothing to start over on the first moment');
  await page.click('.practice-moments [data-practice-choice="2"]');
  for (const action of ['reset', 'tick', 'tick']) await press(page, action);
  await page.click('.practice-moments [data-practice-next]');
  assert.match(await page.locator(count).textContent(), /Momento 2 de 4/);
  await page.click('.practice-moments [data-practice-restart]');
  assert.match(await page.locator(count).textContent(), /Momento 1 de 4/);
  assert.deepEqual(errors, []);
  await close();
});

test('a complete challenge can be done again, and stays complete', { skip: missing }, async () => {
  const { page, errors, close } = await freshPage(browser);
  await openWith(page, ['clock'], 'clock');
  assert.match(await page.locator('.practice-moments .practice-challenge').textContent(), /Desafio cumprido/);
  await page.click('.practice-moments .practice-challenge [data-practice-redo]');
  assert.doesNotMatch(await page.locator('.practice-moments .practice-challenge').textContent(), /Desafio cumprido/);
  assert.equal(await page.locator('#challenge .practice-done').isVisible(), true, 'the sign stays while doing it again');
  for (const action of ['reset', 'tick', 'tick', 'hold', 'tick']) await press(page, action);
  await page.click('.practice-moments .practice-challenge [data-practice-challenge="2"]');
  assert.match(await page.locator('.practice-moments .practice-challenge').textContent(), /Desafio cumprido/);
  assert.deepEqual(await saved(page), ['clock']);
  assert.deepEqual(errors, []);
  await close();
});

test('Tico’s planks open again after “Skip or go back”', { skip: missing }, async () => {
  const { page, errors, close } = await freshPage(browser);
  await openWith(page, ['branch', 'behind-zero'], 'branch');
  const planks = `[data-practice-part="${chapter4.lessons.branch.detour.name}"]`;
  assert.equal(await page.locator(`${planks}:not([hidden])`).count(), 0);
  await page.click('.practice-moments [data-practice-open-detour]');
  await page.waitForSelector(`${planks}:not([hidden])`);
  assert.match(await page.locator(`${planks} .practice-signal`).textContent(), /O Tico está no 2/);
  await page.waitForSelector(`${planks} [data-practice-choice]`);
  assert.deepEqual((await saved(page)).sort(), ['behind-zero', 'branch']);
  assert.deepEqual(errors, []);
  await close();
});

test('a part after a lesson can do its challenge again', { skip: missing }, async () => {
  const { page, errors, close } = await freshPage(browser);
  const orders = `[data-practice-part="${chapter4.lessons.route.extra.name}"]`;
  await openWith(page, ['route', 'orders-in-words'], 'route');
  await page.waitForSelector(`${orders}:not([hidden])`);
  await page.click(`${orders} .practice-challenge [data-practice-redo]`);
  assert.match(await page.locator(`${orders} .practice-challenge`).textContent(), /Antes de rodar, pense/);
  assert.deepEqual((await saved(page)).sort(), ['orders-in-words', 'route']);
  assert.deepEqual(errors, []);
  await close();
});

test('a complete mission can be played again from the first step', { skip: missing }, async () => {
  const { page, errors, close } = await freshPage(browser);
  await openWith(page, ['mission-4'], chapter4.mission.after);
  assert.match(await page.locator('.practice-mission').textContent(), /Missão cumprida/);
  await page.click('.practice-mission [data-practice-board="redo"]');
  assert.match(await page.locator('.practice-mission .practice-count').textContent(), /1/);
  assert.ok(await page.locator('.practice-mission [data-practice-mission]').count() > 0, 'the first step asks for the guess again');
  assert.deepEqual(await saved(page), ['mission-4']);
  assert.deepEqual(errors, []);
  await close();
});
