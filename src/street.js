import * as THREE from 'three';
import { TAU, rr, group, boxB, boxC, cyl, sphere, plane, groundPlane, glow, toon, reg, neonBar, holoPlane, holoMaterial, neonMaterial, registerNeon, makeRng } from './core.js';
import { M } from './materials.js';
import * as T from './textures.js';
import { addLantern, makeJar, makeBasket, makeWoodenCrate, makePottedPlant } from './props.js';
import { addLightPool, addStreak } from './base.js';
import { addWire, addNoren } from './arch/common.js';

/* ================================================================== */
/*  Vending machine                                                    */
/* ================================================================== */

function makeVending(parent, x, z, ry = 0) {
  const g = group(parent, x, 0.06, z, ry);
  const W = 0.92, H = 1.98, D = 0.58;
  // rubber feet
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(g, M.metalDark, 0.06, 0.07, 0.08, 8, sx * 0.34, 0, sz * 0.2, { cast: false });
  // cabinet
  boxB(g, M.plasticDark, W, H, D, 0, 0.06, 0, { outline: true });
  // lit front panel
  const frontTex = T.vendingTexture();
  const fm = new THREE.MeshBasicMaterial({ map: frontTex, color: new THREE.Color(1.14, 1.16, 1.22) });
  plane(g, fm, W - 0.12, H - 0.18, 0, 0.06 + H / 2 + 0.02, D / 2 + 0.008, {});
  // glass sheen over the panel
  const sheen = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.35, 0.65, 0.95), transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false });
  plane(g, sheen, W - 0.2, H - 0.3, 0, 0.06 + H / 2 + 0.02, D / 2 + 0.016, {});
  // top cap & base trim
  boxB(g, M.metalDark, W + 0.05, 0.1, D + 0.05, 0, 0.06 + H, 0, { outline: true });
  boxB(g, M.metalPale, W + 0.04, 0.07, D + 0.04, 0, 0.06, 0, { outline: true });
  // cyan neon frame
  neonBar(g, 0x4fe8ff, 0.05, H - 0.12, 0.05, -W / 2 + 0.03, 0.06 + H / 2 + 0.02, D / 2 + 0.03, { intensity: 2.2, speed: 1.3 });
  neonBar(g, 0xff5ed2, 0.05, H - 0.12, 0.05, W / 2 - 0.03, 0.06 + H / 2 + 0.02, D / 2 + 0.03, { intensity: 2.2, speed: 1.45, phase: 1.7 });
  neonBar(g, 0x4fe8ff, W - 0.06, 0.05, 0.05, 0, 0.06 + H - 0.02, D / 2 + 0.03, { intensity: 2.1, speed: 1.1, phase: 0.8 });
  // floating holo label above
  holoPlane(g, T.holoTagTexture('冰饮', '#c3fbff', '#45e3ff', 'COLD DRINKS · 24H'), 0.92, 0.46, 0, 2.44, 0.04, { intensity: 1.5, seed: 4.2, glitch: 0.9, base: 0.12 });
  // little projector pod on the roof
  boxC(g, M.metalDark, 0.22, 0.07, 0.14, 0, 0.06 + H + 0.09, 0.1, { outline: true });
  sphere(g, glow(0x8ff2ff, 2.2), 0.035, 0, 0.06 + H + 0.135, 0.14, { seg: 6, rings: 5, cast: false });
  // side vents & pipes
  for (let i = 0; i < 5; i++) boxC(g, M.metalDark, 0.02, 0.035, 0.34, -W / 2 - 0.008, 0.5 + i * 0.07, 0, { cast: false });
  // cables snaking into the wall
  addWire(g, new THREE.Vector3(-W / 2, 1.55, -0.1), new THREE.Vector3(-0.36, 0.9, -0.25), 0.12, 0.035, M.cable, 8);
  return g;
}

/* ================================================================== */
/*  Cyber street lamp                                                  */
/* ================================================================== */

