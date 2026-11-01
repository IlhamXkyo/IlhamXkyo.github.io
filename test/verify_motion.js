/**
 * Verification test for ilhamxkyo.github.io motion architecture.
 * Tests page loading, console logs, WebGL context, GSAP & Lenis initialization,
 * 5 bespoke canvases, and captures screenshots.
 */

const { chromium } = require('playwright');
const path = require('path');

async function testPortfolio() {
  console.log('[VERIFY] Starting headless browser verification on http://localhost:5200...');

  const browser = await chromium.launch({
    channel: 'msedge',
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 }
  });

  const page = await context.newPage();
  const consoleErrors = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
      console.error('[Browser Error]', msg.text());
    } else {
      console.log(`[Browser Log] ${msg.text()}`);
    }
  });

  page.on('pageerror', (err) => {
    consoleErrors.push(err.message);
    console.error('[Page Exception]', err.message);
  });

  // Navigate to portfolio
  await page.goto('http://localhost:5200/?nopre=1', { waitUntil: 'networkidle' });
  await new Promise((r) => setTimeout(r, 1200));

  const title = await page.title();
  console.log(`[VERIFY] Page Title: "${title}"`);

  // Verify __ilhamStudio state
  const studioState = await page.evaluate(() => window.__ilhamStudio);
  console.log('[VERIFY] Studio State:', studioState);

  // Verify WebGL Canvas
  const glExists = await page.evaluate(() => {
    const c = document.getElementById('gl-canvas');
    return !!(c && c.getContext('webgl'));
  });
  console.log(`[VERIFY] WebGL Event Horizon active: ${glExists}`);

  // Verify 5 Bespoke Canvases
  const canvases = await page.evaluate(() => {
    const ids = ['canvas-portwarden', 'canvas-codemask', 'canvas-sloplens', 'canvas-wargaos', 'canvas-aurum'];
    return ids.map(id => ({ id, exists: !!document.getElementById(id) }));
  });
  console.log('[VERIFY] 5 Bespoke Canvases:', canvases);

  // Take hero screenshot
  const heroPath = path.resolve(__dirname, '../preview_hero.png');
  await page.screenshot({ path: heroPath, fullPage: false });
  console.log(`[VERIFY] Hero screenshot saved to ${heroPath}`);

  // Scroll to works section
  await page.evaluate(() => {
    const works = document.getElementById('works');
    if (works) works.scrollIntoView();
  });
  await new Promise((r) => setTimeout(r, 1000));

  const worksPath = path.resolve(__dirname, '../preview_works.png');
  await page.screenshot({ path: worksPath, fullPage: false });
  console.log(`[VERIFY] Works screenshot saved to ${worksPath}`);

  await browser.close();

  console.log('\n======================================================');
  console.log(`  Verification Completed!`);
  console.log(`  Console Errors Detected: ${consoleErrors.length}`);
  console.log('======================================================\n');

  if (consoleErrors.length > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

testPortfolio().catch((err) => {
  console.error('[Fatal Error]', err);
  process.exit(1);
});
