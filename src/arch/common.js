import * as THREE from 'three';
import { TAU, rr, group, boxB, boxC, cyl, sphere, plane, glow, toon, reg, neonBar, neonMaterial, registerNeon, makeRng } from '../core.js';
import { M } from '../materials.js';
import * as T from '../textures.js';

/* ------------------------------------------------------------------ */
/*  Circular / octagonal lit window (leak window)                      */
/* ------------------------------------------------------------------ */

export function addRoundWindow(parent, x, y, z, r, o = {}) {
  const { sides = 24, warm = true, bars = true, ry = 0, frameMat = M.stonePale, darkMat = M.stoneDark, glowI = 1.15, pattern = 'lattice' } = o;
  const g = group(parent, x, y, z, ry);
  const tex = T.canvasTex(256, 256, (ctx, w, h) => {
    const grd = ctx.createRadialGradient(w * 0.42, h * 0.42, 8, w / 2, h / 2, w * 0.58);
    if (warm) {
      grd.addColorStop(0, '#fff3c8');
      grd.addColorStop(0.45, '#ffc272');
      grd.addColorStop(1, '#a8582e');
    } else {
      grd.addColorStop(0, '#d6f8ff');
      grd.addColorStop(0.5, '#5cb6d8');
      grd.addColorStop(1, '#1c4266');
    }
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, w, h);
    // silhouette of courtyard: roof curve + bamboo
    ctx.fillStyle = 'rgba(26,22,38,0.5)';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.72);
    ctx.quadraticCurveTo(w * 0.25, h * 0.56, w * 0.46, h * 0.72);
    ctx.quadraticCurveTo(w * 0.72, h * 0.6, w, h * 0.76);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(26,50,40,0.55)';
    ctx.lineWidth = 4;
    for (const bx of [w * 0.74, w * 0.8, w * 0.87]) {
      ctx.beginPath();
      ctx.moveTo(bx, h * 0.78);
      ctx.quadraticCurveTo(bx + 8, h * 0.5, bx - 6, h * 0.26);
      ctx.stroke();
    }
  });
  const paneMat = new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(glowI, glowI * 0.97, glowI * 0.92) });
  const pane = new THREE.Mesh(new THREE.CircleGeometry(r * 0.97, sides), paneMat);
  pane.position.z = 0.02;
  g.add(pane);

  // outer + inner rings (torus lies in XY plane, faces +Z)
  const outer = new THREE.Mesh(new THREE.TorusGeometry(r + 0.085, 0.075, 6, sides), darkMat);
  outer.position.z = 0.05;
  outer.castShadow = true;
  g.add(outer);
  const inner = new THREE.Mesh(new THREE.TorusGeometry(r, 0.06, 6, sides), frameMat);
  inner.position.z = 0.085;
  inner.castShadow = true;
  g.add(inner);

  if (bars) {
    const barMat = darkMat;
    const chord = (off) => 2 * Math.sqrt(Math.max(0.01, (r * 0.93) * (r * 0.93) - off * off));
    const bd = 0.05;
    if (pattern === 'lattice') {
      for (const f of [-0.36, 0.36]) {
        boxC(g, barMat, 0.042, chord(r * 0.69) * 0.96, bd, f * r, 0, 0.075, { cast: false });
        boxC(g, barMat, chord(r * 0.69) * 0.96, 0.042, bd, 0, f * r, 0.075, { cast: false });
      }
      // diamond in the centre
      const dl = r * 0.92;
      boxC(g, barMat, dl, 0.046, bd, 0, 0, 0.082, { rz: Math.PI / 4, cast: false });
      boxC(g, barMat, dl, 0.046, bd, 0, 0, 0.082, { rz: -Math.PI / 4, cast: false });
    } else if (pattern === 'ice') {
      for (const f of [-0.45, 0, 0.45]) {
        boxC(g, barMat, 0.04, chord(r * f) * 0.94, bd, f * r, 0, 0.075, { cast: false });
      }
      boxC(g, barMat, r * 1.8, 0.042, bd, 0, r * 0.12, 0.075, { cast: false });
      boxC(g, barMat, r * 1.5, 0.042, bd, -r * 0.2, -r * 0.42, 0.075, { rz: 0.5, cast: false });
      boxC(g, barMat, r * 1.5, 0.042, bd, r * 0.2, -r * 0.42, 0.075, { rz: -0.5, cast: false });
      boxC(g, barMat, r * 1.2, 0.042, bd, -r * 0.2, r * 0.5, 0.075, { rz: -0.5, cast: false });
      boxC(g, barMat, r * 1.2, 0.042, bd, r * 0.2, r * 0.5, 0.075, { rz: 0.5, cast: false });
    } else {
      // simple cross
      boxC(g, barMat, 0.045, r * 1.8, bd, 0, 0, 0.075, { cast: false });
      boxC(g, barMat, r * 1.8, 0.045, bd, 0, 0, 0.075, { cast: false });
    }
  }
  return g;
}

