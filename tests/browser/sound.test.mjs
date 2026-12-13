// Sound (Leandro, 13/12/2026; docs/DECISOES.md): the relay arm clicks, the dock bell rings and
// the clock ticks after the child's press, and the switch in the header turns it all off and
// keeps the choice. The page gets a pretend speaker that only counts the notes.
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

// Replaces the browser's speaker before the page loads; each note started is counted.
async function countNotes(page) {
  await page.addInitScript(() => {
    window.notesPlayed = 0;
    window.AudioContext = class {
      state = 'running';
      currentTime = 0;
      destination = {};
      createGain() { return { gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect: to => to }; }
      createOscillator() { return { frequency: {}, connect: to => to, start() { window.notesPlayed++; }, stop() {} }; }
    };
  });
}

const notes = page => page.evaluate(() => window.notesPlayed);
const press = (page, action) => page.click(`section.lab [data-action="${action}"]`);

test('the relay clicks, the bell rings, the clock ticks, and the switch keeps the quiet', { skip: missing }, async () => {
  const { page, errors, close } = await freshPage(browser);
  await countNotes(page);
  await page.goto(`${server.url}?lang=pt-BR#relay`);
  await page.waitForSelector('section.lab [data-action="signal"]');
  const sound = page.locator('#sound');
  assert.equal(await sound.getAttribute('aria-checked'), 'true');
  assert.equal(await sound.getAttribute('aria-label'), 'Sons da oficina');
  assert.equal(await notes(page), 0, 'nothing plays by itself');

  await press(page, 'signal');
  assert.equal(await notes(page), 4, 'the arm clicks (1) and the bell rings (3)');
  await press(page, 'signal');
  assert.equal(await notes(page), 5, 'letting go only clicks');
  await press(page, 'battery');
  assert.equal(await notes(page), 5, 'the battery alone makes no sound');

  await sound.click();
  assert.equal(await sound.getAttribute('aria-checked'), 'false');
  await press(page, 'signal');
  assert.equal(await notes(page), 5, 'quiet when the switch is off');

  await page.goto(`${server.url}?lang=pt-BR#clock`);
  await page.reload();
  await page.waitForSelector('section.lab [data-action="tick"]');
  assert.equal(await page.locator('#sound').getAttribute('aria-checked'), 'false', 'the choice is kept');
  await press(page, 'tick');
  assert.equal(await notes(page), 0);
  await page.click('#sound');
  await press(page, 'tick');
  assert.equal(await notes(page), 1, 'one tick of the clock bell');
  assert.deepEqual(errors, []);
  await close();
});

test('the OR door rings the bell only in a case where the bell rings', { skip: missing }, async () => {
  const { page, errors, close } = await freshPage(browser);
  await countNotes(page);
  await page.goto(`${server.url}#either`);
  await page.waitForSelector('section.lab [data-action="test"]');
  await press(page, 'test');
  assert.equal(await notes(page), 0, 'no button pressed: the bell stays quiet');
  await press(page, 'a');
  await press(page, 'test');
  assert.equal(await notes(page), 3, 'left button: the bell rings');
  assert.deepEqual(errors, []);
  await close();
});
