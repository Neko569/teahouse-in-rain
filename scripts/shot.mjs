import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';

const url = process.argv[2] || 'http://127.0.0.1:5173/';
const out = process.argv[3] || 'shots/shot.png';
const width = Number(process.argv[4] || 1600);
const height = Number(process.argv[5] || 1000);
const waitMs = Number(process.argv[6] || 2600);
const evalCode = process.argv[7] || '';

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
const logs = [];
const errors = [];
page.on('console', (m) => {
  const t = m.type();
  logs.push(`[${t}] ${m.text()}`);
  if (t === 'error') errors.push(m.text());
});
page.on('pageerror', (e) => errors.push('PAGEERROR: ' + (e.stack || e.message)));
page.on('requestfailed', (r) => errors.push('REQFAIL: ' + r.url() + ' ' + (r.failure()?.errorText || '')));

const t0 = Date.now();
try {
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForFunction('window.__app && window.__app.ready === true', { timeout: 20000 });
  const tReady = Date.now() - t0;
  await new Promise((r) => setTimeout(r, waitMs));
  if (evalCode) {
    const res = await page.evaluate(evalCode);
    console.log('EVAL:', JSON.stringify(res));
    await new Promise((r) => setTimeout(r, 900));
  }
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await page.screenshot({ path: out, type: 'png' });
  const info = await page.evaluate(() => {
    const a = window.__app;
    const r = a.renderer.info;
    return {
      fps: a.fps,
      calls: r.render.calls,
      tris: r.render.triangles,
      geometries: r.memory.geometries,
      textures: r.memory.textures,
      programs: r.programs?.length,
      objects: (() => { let n = 0, m = 0, l = 0; a.scene.traverse((o) => { n++; if (o.isMesh) m++; if (o.isLight) l++; }); return { n, m, l }; })(),
      cam: a.camera.position.toArray().map((v) => +v.toFixed(2)),
      reg: Object.fromEntries(Object.entries(a.reg).map(([k, v]) => [k, v.length])),
    };
  });
  console.log('READY_MS:', tReady);
  console.log('INFO:', JSON.stringify(info));
} catch (e) {
  errors.push('SCRIPT: ' + (e.stack || e.message));
  try { fs.mkdirSync(path.dirname(out), { recursive: true }); await page.screenshot({ path: out.replace(/\.png$/, '-error.png'), type: 'png' }); } catch {}
}
console.log('ERRORS:', errors.length);
for (const e of errors.slice(0, 25)) console.log('  ' + e);
console.log('LOGS:', logs.length);
for (const l of logs.filter((x) => !x.startsWith('[log]') && !x.startsWith('[info]')).slice(0, 25)) console.log('  ' + l);
for (const l of logs.filter((x) => x.startsWith('[log]') || x.startsWith('[info]')).slice(0, 12)) console.log('  ' + l);
await browser.close();
