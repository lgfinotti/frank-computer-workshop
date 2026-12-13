// Characterization in the browser. The same visits run on the site as Akita left it and
// on this copy, side by side. Everything the original shows must still be there, the same,
// once the new pieces (marked with data-practice) are set aside. Run on GitHub at every push.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { root, site } from '../helpers/paths.mjs';
import { serve, openBrowser, freshPage, viewports, browserMissing } from '../helpers/browser.mjs';
import { unpackOriginal } from '../helpers/original.mjs';

const { lessons } = await import(site('lessons.js'));
const missing = await browserMissing();
const shots = join(root, 'tests', 'artifacts', 'screens');
const languages = ['en', 'pt-BR'];
const sites = {};
let original;
let browser;

before(async () => {
  if (missing) return;
  original = unpackOriginal();
  sites.original = await serve(original.folder);
  sites.today = await serve();
  browser = await openBrowser();
  mkdirSync(shots, { recursive: true });
});
after(async () => {
  await browser?.close();
  await sites.original?.close();
  await sites.today?.close();
  original?.remove();
});

// What a reader and a screen reader get from one part of the page, without the new pieces.
function view(selector) {
  const element = document.querySelector(selector);
  if (!element) return null;
  const copy = element.cloneNode(true);
  copy.querySelectorAll('[data-practice]').forEach(node => node.remove());
  const said = node => (node.textContent || '').replace(/\s+/g, ' ').trim();
  return {
    text: said(copy),
    controls: [...copy.querySelectorAll('button, a[href], input, select, textarea, summary')].map(node => [
      node.tagName.toLowerCase(), said(node) || node.getAttribute('aria-label') || node.getAttribute('href'),
      node.disabled ? 'disabled' : '', node.getAttribute('aria-pressed') ?? '', node.getAttribute('aria-current') ?? ''
    ].join(' | ')),
    labels: [...copy.querySelectorAll('[aria-label], [role], img[alt], svg title')].map(node =>
      [node.getAttribute('role') ?? node.tagName.toLowerCase(), node.getAttribute('aria-label') ?? node.getAttribute('alt') ?? said(node)].join(' | '))
  };
}

async function look(page, selectors) {
  const result = {};
  for (const selector of selectors) result[selector] = await page.evaluate(view, selector);
  return result;
}

async function openLesson(page, id, title) {
  await page.evaluate(target => { location.hash = target; }, id);
  await page.waitForFunction(text => document.querySelector('#lesson-title')?.textContent === text, title);
}

// Runs the same visit on both sites and returns what each one showed.
async function both(visit, viewport) {
  const seen = {};
  for (const name of ['original', 'today']) {
    const { page, errors, close } = await freshPage(browser, viewport);
    seen[name] = await visit(page, sites[name].url, name);
    seen[name].errors = errors;
    await close();
  }
  return seen;
}

function same(seen) {
  assert.deepEqual(seen.original.errors, [], 'the original runs without errors');
  assert.deepEqual(seen.today.errors, [], 'this copy runs without errors');
  delete seen.original.errors;
  delete seen.today.errors;
  assert.deepEqual(seen.today, seen.original);
}

const lessonParts = ['.mission-quote', '.lesson-intro', '#lesson-title', 'section.lab', '#challenge', '.lesson-nav', '#trail'];

for (const language of languages) {
  for (const [size, viewport] of Object.entries(viewports)) {
    test(`all 21 lessons show what the original shows (${language}, ${size})`, { skip: missing }, async () => {
      same(await both(async (page, url, name) => {
        const pages = {};
        await page.goto(`${url}?lang=${language}#${lessons[0].id}`);
        for (const entry of lessons) {
          await openLesson(page, entry.id, entry.localize(language).title);
          pages[entry.id] = await look(page, lessonParts);
          await page.screenshot({ path: join(shots, `${name}-${entry.id}-${language}-${size}.png`), fullPage: true });
        }
        return pages;
      }, viewport));
    });
  }
}

// Presses every lab button once, in order, and compares what the lab says.
// Run is left out because it moves on a timer.
test('every lab answers its buttons as the original does', { skip: missing }, async () => {
  same(await both(async (page, url) => {
    const said = {};
    for (const language of languages) {
      await page.goto(`${url}?lang=${language}#${lessons[0].id}`);
      for (const entry of lessons) {
        await openLesson(page, entry.id, entry.localize(language).title);
        const steps = [await page.evaluate(view, '.lab .live')];
        const actions = await page.locator('.lab .controls [data-action]').evaluateAll(buttons => buttons.map(button => button.dataset.action));
        for (const action of actions) {
          if (action === 'run') continue;
          const button = page.locator(`.lab .controls [data-action="${action}"]`);
          if (await button.isDisabled()) { steps.push(action + ': disabled'); continue; }
          await button.click();
          steps.push(action, await page.evaluate(view, 'section.lab'));
        }
        said[`${entry.id} ${language}`] = steps;
      }
    }
    return said;
  }));
});

test('“Mark complete”, the trail and the guide work as in the original', { skip: missing }, async () => {
  same(await both(async (page, url) => {
    const steps = [];
    await page.goto(`${url}?lang=pt-BR#gates`);
    await page.waitForSelector('#lesson-title');
    await page.click('#mark-complete');
    steps.push(await look(page, ['#mark-complete', '#trail']));
    await page.reload();
    await page.waitForSelector('#lesson-title');
    steps.push(await look(page, ['#mark-complete', '#trail']));
    await page.click('#mark-complete');
    steps.push(await look(page, ['#mark-complete', '#trail']));
    await page.click('#open-guide');
    steps.push(await look(page, ['#guide-content']));
    return { steps };
  }));
});

test('the Glowbox is built the same way, part by part', { skip: missing }, async () => {
  same(await both(async (page, url, name) => {
    const steps = [];
    await page.goto(`${url}?lang=en#build`);
    await page.waitForSelector('#build [data-board-action]');
    // Presses the first enabled board button with each name, as a learner would.
    const press = async action => {
      const button = page.locator(`#build [data-board-action="${action}"]:not(:disabled)`).first();
      if (await button.count()) await button.click();
      steps.push(action, await look(page, ['#build']));
    };
    for (const action of ['fit', 'power', 'lamp', 'next', 'fit', 'bit-0', 'bit-1', 'bit-0', 'next', 'fit', 'bit-2',
      'capture', 'bit-2', 'next', 'fit', 'load-cpu', 'clock', 'clock', 'clock', 'clock', 'next', 'fit', 'load-screen',
      'screen-command', 'screen-command']) await press(action);
    await page.screenshot({ path: join(shots, `${name}-build-en.png`), fullPage: true });
    return { steps };
  }));
});