function makeStreetLamp(parent, x, z, o = {}) {
  const { height = 4.7, toward = -1, lampColor = 0xffc27a, accentA = 0x4fe8ff, accentB = 0xff5ed2 } = o;
  const g = group(parent, x, 0.06, z);
  // base
  cyl(g, M.metalDark, 0.22, 0.3, 0.18, 10, 0, 0, 0, { outline: true });
  cyl(g, M.metalGray, 0.15, 0.2, 0.5, 10, 0, 0.18, 0, { outline: true });
  // lower panel with glowing strip
  boxC(g, M.plasticDark, 0.24, 0.5, 0.08, 0, 0.62, 0.15, { outline: true });
  neonBar(g, accentA, 0.03, 0.36, 0.03, 0, 0.62, 0.2, { intensity: 2.0, speed: 1.4 });
  // pole segments
  const segH = [1.0, 0.9, 0.85, 0.8];
  let y = 0.68;
  segH.forEach((h, i) => {
    cyl(g, i % 2 ? M.metalGray : M.metalDark, 0.075 - i * 0.01, 0.1 - i * 0.01, h, 8, 0, y, 0, { outline: i === 0 });
    y += h;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.1 - i * 0.012, 0.028, 6, 12), M.goldDark);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y - 0.02;
    g.add(ring);
  });
  const topY = y;
  // neon rings around pole
  const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.022, 6, 18), neonMaterial(accentA, 2.1));
  r1.rotation.x = Math.PI / 2;
  r1.position.y = 1.25;
  g.add(r1);
  registerNeon(r1.material, accentA, 2.1, { speed: 1.3 });
  const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 6, 18), neonMaterial(accentB, 2.1));
  r2.rotation.x = Math.PI / 2;
  r2.position.y = 2.95;
  g.add(r2);
  registerNeon(r2.material, accentB, 2.1, { speed: 1.6, phase: 1.4 });
  // cross arm
  const armLen = 1.15;
  const arm = boxC(g, M.metalGray, armLen, 0.09, 0.1, toward * armLen / 2, topY - 0.04, 0, { outline: true });
  const brace = cyl(g, M.metalDark, 0.03, 0.03, 0.86, 6, toward * 0.32, topY - 0.36, 0, { rz: toward * 0.92, cast: false });
  // bracket scroll
  const scroll = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 6, 14, Math.PI * 1.2), M.metalDark);
  scroll.position.set(toward * 0.24, topY - 0.2, 0);
  scroll.rotation.z = toward * 0.6;
  g.add(scroll);
  // lamp head: angled hood + glowing core + neon ring
  const head = group(g, toward * armLen, topY - 0.08, 0);
  const hood = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.34, 0.3, 14, 1, true), M.metalDark);
  hood.position.y = -0.1;
  hood.castShadow = true;
  g.add(hood);
  hood.position.set(toward * armLen, topY - 0.1, 0);
  const hoodTop = cyl(g, M.metalGray, 0.14, 0.14, 0.09, 12, toward * armLen, topY + 0.02, 0, { outline: true });
  const core = sphere(g, glow(lampColor, 1.08), 0.15, toward * armLen, topY - 0.27, 0, { seg: 12, rings: 8, cast: false });
  core.scale.set(1, 0.7, 1);
  // neon under-ring
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.022, 6, 20), neonMaterial(accentA, 2.0));
  ring.rotation.x = Math.PI / 2;
  ring.position.set(toward * armLen, topY - 0.25, 0);
  g.add(ring);
  registerNeon(ring.material, accentA, 2.0, { speed: 1.2, phase: 0.7 });
  // halo sprite plane under the lamp
  const halo = groundPlane(g, new THREE.MeshBasicMaterial({ map: T.glowSpotTexture('#ffcf8a', 0.85), transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false }), 0.95, 0.95, toward * armLen, topY - 0.3, 0, { rx: 0, rz: 0, cast: false });
  halo.material.side = THREE.DoubleSide;
  // small banner flag on the pole ("听雨巷" style)
  const flagTex = T.signTexture('雨巷', { vertical: true, color: '#ffe9b8', glow: '#ffb055', accent: '#ffd28a', border: '#55e6ff', bg: '#121028' });
  const flagG = group(g, toward * -0.02, 3.6, 0.14);
  boxC(flagG, M.woodBlack, 0.34, 0.9, 0.05, 0.28 * -toward, 0, 0, { outline: true });
  plane(flagG, new THREE.MeshBasicMaterial({ map: flagTex, transparent: true, color: new THREE.Color(1.15, 1.1, 1.0), depthWrite: false }), 0.3, 0.84, 0.28 * -toward, 0, 0.03, { renderOrder: 3 });
  boxC(flagG, M.metalDark, 0.5, 0.04, 0.04, 0.1 * -toward, 0.44, 0, { cast: false });
  boxC(flagG, M.metalDark, 0.5, 0.04, 0.04, 0.1 * -toward, -0.44, 0, { cast: false });
  // top finial + antenna
  sphere(g, M.metalGray, 0.1, 0, topY + 0.12, 0, { seg: 10, rings: 6 });
  cyl(g, M.metalDark, 0.015, 0.02, 0.6, 5, 0.07, topY + 0.16, 0, { cast: false });
  sphere(g, glow(0xff4d5a, 2.4), 0.035, 0.07, topY + 0.78, 0, { seg: 6, rings: 4, cast: false });
  reg.blinkers.push({ mat: null, phase: rr(0, TAU), obj: null });
  return { g, headX: toward * armLen, topY: topY - 0.27 };
}

/* ================================================================== */
/*  Utility pole + wires                                               */
/* ================================================================== */

