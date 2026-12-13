// Starts a tiny static server for the site and opens Chromium with Playwright.
// Playwright lives only in tests/ (tests/package.json). The site has no packages.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { root } from './paths.mjs';

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };

// Serves one copy of the site: this one, or the original Akita kept (see original.mjs).
export async function serve(folder = root) {
  const server = createServer(async (request, response) => {
    const path = decodeURIComponent(new URL(request.url, 'http://x').pathname);
    const file = normalize(join(folder, path.endsWith('/') ? path + 'index.html' : path));
    if (!file.startsWith(folder) || file.includes('/tests/') || file.includes('/.git/')) return response.writeHead(404).end();
    try {
      const body = await readFile(file);
      response.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' }).end(body);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  return { url: `http://127.0.0.1:${server.address().port}/`, close: () => new Promise(resolve => server.close(resolve)) };
}

async function playwright() {
  try {
    return await import('playwright');
  } catch {
    // Claude's cloud machine already has Playwright here; GitHub installs it in tests/.
    return await import('/opt/node-tools/node_modules/playwright/index.mjs');
  }
}

// The chapter's opening shows one line at a time; this reads it to the end, as a child would.
export async function readOpening(page) {
  while (await page.locator('.practice-scene [data-practice-line]').count()) await page.click('.practice-scene [data-practice-line]');
}

export const viewports = { desktop: { width: 1280, height: 900 }, tablet: { width: 820, height: 1180 } };

// The cloud machine where Claude works has no browser to download. There the browser
// tests are skipped and say so; GitHub runs them on every push.
// GitHub sets REQUIRE_BROWSER=1, so a missing browser there fails instead of skipping.
export async function browserMissing() {
  const reason = await findBrowser();
  if (reason && process.env.REQUIRE_BROWSER) throw new Error(reason);
  return skipFor(reason);
}

// The value for a test's `skip`. Never an empty string: Node takes '' as “skip” and then
// counts a failure as skipped, which left the gate green (docs/ACHADOS.md 3).
export const skipFor = reason => reason || false;

async function findBrowser() {
  try {
    const { chromium } = await playwright();
    const { existsSync } = await import('node:fs');
    return existsSync(chromium.executablePath()) ? '' : 'no Chromium here (run npx playwright install chromium)';
  } catch {
    return 'Playwright is not installed (cd tests && npm install)';
  }
}

export async function openBrowser() {
  const { chromium } = await playwright();
  return chromium.launch();
}

// A fresh page that records every console error and page crash.
// The lesson lock starts on for a new visitor; these tests walk the lessons freely, as an adult
// with the lock off would, unless `lock: 'on'` asks for a first visit as it really is.
export async function freshPage(browser, viewport = viewports.desktop, { lock = 'off' } = {}) {
  const context = await browser.newContext({ viewport, reducedMotion: 'reduce' });
  if (lock === 'off') await context.addInitScript(() => {
    if (localStorage.getItem('computer-workshop:lock') === null) localStorage.setItem('computer-workshop:lock', 'off');
  });
  const page = await context.newPage();
  const errors = [];
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('pageerror', error => errors.push(error.message));
  return { page, errors, close: () => context.close() };
}
