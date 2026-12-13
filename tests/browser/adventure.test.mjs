// Akita's lighthouse adventure leads to the lessons (Leandro, 13/12/2026, "Pode ligar"): once
// part 1 works, the scene offers chapter 1; with the lock on, part 2 waits for chapter 1's
// challenges, and with them complete the adventure goes on as Akita made it.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { serve, openBrowser, freshPage, browserMissing } from '../helpers/browser.mjs';

const missing = await browserMissing();
const chapter1 = ['power', 'relay', 'gates', 'either', 'invert', 'rules'];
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

// Lights the lighthouse: the first part of the adventure, as a learner does it.
async function lightPartOne(page) {
  await page.goto(`${server.url}?lang=pt-BR#build`);
  await page.waitForSelector('#build [data-board-action]');
  for (const action of ['fit', 'power', 'lamp']) {
    await page.locator(`#build [data-board-action="${action}"]:not(:disabled)`).first().click();
  }
  await page.waitForSelector('#build .scene-lessons');
}

test('lock on: part 1 offers chapter 1 and part 2 waits for its challenges', { skip: missing }, async () => {
  const { page, errors, close } = await freshPage(browser, undefined, { lock: 'on' });
  await lightPartOne(page);
  const link = page.locator('#build .scene-lessons');
  assert.equal(await link.getAttribute('href'), '#power');
  assert.match(await link.textContent(), /Treine o capítulo 1 nas lições/);
  assert.match(await page.locator('#build .practice-adventure-wait').textContent(), /desafios do capítulo 1/);
  assert.equal(await page.locator('#build [data-board-action="next"]').count(), 0, 'part 2 waits');
  await link.click();
  await page.waitForSelector('#lesson .practice-moments');
  assert.deepEqual(errors, []);
  await close();
});

test('lock on, chapter 1 complete: the adventure goes on to part 2', { skip: missing }, async () => {
  const { page, errors, close } = await freshPage(browser, undefined, { lock: 'on' });
  await page.goto(`${server.url}?lang=pt-BR`);
  await page.evaluate(ids => localStorage.setItem('computer-workshop:challenges', JSON.stringify(ids)), chapter1);
  await page.reload();
  await lightPartOne(page);
  assert.equal(await page.locator('#build .practice-adventure-wait').count(), 0);
  await page.locator('#build [data-board-action="next"]').click();
  await page.waitForFunction(() => document.querySelector('#build .episode-label')?.textContent.includes('2'));
  assert.deepEqual(errors, []);
  await close();
});

test('lock off: the chapter is offered and part 2 opens right away, as in the original', { skip: missing }, async () => {
  const { page, errors, close } = await freshPage(browser);
  await lightPartOne(page);
  assert.equal(await page.locator('#build .practice-adventure-wait').count(), 0);
  assert.equal(await page.locator('#build [data-board-action="next"]').count(), 1);
  assert.deepEqual(errors, []);
  await close();
});