function makeUtilityPole(parent, x, z, o = {}) {
  const { h = 5.6, ry = 0 } = o;
  const g = group(parent, x, 0.06, z, ry);
  cyl(g, M.stoneDark, 0.24, 0.3, 0.24, 8, 0, 0, 0, { outline: true });
  cyl(g, M.metalDark, 0.11, 0.15, h, 8, 0, 0.2, 0, { outline: true });
  // hazard-ish reflective bands
  for (const by of [0.95, 1.15]) {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.152, 0.158, 0.1, 10, 1, true), toon(0xd9b25a, { emissive: 0x3a2a08 }));
    band.position.y = by;
    g.add(band);
  }
  // crossarms
  const armY = [h - 0.3, h - 0.85];
  armY.forEach((ay, i) => {
    boxC(g, M.woodDeep, 1.5 - i * 0.2, 0.1, 0.12, 0, ay, 0, { outline: true });
    for (const sx of [-0.62, -0.24, 0.24, 0.62]) {
      if (i === 1 && Math.abs(sx) > 0.3) continue;
      cyl(g, M.ceramicCream, 0.04, 0.055, 0.14, 8, sx * (1 - i * 0.15), ay + 0.05, 0, { cast: false });
    }
  });
  // transformer drum + fuse box
  cyl(g, M.metalGray, 0.19, 0.19, 0.52, 12, 0.32, h - 2.15, 0.08, { outline: true });
  for (const fy of [h - 2.05, h - 1.75]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.195, 0.025, 5, 16), M.metalDark);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0.32, fy, 0.08);
    g.add(ring);
  }
  boxC(g, M.plasticDark, 0.3, 0.42, 0.18, -0.12, 1.75, 0.14, { outline: true });
  // status LEDs
  sphere(g, glow(0x4fe8ff, 2.0), 0.028, -0.12, 1.88, 0.24, { seg: 6, rings: 4, cast: false });
  sphere(g, glow(0xff5a64, 2.2), 0.028, -0.12, 1.78, 0.24, { seg: 6, rings: 4, cast: false });
  // climbing pegs
  for (let i = 0; i < 7; i++) {
    const a = (i % 2 ? 1 : -1) * 0.9;
    boxC(g, M.metalGray, 0.24, 0.03, 0.035, Math.sin(a) * 0.14, 2.3 + i * 0.42, Math.cos(a) * 0.1, { ry: a * 0.4, cast: false });
  }
  // little cable coil & glowing fiber-optic run up the pole
  cyl(g, M.cable, 0.04, 0.04, h - 1.2, 5, -0.13, 0.6, -0.06, { cast: false });
  neonBar(g, 0x55e6ff, 0.03, h * 0.55, 0.03, 0.135, 1.1, 0.02, { intensity: 1.7, speed: 1.7, min: 0.45, amp: 0.5 });
  return g;
}

/* ================================================================== */
/*  Parked electric delivery scooter                                   */
/* ================================================================== */