/* ------------------------------------------------------------------ */
/*  Wall top with little tiled coping                                  */
/* ------------------------------------------------------------------ */

export function addWallCoping(parent, x0, x1, z, yTop, o = {}) {
  const len = x1 - x0;
  const cx = (x0 + x1) / 2;
  const { depth = 0.52, thick = 0.36, mat = M.tileDark, ridgeMat = M.tileMid } = o;
  const g = group(parent);
  // two sloped tile slabs meeting at the ridge
  const slope = 0.42;
  const half = depth / 2;
  for (const s of [-1, 1]) {
    const slab = boxC(g, mat, len + 0.12, 0.06, half * 1.06, cx, yTop + 0.07, z + s * half * 0.5, { cast: true });
    slab.rotation.x = s * slope;
  }
  boxC(g, ridgeMat, len + 0.16, 0.085, 0.13, cx, yTop + 0.17, z, { cast: true, outline: false });
  // row of tiny ridge knobs
  const n = Math.max(2, Math.floor(len / 0.34));
  const step = len / n;
  for (let i = 0; i < n; i++) {
    const bx = x0 + step * (i + 0.5);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), ridgeMat);
    knob.position.set(bx, yTop + 0.22, z);
    knob.scale.set(1.15, 0.7, 1);
    knob.castShadow = false;
    g.add(knob);
  }
  return g;
}

/* ------------------------------------------------------------------ */
/*  Ridge horns                                                        */
/* ------------------------------------------------------------------ */

export function addRidgeHorn(parent, axis, x, y, z, sign, s = 1, mat = M.tileDark, tipMat = M.tileLight) {
  const p0 = axis === 'x' ? new THREE.Vector3(x, y, z) : new THREE.Vector3(x, y, z);
  const p1 = axis === 'x' ? new THREE.Vector3(x + sign * 0.22 * s, y + 0.06 * s, z) : new THREE.Vector3(x, y + 0.06 * s, z + sign * 0.22 * s);
  const p2 = axis === 'x' ? new THREE.Vector3(x + sign * 0.46 * s, y + 0.2 * s, z) : new THREE.Vector3(x, y + 0.2 * s, z + sign * 0.46 * s);
  const p3 = axis === 'x' ? new THREE.Vector3(x + sign * 0.66 * s, y + 0.48 * s, z) : new THREE.Vector3(x, y + 0.48 * s, z + sign * 0.66 * s);
  const curve = new THREE.CubicBezierCurve3(p0, p1, p2, p3);
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.085 * s, 5, false), mat);
  tube.castShadow = true;
  parent.add(tube);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.09 * s, 0.3 * s, 6), tipMat);
  tip.position.copy(p3);
  if (axis === 'x') tip.rotation.z = -sign * 1.05;
  else tip.rotation.x = sign * 1.05;
  tip.castShadow = true;
  parent.add(tip);
  return tube;
}

/* ------------------------------------------------------------------ */
/*  Dougong-style bracket cluster                                      */
/* ------------------------------------------------------------------ */

export function addDougong(parent, x, y, z, ry = 0, scale = 1, mat = M.woodDeep) {
  const g = group(parent, x, y, z, ry);
  g.scale.setScalar(scale);
  boxC(g, mat, 0.2, 0.11, 0.3, 0, 0.055, 0, { outline: true });
  boxC(g, M.woodRedDark, 0.3, 0.1, 0.44, 0, 0.165, 0.07, { outline: true });
  boxC(g, mat, 0.44, 0.1, 0.58, 0, 0.275, 0.14, { outline: true });
  return g;
}

/* ------------------------------------------------------------------ */
/*  Noren curtain / hanging cloth                                      */
/* ------------------------------------------------------------------ */

export function addNoren(parent, o) {
  const { x, yTop, z, ry = 0, chars = ['听', '雨', '茶'], color = '#1f3566', accent = '#f2e7cf', panelW = 0.48, panelH = 0.8, gap = 0.035, amp = 0.03, speed = 0.9 } = o;
  const g = group(parent, x, yTop, z, ry);
  const total = chars.length * panelW + (chars.length - 1) * gap;
  // rod
  const rod = cyl(g, M.woodDeep, 0.032, 0.032, total + 0.34, 8, 0, 0.02, 0, { rz: Math.PI / 2, cast: false });
  chars.forEach((ch, i) => {
    const tex = T.norenTexture(ch, color, accent);
    const mat = toon(0xffffff, { map: tex, side: THREE.DoubleSide, emissive: 0x0a0f1c, emissiveIntensity: 0.35 });
    const geo = new THREE.PlaneGeometry(panelW, panelH, 1, 4);
    geo.translate(0, -panelH / 2, 0);
    const m = new THREE.Mesh(geo, mat);
    m.position.set(-total / 2 + panelW / 2 + i * (panelW + gap), 0, 0);
    m.castShadow = true;
    g.add(m);
    // little bottom hem
    boxC(g, new THREE.MeshToonMaterial({ color: 0x0e1730 }), panelW * 0.96, 0.03, 0.035, m.position.x, -panelH + 0.02, 0, { cast: false });
    reg.sway.push({ obj: m, phase: i * 0.9 + rr(0, 0.6), amp: amp * rr(0.7, 1.25), speed: speed * rr(0.8, 1.2), rx: 0, rz: 0, baseRx: 0, baseRz: 0 });
  });
  return g;
}

