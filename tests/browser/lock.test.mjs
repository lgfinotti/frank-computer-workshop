// The lesson lock starts on (Leandro, 13/12/2026): on a first visit the first lesson is open,
// the next one waits for the challenge, and the adult can turn the lock off in the guide.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { serve, openBrowser, freshPage, browserMissing } from '../helpers/browser.mjs';

const missing = await browserMissing();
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

test('a first visit: lesson 1 open, lesson 2 waits for the challenge', { skip: missing }, async () => {
  const { page, errors, close } = await freshPage(browser, undefined, { lock: 'on' });
  await page.goto(`${server.url}?lang=pt-BR#power`);
  await page.waitForSelector('#lesson .practice-moments');
  assert.equal(await page.locator('#lesson .practice-locked').count(), 0, 'lesson 1 is open');
  await page.goto(`${server.url}?lang=pt-BR#relay`);
  await page.waitForSelector('#lesson .practice-locked');
  assert.equal(await page.locator('#lesson section.lab').isHidden(), true, 'the lab waits');
  assert.deepEqual(errors, []);
  await close();
});

test('the adult turns the lock off in the guide and lesson 2 opens', { skip: missing }, async () => {
  const { page, errors, close } = await freshPage(browser, undefined, { lock: 'on' });
  await page.goto(`${server.url}?lang=pt-BR#relay`);
  await page.waitForSelector('#lesson .practice-locked');
  await page.click('#open-guide');
  await page.uncheck('.practice-lock input');
  assert.equal(await page.evaluate(() => localStorage.getItem('computer-workshop:lock')), 'off');
  await page.reload();
  await page.waitForSelector('#lesson .practice-moments');
  assert.equal(await page.locator('#lesson .practice-locked').count(), 0);
  assert.deepEqual(errors, []);
  await close();
});