function makeScooter(parent, x, z, ry = 0, o = {}) {
  const g = group(parent, x, 0.062, z, ry);
  const bodyMat = o.bodyMat || M.plasticCyan;
  // wheels
  for (const wz of [-0.58, 0.56]) {
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.075, 8, 18), M.black);
    tire.position.set(0, 0.28, wz);
    tire.rotation.y = Math.PI / 2;
    tire.castShadow = true;
    g.add(tire);
    const hub = cyl(g, M.metalPale, 0.15, 0.15, 0.1, 12, 0, 0.28 - 0.05, wz, { rz: Math.PI / 2, cast: false });
    hub.rotation.z = Math.PI / 2;
  }
  // deck
  boxB(g, M.plasticDark, 0.32, 0.1, 0.72, 0, 0.3, 0, { outline: true });
  boxC(g, M.metalGray, 0.34, 0.035, 0.6, 0, 0.405, 0, { cast: false });
  // front leg shield
  const shield = boxB(g, bodyMat, 0.4, 0.62, 0.14, 0, 0.36, -0.44, { outline: true });
  shield.rotation.x = -0.22;
  // front fender
  const ff = sphere(g, bodyMat, 0.26, 0, 0.36, -0.58, { seg: 12, rings: 8 });
  ff.scale.set(0.75, 0.55, 1.15);
  // rear body
  boxB(g, bodyMat, 0.4, 0.36, 0.66, 0, 0.42, 0.36, { outline: true });
  boxB(g, M.plasticDark, 0.36, 0.1, 0.58, 0, 0.76, 0.38, { outline: true });
  // seat
  boxB(g, M.woodBlack, 0.32, 0.09, 0.54, 0, 0.85, 0.36, { outline: true });
  boxB(g, M.clothRed, 0.33, 0.025, 0.5, 0, 0.94, 0.36, { cast: false });
  // steering column + handlebar
  const col = cyl(g, M.metalDark, 0.035, 0.045, 0.66, 8, 0, 0.72, -0.46, { rx: 0.22, outline: false });
  boxC(g, bodyMat, 0.34, 0.12, 0.16, 0, 0.98, -0.53, { outline: true });
  boxC(g, M.metalDark, 0.62, 0.045, 0.045, 0, 1.06, -0.5, { outline: true });
  for (const sx of [-0.3, 0.3]) cyl(g, M.black, 0.034, 0.034, 0.13, 8, sx, 1.0, -0.5, { rz: Math.PI / 2, cast: false });
  // mirrors
  for (const sx of [-0.26, 0.26]) {
    cyl(g, M.metalDark, 0.012, 0.012, 0.24, 5, sx, 1.08, -0.5, { rz: sx * 1.3, cast: false });
    const m = sphere(g, M.plasticDark, 0.065, sx * 1.32, 1.31, -0.5, { seg: 8, rings: 6, outline: true });
    m.scale.set(1, 0.72, 0.3);
  }
  // headlight
  const hl = sphere(g, glow(0xfff0c2, 2.6), 0.08, 0, 0.9, -0.61, { seg: 8, rings: 6, cast: false });
  hl.scale.set(1.1, 0.9, 0.5);
  // tail light
  boxC(g, glow(0xff3d4e, 2.2), 0.2, 0.06, 0.04, 0, 0.68, 0.7, { cast: false });
  // delivery box on rear rack
  const box = group(g, 0, 0.82, 0.86);
  boxB(box, M.plasticDark, 0.46, 0.46, 0.44, 0, 0.05, 0, { outline: true });
  boxB(box, bodyMat, 0.47, 0.07, 0.45, 0, 0.4, 0, { cast: false });
  const tag = new THREE.MeshBasicMaterial({ map: T.plaqueTexture('听雨茶肆', { size: 54, color: '#ffe7b6', glow: '#ffa64a' }), transparent: true, color: new THREE.Color(1.05, 1.05, 1.05), depthWrite: false });
  plane(box, tag, 0.42, 0.12, 0, 0.26, 0.226, { renderOrder: 3 });
  // stripes
  neonBar(box, 0xff5ed2, 0.4, 0.03, 0.03, 0, 0.13, 0.21, { intensity: 1.9, speed: 1.4 });
  neonBar(box, 0x5fe8ff, 0.03, 0.38, 0.03, -0.225, 0.27, 0, { intensity: 1.7, speed: 1.2, phase: 1.0 });
  // kickstand
  cyl(g, M.metalDark, 0.02, 0.025, 0.36, 5, 0.14, 0.02, 0.2, { rz: -0.5, cast: false });
  // license plate
  boxC(g, M.ceramicGreen, 0.24, 0.12, 0.02, 0, 0.5, 0.74, { rx: 0.15, outline: true });
  return g;
}

/* ================================================================== */
/*  Delivery drone                                                     */
/* ================================================================== */

