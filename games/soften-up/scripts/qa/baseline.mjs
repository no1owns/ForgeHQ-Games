// Repeatable browser smoke test for Soften Up — see ../README.md ("Testing")
// for how to run this. No npm/build step: plain Node + the `playwright`
// package, which must be resolvable (either installed globally in the
// environment, as it is in Claude Code's sandbox, or via a sibling
// node_modules — see that README for both paths).
//
// Usage: BASE_URL=http://localhost:PORT/games/soften-up/ node baseline.mjs
// Expects a static server already running (e.g. `python3 -m http.server`
// from the repo root) — this script does not start one itself, so it can
// be pointed at any already-running server (local, CI, etc).
import { chromium, devices } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const BASE = process.env.BASE_URL || 'http://localhost:8731/games/soften-up/';
const OUT = process.env.QA_OUT_DIR || path.join(here, '..', '..', 'docs', 'qa', 'baseline');
fs.mkdirSync(OUT, { recursive: true });

const results = [];
function log(section, msg) {
  console.log(`[${section}] ${msg}`);
  results.push({ section, msg, t: Date.now() });
}

async function canvasRect(page) {
  return page.locator('#world').boundingBox();
}

// Default camera/zoom (cam={x:500,y:340}, zoom=1) makes canvas-internal coords
// equal world coords, since W/2 - cam.x*zoom = 500-500 = 0 offset. Scale is
// rect.width/1000 (canvas intrinsic width attr).
function worldToScreen(rect, wx, wy) {
  const scale = rect.width / 1000;
  return { x: rect.x + wx * scale, y: rect.y + wy * scale };
}

async function clickWorld(page, rect, wx, wy) {
  const { x, y } = worldToScreen(rect, wx, wy);
  await page.mouse.click(x, y);
}

async function tapWorld(page, rect, wx, wy) {
  const { x, y } = worldToScreen(rect, wx, wy);
  await page.touchscreen.tap(x, y);
}

async function getMarks(page) {
  return page.evaluate(() => [...document.querySelectorAll('#marks span')].map(s => s.className === 'done'));
}

async function getHint(page) {
  return page.evaluate(() => document.getElementById('hint').textContent);
}

