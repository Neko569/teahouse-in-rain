import * as THREE from 'three';
import { TAU, rr, group, boxB, boxC, cyl, sphere, plane, glow, toon, reg, neonBar } from '../core.js';
import { M } from '../materials.js';
import * as T from '../textures.js';
import { makePottedPlant, makeJar, makeCup, makeTeapot, makeBasket } from '../props.js';

export function buildTowerInterior(parent, o) {
  const { cx = -8.0, cz = -7.9 } = o;
  const g = group(parent);

  /* ---------------- interior dressing (seen as soft silhouettes through paper) ---------------- */
  const inG = group(g, cx, 0.46, cz);
  // low table + lamp glow core
  boxB(inG, M.woodDeep, 1.2, 0.62, 0.7, 0, 0, 0, { outline: false });
  sphere(inG, glow(0xffc078, 1.6), 0.2, 0.1, 0.86, 0.12, { seg: 10, rings: 8, cast: false });
  // upper storey lantern core
  sphere(g, glow(0xffb968, 1.5), 0.22, cx, 4.55, cz, { seg: 10, rings: 8, cast: false });

  /* ---------------- balcony dressing (visible) ---------------- */
  const deckY = 4.12 + 0.085;
  // potted plant on the +z balcony
  makePottedPlant(g, cx - 0.46, cz + 1.26, { scale: 0.62, baseY: deckY, flower: 'pink', leaves: 9, potMat: M.ceramicBlue });
  // little tea stool + tray on the +x balcony
  const st = group(g, cx + 1.27, deckY, cz - 0.35);
  cyl(st, M.woodRedDark, 0.13, 0.15, 0.3, 12, 0, 0, 0, { outline: true });
  cyl(st, M.woodRed, 0.15, 0.15, 0.035, 12, 0, 0.3, 0, { outline: true });
  makeTeapot(st, 0, 0.335, 0, { s: 0.42, mat: M.ceramicBlue, accent: M.ceramicWhite });
  makeCup(st, 0.09, 0.335, 0.07, { r: 0.036, h: 0.045 });
  // small hanging wind chime at the +z balcony corner (animated)
  const chime = group(g, cx + 1.18, deckY + 0.9, cz + 1.18);
  cyl(chime, M.woodDeep, 0.012, 0.012, 0.22, 5, 0, -0.22, 0, { cast: false });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + 0.4;
    const p = cyl(chime, M.metalPale, 0.012, 0.012, 0.2 + i * 0.03, 6, Math.cos(a) * 0.065, -0.62 - i * 0.02, Math.sin(a) * 0.065, { cast: false });
    p.userData.chime = i;
    reg.sway.push({ obj: p, phase: i * 0.9, amp: 0.16, speed: 1.6 + i * 0.2, rx: 0.2, cloth: true });
  }
  const clapper = sphere(chime, M.gold, 0.035, 0, -0.5, 0, { seg: 7, rings: 5, cast: false });
  clapper.userData.chime = 9;
  // tiny vines trailing off the balcony rail
  for (let i = 0; i < 5; i++) {
    const vx = cx + 1.24 + rr(-0.03, 0.03);
    const vz = cz + 0.95 - i * 0.36;
    for (let k = 0; k < 5; k++) {
      const leaf = sphere(g, k % 2 ? M.mossA : M.mossB, 0.085 - k * 0.008, vx + rr(-0.05, 0.05), deckY + 0.42 - k * 0.13, vz + rr(-0.05, 0.05), { seg: 6, rings: 4, cast: false });
      leaf.scale.set(0.8, 1.2, 0.6);
    }
  }
  // flower box on the +z rail
  boxB(g, M.woodDeep, 1.3, 0.2, 0.22, cx, deckY + 0.46, cz + 1.36, { outline: true });
  for (let i = 0; i < 9; i++) {
    const fx = cx - 0.56 + i * 0.14;
    sphere(g, i % 3 === 0 ? M.flowerPink : i % 3 === 1 ? M.mossB : M.mossA, 0.09, fx, deckY + 0.68 + (i % 2) * 0.04, cz + 1.36 + rr(-0.03, 0.03), { seg: 6, rings: 4, cast: false });
    if (i % 3 === 0) sphere(g, M.flowerYellow, 0.035, fx + 0.03, deckY + 0.74, cz + 1.4, { seg: 5, rings: 4, cast: false });
  }

  /* ---------------- small ground-floor entrance awning & shoe rack (+x side) ---------------- */
  // tiny lean-to eave over the ground window
  const awn = group(g, cx + 1.2, 3.12, cz, 0);
  boxC(awn, M.tileDark, 0.62, 0.06, 2.1, 0.28, 0.1, 0, { rz: -0.32, outline: true });
  for (let i = 0; i < 9; i++) {
    const rg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.62, 6), M.tileMid);
    rg.rotation.z = Math.PI / 2 - 0.32;
    rg.position.set(0.28, 0.14, -0.9 + i * 0.225);
    awn.add(rg);
  }
  neonBar(awn, 0xffcf7a, 0.035, 0.035, 1.7, 0.57, 0.035, 0, { intensity: 1.7, speed: 1.0 });

  return g;
}