let _droneTag = null;
function makeDrone(parent, o = {}) {
  const { scale = 1, lights = [0x52e8ff, 0xff5ed2], box: withBox = true, beacon = 0xff4455 } = o;
  const g = group(parent);
  const inner = group(g);
  inner.scale.setScalar(scale);
  // body: rounded shell
  const body = sphere(inner, M.plasticWhite, 0.3, 0, 0, 0, { seg: 14, rings: 10 });
  body.scale.set(1.2, 0.55, 0.95);
  boxC(inner, M.plasticDark, 0.5, 0.1, 0.3, 0, -0.06, 0, { outline: true });
  boxC(inner, M.plasticCyan, 0.16, 0.04, 0.36, 0.2, 0.13, 0, { outline: true });
  // arms + rotors
  const rotors = [];
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const ax = sx * 0.46, az = sz * 0.42;
      const arm = boxC(inner, M.metalDark, 0.52, 0.055, 0.075, sx * 0.3, 0.02, sz * 0.24, { ry: sx * sz > 0 ? -0.72 : 0.72, outline: true });
      const mx = sx * 0.5, mz = sz * 0.44;
      cyl(inner, M.metalGray, 0.045, 0.055, 0.12, 8, mx, 0.07, mz, { outline: true });
      // duct ring
      const duct = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.026, 6, 20), M.plasticDark);
      duct.rotation.x = Math.PI / 2;
      duct.position.set(mx, 0.18, mz);
      inner.add(duct);
      const rg = group(inner, mx, 0.17, mz);
      // 3-blade prop
      for (let b = 0; b < 3; b++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.012, 0.055), M.metalPale);
        blade.rotation.y = (b / 3) * Math.PI * 2;
        blade.rotation.z = 0.12;
        blade.position.x = Math.cos(blade.rotation.y) * 0.0;
        rg.add(blade);
      }
      rotors.push(rg);
      // nav led under each motor
      sphere(inner, glow(sx * sz > 0 ? lights[0] : lights[1], 2.2), 0.03, mx, 0.08, mz, { seg: 6, rings: 4, cast: false });
    }
  }
  // landing skids
  for (const sx of [-1, 1]) {
    boxC(inner, M.metalDark, 0.05, 0.3, 0.05, sx * 0.2, -0.26, 0.12, { rz: sx * 0.16, cast: false });
    boxC(inner, M.metalDark, 0.05, 0.26, 0.05, sx * 0.2, -0.24, -0.14, { rz: -sx * 0.12, cast: false });
    boxC(inner, M.metalDark, 0.035, 0.035, 0.56, sx * 0.24, -0.39, -0.02, { cast: false });
  }
  // gimbal camera at the front-bottom
  const cam = group(inner, 0, -0.2, 0.2);
  sphere(cam, M.plasticDark, 0.11, 0, 0, 0, { seg: 10, rings: 8 });
  const lens = cyl(cam, M.metalDark, 0.065, 0.075, 0.08, 12, 0, -0.04, 0.07, { rx: Math.PI / 2, outline: false });
  sphere(cam, glow(0x8ff4ff, 1.8), 0.04, 0, -0.02, 0.12, { seg: 8, rings: 6, cast: false });
  // top beacon
  sphere(inner, glow(beacon, 2.4), 0.035, 0, 0.19, -0.05, { seg: 6, rings: 4, cast: false });
  cyl(inner, M.metalDark, 0.01, 0.014, 0.16, 5, -0.14, 0.13, -0.12, { cast: false });
  // parcel box hanging below
  if (withBox) {
    const pkg = group(inner, 0, -0.66, -0.02);
    cyl(inner, M.cable, 0.014, 0.014, 0.42, 4, 0.12, -0.3, 0.08, { cast: false });
    cyl(inner, M.cable, 0.014, 0.014, 0.42, 4, -0.12, -0.3, 0.08, { cast: false });
    boxB(pkg, M.woodPale, 0.36, 0.3, 0.36, 0, 0, 0, { outline: true });
    boxC(pkg, M.clothRed, 0.38, 0.07, 0.38, 0, 0.2, 0, { cast: false });
    boxC(pkg, M.clothRed, 0.07, 0.31, 0.38, 0, 0.15, 0, { cast: false });
    // tiny emblem: 茶
    const tag = new THREE.MeshBasicMaterial({ map: T.cakeTagTexture('茶'), color: new THREE.Color(1.0, 0.96, 0.9) });
    plane(pkg, tag, 0.2, 0.12, 0, 0.08, 0.182, {});
    plane(pkg, tag, 0.2, 0.12, 0.182, 0.08, 0, { ry: Math.PI / 2 });
  }
  // scan beam cone under camera (very faint, additive)
  const beamMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.3, 0.85, 1.0), transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const beam = new THREE.Mesh(new THREE.ConeGeometry(0.75, 2.4, 20, 1, true), beamMat);
  beam.position.set(0, -1.55, 0.28);
  beam.rotation.x = 0.18;
  inner.add(beam);
  g.userData = { rotors, beam, beamMat };
  return g;
}

/* ================================================================== */
/*  Alley entrance arch, holo screens                                  */
/* ================================================================== */

