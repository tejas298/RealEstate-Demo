// Usage: npx vite (in another terminal), then: node tools/render-images.cjs [port] [shot ...]
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
(async () => {
  const port = process.argv[2] || 5173;
  const only = process.argv.slice(3);
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.error('page error:', e.message));
  await page.goto(`http://localhost:${port}/tools/render.html`);
  await page.waitForFunction(() => window.__ready, null, { timeout: 60000 });
  const shots = only.length ? only : await page.evaluate(() => window.SHOTS);
  for (const name of shots) {
    const url = await page.evaluate((n) => { document.body.innerHTML = ''; return window.renderShot(n); }, name);
    const out = path.join(__dirname, '..', 'public', 'images', `${name}.jpg`);
    fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'));
    console.log('wrote', out);
  }
  await browser.close();
})();