/** Single cloth banner, anchored at its top edge. */
export function addBanner(parent, o) {
  const { x, yTop, z, ry = 0, w = 0.3, h = 0.7, tex, color = 0xffffff, amp = 0.07, speed = 1.0, doubleSided = true } = o;
  const mat = new THREE.MeshToonMaterial({ map: tex, color, side: doubleSided ? THREE.DoubleSide : THREE.FrontSide, transparent: true, alphaTest: 0.05, emissive: 0x0c0c18, emissiveIntensity: 0.4 });
  const geo = new THREE.PlaneGeometry(w, h, 2, 6);
  geo.translate(0, -h / 2, 0);
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, yTop, z);
  m.rotation.y = ry;
  m.castShadow = true;
  parent.add(m);
  reg.sway.push({ obj: m, phase: rr(0, TAU), amp, speed, rx: m.rotation.x || 0, rz: m.rotation.z || 0, baseRx: m.rotation.x || 0, baseRz: m.rotation.z || 0, cloth: true });
  return m;
}

/* ------------------------------------------------------------------ */
/*  Bamboo roll-up blind                                               */
/* ------------------------------------------------------------------ */

export function addBambooBlind(parent, o) {
  const { x, y, z, ry = 0, w = 1.4, h = 0.5, tilt = 0.12, tex = null } = o;
  const g = group(parent, x, y, z, ry);
  const t = T.cloneTex(tex || T.bambooBlindTexture());
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(Math.max(1, w / 0.34), Math.max(0.5, h / 0.58));
  t.needsUpdate = true;
  const mat = new THREE.MeshToonMaterial({ map: t, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide, color: 0xf2e6d2 });
  const geo = new THREE.PlaneGeometry(w, h, 1, 3);
  geo.translate(0, -h / 2, 0);
  const m = new THREE.Mesh(geo, mat);
  m.rotation.x = -tilt;
  m.castShadow = true;
  g.add(m);
  // rolled-up top + bottom slat
  cyl(g, M.woodPale, 0.055, 0.055, w + 0.1, 8, 0, -0.01, -0.035, { rz: Math.PI / 2, cast: true });
  const bottom = boxC(g, M.woodMid, w + 0.08, 0.045, 0.035, 0, -h * Math.cos(tilt) - 0.02, h * Math.sin(tilt) + 0.02, { cast: false });
  // pull cords
  for (const sx of [-w * 0.3, w * 0.3]) cyl(g, M.clothRed, 0.01, 0.01, 0.22, 4, sx, -h * Math.cos(tilt) - 0.24, h * Math.sin(tilt) + 0.03, { cast: false });
  return g;
}

/* ------------------------------------------------------------------ */
/*  Small decorative beam / cross beam                                  */
/* ------------------------------------------------------------------ */

export function addBeamX(parent, x0, x1, y, z, h = 0.18, d = 0.15, mat = M.woodDeep) {
  return boxC(parent, mat, Math.abs(x1 - x0), h, d, (x0 + x1) / 2, y, z, { outline: true });
}
export function addBeamZ(parent, z0, z1, y, x, h = 0.18, d = 0.15, mat = M.woodDeep) {
  return boxC(parent, mat, d, h, Math.abs(z1 - z0), x, y, (z0 + z1) / 2, { outline: true });
}

/* ------------------------------------------------------------------ */
/*  Hanging wire with sag (catenary-ish tube)                          */
/* ------------------------------------------------------------------ */

export function addWire(parent, a, b, sag = 0.5, radius = 0.022, mat = M.wire, segs = 22) {
  const mid = new THREE.Vector3((a.x + b.x) / 2, Math.min(a.y, b.y) - sag, (a.z + b.z) / 2);
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(a.x, a.y, a.z), mid, new THREE.Vector3(b.x, b.y, b.z));
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, segs, radius, 5, false), mat);
  tube.castShadow = false;
  tube.frustumCulled = false;
  parent.add(tube);
  return curve;
}
