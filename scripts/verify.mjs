// Functional check: animations advancing, drag rotate, wheel zoom, autorotate pause/resume, no UI DOM.
import puppeteer from 'puppeteer-core';

const url = process.argv[2] || 'http://127.0.0.1:5174/';
const browser = await puppeteer.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: 'new',
  args: ['--no-sandbox', '--ignore-gpu-blocklist', '--enable-webgl', '--enable-unsafe-swiftshader', '--window-size=1280,800'],
  defaultViewport: { width: 1280, height: 800, deviceScaleFactor: 1 },
});
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
await page.waitForFunction('window.__app && window.__app.ready === true', { timeout: 30000 });
await new Promise((r) => setTimeout(r, 1200));

const snap = () => page.evaluate(() => {
  const a = window.__app;
  const d = a.reg.doors.map((x) => ({ type: x.type, v: +(x.type === 'slide' ? x.obj.position[x.axis] : x.obj.rotation.y).toFixed(3) }));
  const dr = a.reg.drones.map((x) => x.obj.position.toArray().map((v) => +v.toFixed(3)));
  const holo = a.reg.holos.slice(0, 2).map((m) => Object.fromEntries(Object.entries(m.uniforms).filter(([, u]) => typeof u.value === 'number').map(([k, u]) => [k, +u.value.toFixed(3)])));
  const cam = a.camera.position.toArray().map((v) => +v.toFixed(3));
  return { t: +a.anim.t.toFixed(2), doors: d, drones: dr, holo, cam, auto: a.controls.autoRotate, dist: +a.camera.position.distanceTo(a.controls.target).toFixed(3) };
});

const s0 = await snap();
await new Promise((r) => setTimeout(r, 3000));
const s1 = await snap();
console.log('T0:', JSON.stringify(s0));
console.log('T1:', JSON.stringify(s1));

// DOM/UI check
const dom = await page.evaluate(() => ({
  bodyChildren: [...document.body.children].map((e) => e.tagName + '#' + e.id + '.' + e.className),
  buttons: document.querySelectorAll('button,input,select,textarea,a').length,
  text: document.body.innerText.trim().slice(0, 120),
  title: document.title,
  cursor: getComputedStyle(document.querySelector('#app canvas') || document.body).cursor,
}));
console.log('DOM:', JSON.stringify(dom));

// Drag rotate
const before = await snap();
await page.mouse.move(640, 400);
await page.mouse.down();
for (let i = 0; i < 12; i++) { await page.mouse.move(640 + (i + 1) * 22, 400 + i * 3); await new Promise((r) => setTimeout(r, 30)); }
await page.mouse.up();
await new Promise((r) => setTimeout(r, 700));
const afterDrag = await snap();
console.log('DRAG: cam', before.cam, '->', afterDrag.cam, 'auto:', before.auto, '->', afterDrag.auto);

// Wheel zoom
await page.mouse.move(640, 400);
await page.mouse.wheel({ deltaY: -600 });
await new Promise((r) => setTimeout(r, 800));
const afterWheel = await snap();
console.log('WHEEL: dist', afterDrag.dist, '->', afterWheel.dist, 'distMinMax', await page.evaluate(() => [window.__app.controls.minDistance, window.__app.controls.maxDistance]));

// Idle resume
await new Promise((r) => setTimeout(r, 5200));
const afterIdle = await snap();
await new Promise((r) => setTimeout(r, 1200));
const afterIdle2 = await snap();
console.log('IDLE: auto', afterWheel.auto, '->', afterIdle.auto, 'cam move', afterIdle.cam, '->', afterIdle2.cam);
console.log('ERRORS:', errors.length, errors.slice(0, 5));
await browser.close();