async function runDesktopPass(browser) {
  const section = 'desktop-1280x800';
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  const consoleErrors = [];
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
  page.on('pageerror', (e) => consoleErrors.push('pageerror: ' + e.message));

  const t0 = Date.now();
  await page.goto(BASE, { waitUntil: 'load' });
  const loadMs = Date.now() - t0;
  log(section, `page load: ${loadMs}ms`);

  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/${section}-01-title.png` });
  log(section, 'captured title screen');

  // Title artwork actually loaded (not broken image) — check natural size via a probe image.
  const titleImgOk = await page.evaluate(async () => {
    const img = new Image();
    img.src = 'assets/title-screen.png';
    await img.decode().catch(() => {});
    return img.naturalWidth > 0;
  });
  log(section, `title-screen.png decodes: ${titleImgOk}`);

  await page.click('#play');
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/${section}-02-gameplay-start.png` });
  log(section, 'clicked Play, captured gameplay start');

  const rect = await canvasRect(page);
  log(section, `canvas rect: ${JSON.stringify(rect)}`);

  // Puzzle 1: invite the lonely figure (id0 @125,395), walk toward bench (235,300).
  await clickWorld(page, rect, 125, 395);
  await page.waitForTimeout(150);
  const hintAfterInvite1 = await getHint(page);
  log(section, `puzzle1 invite hint: "${hintAfterInvite1}"`);
  await clickWorld(page, rect, 235, 300);
  await page.waitForTimeout(2500);
  let marks = await getMarks(page);
  log(section, `puzzle1 solved: ${marks[0]}`);
  await page.screenshot({ path: `${OUT}/${section}-03-puzzle1-solved.png` });

  // Puzzle 2: invite both helpers (id2 @385,485, id3 @620,520), walk to crate (520,440).
  await clickWorld(page, rect, 385, 485);
  await page.waitForTimeout(150);
  await clickWorld(page, rect, 620, 520);
  await page.waitForTimeout(150);
  await clickWorld(page, rect, 520, 440);
  await page.waitForTimeout(3000);
  marks = await getMarks(page);
  log(section, `puzzle2 solved: ${marks[1]}`);
  await page.screenshot({ path: `${OUT}/${section}-04-puzzle2-solved.png` });

  // Puzzle 3: tap the closed tea stall directly (905,275).
  await clickWorld(page, rect, 905, 275);
  await page.waitForTimeout(800);
  marks = await getMarks(page);
  log(section, `puzzle3 solved: ${marks[2]}`);
  await page.screenshot({ path: `${OUT}/${section}-05-puzzle3-solved.png` });

  // Completion screen.
  await page.waitForTimeout(1500);
  const endVisible = await page.evaluate(() => !document.getElementById('end').hidden);
  log(section, `end screen visible: ${endVisible}`);
  await page.screenshot({ path: `${OUT}/${section}-06-end-screen.png` });

  // Restart.
  await page.click('#again');
  await page.waitForTimeout(400);
  marks = await getMarks(page);
  log(section, `after restart, marks reset: ${JSON.stringify(marks)}`);
  await page.screenshot({ path: `${OUT}/${section}-07-after-restart.png` });

  // Sound toggle.
  await page.click('#sound');
  const soundOn = await page.evaluate(() => document.getElementById('sound').getAttribute('aria-pressed'));
  log(section, `sound toggled, aria-pressed=${soundOn}`);

  // Pan mode: switch to pan, drag, confirm camera actually moved (scene shifts).
  await page.click('#pan');
  const beforePan = await page.screenshot();
  const panStart = worldToScreen(rect, 500, 340);
  await page.mouse.move(panStart.x, panStart.y);
  await page.mouse.down();
  await page.mouse.move(panStart.x - 150, panStart.y - 80, { steps: 10 });
  await page.mouse.up();
  await page.waitForTimeout(200);
  const afterPan = await page.screenshot();
  log(section, `pan drag produced a different frame: ${!beforePan.equals(afterPan)}`);
  await page.screenshot({ path: `${OUT}/${section}-08-panned.png` });

  // Zoom in/out.
  await page.click('#move');
  await page.click('#zin');
  await page.click('#zin');
  await page.waitForTimeout(150);
  await page.screenshot({ path: `${OUT}/${section}-09-zoomed-in.png` });
  await page.click('#zout');
  await page.click('#zout');
  await page.waitForTimeout(150);
  await page.screenshot({ path: `${OUT}/${section}-10-zoomed-out.png` });

  // Keyboard movement.
  await page.click('#reset');
  await page.waitForTimeout(300);
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(600);
  await page.keyboard.up('ArrowRight');
  await page.waitForTimeout(200);
  await page.screenshot({ path: `${OUT}/${section}-11-keyboard-move.png` });
  log(section, 'keyboard movement exercised (ArrowRight)');

  log(section, `console errors: ${consoleErrors.length ? JSON.stringify(consoleErrors) : 'none'}`);

  await context.close();
}

async function runMobilePass(browser, name, deviceOpts) {
  const section = name;
  const context = await browser.newContext({ ...deviceOpts });
  const page = await context.newPage();
  const consoleErrors = [];
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
  page.on('pageerror', (e) => consoleErrors.push('pageerror: ' + e.message));

  await page.goto(BASE, { waitUntil: 'load' });
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/${section}-01-title.png` });
  log(section, 'captured title screen');

  await page.tap('#play');
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/${section}-02-gameplay-start.png` });

  const rect = await canvasRect(page);
  log(section, `canvas rect: ${JSON.stringify(rect)}`);

  // Puzzle 1 via touch taps.
  await tapWorld(page, rect, 125, 395);
  await page.waitForTimeout(150);
  await tapWorld(page, rect, 235, 300);
  await page.waitForTimeout(2500);
  let marks = await getMarks(page);
  log(section, `puzzle1 solved via touch: ${marks[0]}`);
  await page.screenshot({ path: `${OUT}/${section}-03-puzzle1-solved.png` });

  // Check button/touch target sizes for accessibility (44px guidance).
  const toolSizes = await page.evaluate(() => [...document.querySelectorAll('#tools button')].map(b => {
    const r = b.getBoundingClientRect();
    return { id: b.id, w: Math.round(r.width), h: Math.round(r.height) };
  }));
  log(section, `tool button sizes: ${JSON.stringify(toolSizes)}`);

  // Landscape-vs-portrait layout screenshot is captured by caller via viewport choice.
  log(section, `console errors: ${consoleErrors.length ? JSON.stringify(consoleErrors) : 'none'}`);
  await context.close();
}

const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
await runDesktopPass(browser);
await runMobilePass(browser, 'mobile-iphone13-portrait', { ...devices['iPhone 13'] });
await runMobilePass(browser, 'mobile-iphone13-landscape', {
  ...devices['iPhone 13 landscape'],
});
await runMobilePass(browser, 'mobile-android-small-portrait', { viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true });
await browser.close();

fs.writeFileSync(`${OUT}/results.json`, JSON.stringify(results, null, 2));
console.log('\nDONE. Results written to', `${OUT}/results.json`);
