// Usage: node scripts/views.mjs <url> <viewsJsonPath> [width] [height]
// viewsJson: [{ "name": "01-hero", "pos": [x,y,z], "target": [x,y,z], "fov": 35, "auto": false, "js": "optional", "wait": 900, "t": 0 }]
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';

const url = process.argv[2] || 'http://127.0.0.1:5174/';
const views = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
const width = Number(process.argv[4] || 1400);
const height = Number(process.argv[5] || 900);
const outDir = process.argv[6] || 'shots';

const chrome = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const browser = await puppeteer.launch({
  executablePath: chrome,
  headless: 'new',
  args: [
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--ignore-gpu-blocklist',
    '--enable-webgl',
    '--use-angle=default',
    '--enable-unsafe-swiftshader',
    `--window-size=${width},${height}`,
    '--hide-scrollbars',
  ],
  defaultViewport: { width, height, deviceScaleFactor: 1 },
});
const page = await browser.newPage();
const errors = [];
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text());
  if (m.type() === 'warning') console.log('WARN:', m.text());
});
page.on('pageerror', (e) => errors.push('PAGEERROR: ' + (e.stack || e.message)));

fs.mkdirSync(outDir, { recursive: true });
try {
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForFunction('window.__app && window.__app.ready === true', { timeout: 20000 });
  await new Promise((r) => setTimeout(r, 1500));
  await page.evaluate(() => {
    const a = window.__app;
    a.controls.autoRotate = false;
    a.controls.enableDamping = false;
  });
  for (const v of views) {
    await page.evaluate((v) => {
      const a = window.__app;
      if (v.auto === true) {
        a.controls.autoRotate = true;
      } else {
        a.controls.autoRotate = false;
        if (v.pos) a.camera.position.set(...v.pos);
        if (v.target) a.controls.target.set(...v.target);
        if (v.fov) { a.camera.fov = v.fov; a.camera.updateProjectionMatrix(); }
        a.controls.update();
      }
      if (v.t != null) a.setTime && a.setTime(v.t);
      if (v.js) (0, eval)(v.js);
      return true;
    }, v);
    await new Promise((r) => setTimeout(r, v.wait ?? 1000));
    const file = path.join(outDir, v.name + '.png');
    await page.screenshot({ path: file, type: 'png' });
    console.log('shot', file);
  }
  const info = await page.evaluate(() => {
    const a = window.__app;
    const r = a.renderer.info;
    return { fps: a.fps, calls: r.render.calls, tris: r.render.triangles };
  });
  console.log('INFO:', JSON.stringify(info));
} catch (e) {
  errors.push('SCRIPT: ' + (e.stack || e.message));
}
console.log('ERRORS:', errors.length);
for (const e of errors.slice(0, 20)) console.log('  ' + e);
await browser.close();