function buildAlleyArch(parent) {
  const g = group(parent);
  const ax = -4.86;
  const zA = 4.28, zB = 6.46;
  for (const pz of [zA, zB]) {
    cyl(g, M.stoneDark, 0.16, 0.2, 0.16, 8, ax, 0.06, pz, { outline: true });
    boxB(g, M.woodBlack, 0.16, 3.1, 0.16, ax, 0.2, pz, { outline: true });
    neonBar(g, 0x55e6ff, 0.045, 2.6, 0.045, ax + 0.09, 1.75, pz, { intensity: 2.1, speed: 1.2, phase: pz });
    boxC(g, M.goldDark, 0.2, 0.06, 0.2, ax, 1.1, pz, { cast: false });
    boxC(g, M.goldDark, 0.2, 0.06, 0.2, ax, 2.6, pz, { cast: false });
  }
  // top beam + upturned eaves (small)
  boxC(g, M.woodDeep, 0.24, 0.22, zB - zA + 0.7, ax, 3.32, (zA + zB) / 2, { outline: true });
  boxC(g, M.tileDark, 0.68, 0.1, zB - zA + 0.9, ax, 3.5, (zA + zB) / 2, { outline: true });
  boxC(g, M.tileMid, 0.16, 0.09, zB - zA + 0.98, ax, 3.6, (zA + zB) / 2, { cast: false });
  for (const sz of [-1, 1]) {
    const zEnd = (zA + zB) / 2 + sz * (zB - zA + 0.45) / 2;
    boxC(g, M.tileDark, 0.34, 0.2, 0.34, ax, 3.66, zEnd, { rz: sz * 0.0, outline: true });
    sphere(g, M.tileLight, 0.075, ax, 3.79, zEnd, { seg: 8, rings: 6, cast: false });
  }
  // hanging name board facing +x
  const bcx = ax + 0.13, bcy = 3.02, bcz = (zA + zB) / 2;
  boxC(g, M.woodBlack, 0.1, 0.62, 1.86, bcx, bcy, bcz, { outline: true });
  const signMat = new THREE.MeshBasicMaterial({ map: T.signTexture('听雨巷', { color: '#ffe6b4', glow: '#ffa24a', accent: '#ffd08a', border: '#5fe6ff', bg: '#11132a' }), transparent: true, color: new THREE.Color(1.22, 1.18, 1.08), depthWrite: false });
  plane(g, signMat, 1.76, 0.56, bcx + 0.055, bcy, bcz, { ry: Math.PI / 2, renderOrder: 3 });
  neonBar(g, 0xff5ed2, 0.05, 0.05, 1.92, bcx + 0.04, bcy + 0.34, bcz, { intensity: 2.15, speed: 1.3, phase: 0.6 });
  neonBar(g, 0x55e6ff, 0.05, 0.05, 1.92, bcx + 0.04, bcy - 0.34, bcz, { intensity: 2.15, speed: 1.15, phase: 2.1 });
  // string of small lanterns across the arch
  addLantern(g, ax + 0.15, 3.2, zA + 0.55, { r: 0.19, h: 0.36, char: '雨', string: 0.16, tassel: 0.28, intensity: 1.62, phase: 0.4 });
  addLantern(g, ax + 0.15, 3.2, zB - 0.55, { r: 0.19, h: 0.36, char: '茶', string: 0.16, tassel: 0.28, intensity: 1.62, phase: 2.2 });

  // two holographic advertising screens inside the alley facing the lane (+x, angled)
  const h1 = holoPlane(g, T.holoScreenTexture(0), 1.1, 2.1, -5.75, 2.02, 5.05, { ry: 0.92, intensity: 1.45, opacity: 0.95, seed: 7.3, glitch: 1.0, base: 0.14 });
  const h2 = holoPlane(g, T.holoScreenTexture(1), 1.05, 2.0, -6.5, 2.0, 5.45, { ry: 0.72, intensity: 1.42, opacity: 0.95, seed: 11.8, glitch: 1.0, base: 0.14 });
  // screen frames / emitters
  for (const [hx, hz, hry] of [[-5.75, 5.05, 0.92], [-6.5, 5.45, 0.72]]) {
    const fg = group(g, hx, 1.0, hz, hry);
    boxC(fg, M.metalDark, 1.28, 0.09, 0.26, 0, -0.14, 0, { outline: true });
    neonBar(fg, 0x55e6ff, 1.16, 0.035, 0.035, 0, -0.08, 0.11, { intensity: 2.1, speed: 1.5 });
    // tiny support post down to ground
    cyl(g, M.metalDark, 0.04, 0.055, 0.94, 6, 0.46, -1.06, 0, { cast: false });
    sphere(fg, glow(0x8ff2ff, 2.2), 0.035, 0.46, 0, 0.02, { seg: 6, rings: 4, cast: false });
  }
  // hanging fabric banner with 雨夜
  return g;
}

/* ================================================================== */
/*  Main builder                                                       */
/* ================================================================== */

export function buildStreet(root) {
  const g = group(root);

  /* ---------------- vending machine ---------------- */
  makeVending(g, 5.42, 4.5, 0);
  // recycling bin & crates around it
  const bin = group(g, 6.12, 0.06, 4.62);
  cyl(bin, M.plasticCyan, 0.19, 0.16, 0.62, 12, 0, 0, 0, { outline: true });
  cyl(bin, M.plasticDark, 0.2, 0.2, 0.07, 12, 0, 0.6, 0, { outline: true });
  const binTag = new THREE.MeshBasicMaterial({ map: T.holoTagTexture('回收', '#c3fbff', '#45e3ff'), color: new THREE.Color(0.95, 0.97, 1.0) });
  plane(bin, binTag, 0.26, 0.14, 0, 0.36, 0.195, {});
  makeWoodenCrate(g, 6.72, 0.06, 4.7, { w: 0.52, h: 0.38, d: 0.44, ry: -0.15 });
  makeJar(g, 6.72, 4.7, { r: 0.13, h: 0.22, mat: M.ceramicCream, baseY: 0.06 + 0.38, lid: true });
  makeWoodenCrate(g, 6.76, 0.06, 4.24, { w: 0.46, h: 0.32, d: 0.4, ry: 0.24 });
  makeBasket(g, 6.76, 0.06 + 0.32, 4.24, { r: 0.16, h: 0.15, fill: M.flowerYellow, scale: 0.9 });
  // traffic cone near the gutter
  const cone = group(g, 5.0, 0.06, 6.15);
  boxB(cone, M.plasticDark, 0.36, 0.05, 0.36, 0, 0, 0, { outline: true });
  const coneM = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.5, 12, 1, true), toon(0xff7a3c, { emissive: 0x3a1404, side: THREE.DoubleSide }));
  coneM.position.y = 0.3;
  cone.add(coneM);
  cyl(cone, M.plasticWhite, 0.1, 0.115, 0.08, 12, 0, 0.26, 0, { cast: false });

  /* ---------------- scooter along the tea shop ---------------- */
  makeScooter(g, 4.78, -2.6, 0.04, { bodyMat: M.plasticCyan });
  // second little bicycle/potted plant further along
  makePottedPlant(g, 4.44, -3.75, { scale: 0.8, flower: 'pink', leaves: 9, potMat: M.ceramicBlue, baseY: 0.06 });
  makeWoodenCrate(g, 4.52, 0.06, -4.7, { w: 0.5, h: 0.36, d: 0.44, ry: 0.1 });
  makeJar(g, 4.52, -4.7, { r: 0.14, h: 0.28, mat: M.ceramicBlue, baseY: 0.42, lid: true });

  /* ---------------- cyber street lamp on right lane ---------------- */
  const lamp = makeStreetLamp(g, 8.96, 7.42, { height: 4.7, toward: -1 });
  // warm light pool + reflection streak under the lamp
  addLightPool(g, { x: 7.85, z: 7.42, w: 4.6, d: 4.2, color: '#ffc57e', opacity: 0.46, y: 0.087 });
  addStreak(g, { x: 7.75, z: 7.15, w: 2.0, d: 4.6, colors: ['#ffbe78', '#ff9a52'], opacity: 0.36 });

  /* ---------------- utility poles & wires ---------------- */
  const poleA = makeUtilityPole(g, 9.16, -1.15, { h: 5.7 });
  const poleB = makeUtilityPole(g, 9.2, 8.92, { h: 5.9 });
  const A = (dx, dz, dy = 0) => new THREE.Vector3(9.16 + dx, 0.06 + 5.7 - 0.3 + dy, -1.15 + dz);
  const B = (dx, dz, dy = 0) => new THREE.Vector3(9.2 + dx, 0.06 + 5.9 - 0.3 + dy, 8.92 + dz);
  // main runs between poles
  addWire(g, A(-0.62, 0), B(-0.62, 0), 0.75, 0.028);
  addWire(g, A(0.62, 0), B(0.62, 0), 0.8, 0.028);
  addWire(g, A(-0.24, 0), B(-0.24, 0), 0.72, 0.022);
  addWire(g, A(0.24, 0), B(0.24, 0), 0.9, 0.022);
  addWire(g, A(-0.24, 0, -0.55), B(-0.24, 0, -0.55), 1.05, 0.026);
  addWire(g, A(0.24, 0, -0.55), B(0.24, 0, -0.55), 1.12, 0.02);
  // drop lines to buildings
  addWire(g, A(-0.5, 0), new THREE.Vector3(3.72, 5.25, 4.08), 0.8, 0.024);
  addWire(g, A(-0.2, 0), new THREE.Vector3(2.62, 4.08, -4.3), 0.6, 0.02);
  addWire(g, A(0.5, 0), new THREE.Vector3(4.08, 3.36, -3.3), 0.5, 0.02);
  addWire(g, B(-0.5, 0), new THREE.Vector3(3.34, 5.62, 4.14), 0.55, 0.026);
  addWire(g, B(0.5, 0), new THREE.Vector3(3.34, 3.28, 4.1), 0.28, 0.02);
  addWire(g, B(-0.24, 0, -0.55), new THREE.Vector3(-1.2, 3.72, 3.85), 0.6, 0.022);
  addWire(g, B(0.24, 0), new THREE.Vector3(-5.05, 4.1, 7.7), 0.7, 0.02);
  // extra low fiber line along the facade
  addWire(g, A(0.3, 0, -0.9), new THREE.Vector3(4.12, 3.56, -5.4), 0.35, 0.018, M.cable);
  // cctv on poleA aimed toward the tea shop corner
  const pc = group(g, 9.06, 3.3, -1.0, -2.2);
  boxC(pc, M.metalPale, 0.06, 0.06, 0.3, 0, 0, -0.15, { outline: true });
  boxC(pc, M.plasticWhite, 0.16, 0.14, 0.32, 0, -0.02, 0.06, { outline: true, rx: 0.25 });
  sphere(pc, glow(0x8fe8ff, 1.5), 0.034, 0, -0.05, 0.235, { seg: 8, rings: 6, cast: false });
  sphere(pc, glow(0xff4a58, 2.4), 0.02, 0.055, 0, 0.18, { seg: 6, rings: 4, cast: false });
  reg.cctvs.push({ obj: pc, lens: null, baseRy: -2.2, sweep: 0.6, speed: 0.45 });

  /* ---------------- alley arch + holo screens ---------------- */
  buildAlleyArch(g);

  /* ---------------- light pools & reflections on wet paving ---------------- */
  // tea shop warm spill through serving hatch & door
  addLightPool(g, { x: 5.15, z: 0.05, w: 3.2, d: 5.2, color: '#ffb561', opacity: 0.5, y: 0.085 });
  addStreak(g, { x: 5.55, z: -0.25, w: 2.4, d: 5.0, colors: ['#ffb15a', '#ff7d4a', '#ffcf7a'], opacity: 0.42, ry: -0.06 });
  addStreak(g, { x: 4.95, z: 3.15, w: 1.3, d: 3.6, colors: ['#ffcf8a', '#ff9d5a'], opacity: 0.32, ry: 0.1 });
  // cyan / magenta neon accents on the street
  addLightPool(g, { x: 5.45, z: 5.25, w: 2.9, d: 2.4, color: '#4fe4ff', opacity: 0.36, y: 0.085 });
  addStreak(g, { x: 5.7, z: 5.9, w: 1.5, d: 3.4, colors: ['#4fe4ff', '#ff5ed2', '#6f8bff'], opacity: 0.34, ry: 0.32 });
  addStreak(g, { x: 6.25, z: 6.3, w: 2.6, d: 2.8, colors: ['#ffb15a', '#4fe4ff', '#ff5ed2'], opacity: 0.38, ry: 0.2 });
  addLightPool(g, { x: 5.6, z: -3.9, w: 2.6, d: 2.6, color: '#ffb561', opacity: 0.36, y: 0.085 });
  addStreak(g, { x: 5.5, z: -4.0, w: 1.5, d: 2.8, colors: ['#ffcf8a', '#ffab5c'], opacity: 0.3, ry: 0.12 });
  // magenta glow beneath the big sign on the gable
  addLightPool(g, { x: 3.3, z: 5.2, w: 3.0, d: 2.8, color: '#ff5ed2', opacity: 0.28, y: 0.084 });
  // gate lanterns warm pool in the front lane
  addLightPool(g, { x: -1.6, z: 4.95, w: 3.4, d: 2.8, color: '#ffad5e', opacity: 0.42, y: 0.085 });
  addStreak(g, { x: -1.6, z: 5.6, w: 1.8, d: 3.2, colors: ['#ffb15a', '#ff7d4a'], opacity: 0.34 });
  // purple/cyan from the holo sign near the gate
  addLightPool(g, { x: 1.15, z: 4.75, w: 2.3, d: 2.3, color: '#6f9dff', opacity: 0.3, y: 0.085 });
  // alley neon & holo screens
  addLightPool(g, { x: -5.35, z: 5.35, w: 2.6, d: 3.4, color: '#5f9cff', opacity: 0.4, y: 0.085 });
  addStreak(g, { x: -5.15, z: 5.5, w: 1.3, d: 3.2, colors: ['#5fe6ff', '#8f7bff', '#ff5ed2'], opacity: 0.38, ry: -0.25 });
  // neighbor noodle shop warm pool
  addLightPool(g, { x: -6.5, z: 6.0, w: 3.4, d: 2.4, color: '#ffab5c', opacity: 0.42, y: 0.085 });
  addStreak(g, { x: -6.55, z: 5.9, w: 2.2, d: 2.8, colors: ['#ffb866', '#ff8a4a'], opacity: 0.36 });
  // right lane cool ambient tint streaks from the pole leds
  addLightPool(g, { x: 8.7, z: 0.4, w: 1.6, d: 3.0, color: '#55e6ff', opacity: 0.2, y: 0.082 });
  addLightPool(g, { x: 6.3, z: -2.2, w: 2.4, d: 3.0, color: '#5c8cff', opacity: 0.18, y: 0.082 });

  /* ---------------- drones ---------------- */
  const drone1 = makeDrone(g, { scale: 1.0, lights: [0x52e8ff, 0xff5ed2] });
  drone1.position.set(7.0, 4.15, 6.2);
  drone1.rotation.y = -0.6;
  reg.drones.push({ obj: drone1, base: new THREE.Vector3(7.0, 4.15, 6.2), phase: 0.4, ampY: 0.16, ampX: 0.55, ampZ: 0.4, speed: 0.35, rot: drone1.rotation.y, rotAmp: 0.5, rotSpeed: 0.21, rotors: drone1.userData.rotors, beamMat: drone1.userData.beamMat });

  const drone2 = makeDrone(g, { scale: 0.66, lights: [0xff5ed2, 0x52e8ff], box: false, beacon: 0x66ffd0 });
  drone2.position.set(-4.2, 3.3, 5.35);
  drone2.rotation.y = 0.9;
  reg.drones.push({ obj: drone2, base: new THREE.Vector3(-4.2, 3.3, 5.35), phase: 2.6, ampY: 0.12, ampX: 0.42, ampZ: 0.55, speed: 0.42, rot: 0.9, rotAmp: 0.4, rotSpeed: -0.26, rotors: drone2.userData.rotors, beamMat: drone2.userData.beamMat });

  // small paper lanterns strung across the right lane between pole & tea shop eave
  for (const [lx, ly, lz] of [[6.1, 4.08, -3.3], [6.55, 3.95, 4.85], [6.25, 3.8, -5.2]]) {
    addLantern(g, lx, ly, lz, { r: 0.19, h: 0.36, char: '夜', string: 0.3, tassel: 0.28, intensity: 1.55, scale: 0.92, phase: rr(0, 6) });
  }

  return { group: g, lamp };
}
