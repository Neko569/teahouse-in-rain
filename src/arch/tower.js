import * as THREE from 'three';
import { TAU, rr, group, boxB, boxC, cyl, sphere, plane, glow, toon, reg, neonBar, merge, neonMaterial, registerNeon } from '../core.js';
import { M } from '../materials.js';
import * as T from '../textures.js';
import { addLattice, addLantern, addPaperLamp } from '../props.js';
import { buildTowerInterior } from '../interiors/tower.js';

const lerp = (a, b, t) => a + (b - a) * t;

/**
 * Curved four-sided pagoda roof with tiled ridges, corner hips and eave caps.
 * topW/topD describe the ridge plateau, outerW/outerD the outer eave rectangle.
 */
export function addTierRoof(parent, o) {
  const {
    cx = 0,
    cz = 0,
    topY = 5.4,
    topW = 0.6,
    topD = 0.6,
    outerW = 3.2,
    outerD = 3.2,
    height = 1.3,
    curve = 1.6,
    spacing = 0.25,
    radius = 0.06,
    slabMat = M.tileDark,
    ridgeMat = M.tileMid,
    capMat = M.tileLight,
    neon = 0x8f6dff,
    neonI = 2.2,
    hipRadius = 0.075,
    hornExt = 0.34,
  } = o;
  const g = group(parent);
  const edgeY = topY - height;
  const prof = (t) => 1 - Math.pow(1 - t, curve);

  const pt = (side, u, t) => {
    const p = prof(t);
    const y = topY - height * p;
    const hw = lerp(topW / 2, outerW / 2, t);
    const hd = lerp(topD / 2, outerD / 2, t);
    switch (side) {
      case '+z':
        return new THREE.Vector3(cx + u * hw, y, cz + hd);
      case '-z':
        return new THREE.Vector3(cx + u * hw, y, cz - hd);
      case '+x':
        return new THREE.Vector3(cx + hw, y, cz + u * hd);
      default:
        return new THREE.Vector3(cx - hw, y, cz + u * hd);
    }
  };

  // ---- curved roof faces
  const U = 6;
  const TV = 8;
  const positions = [];
  const uvs = [];
  const indices = [];
  let vidx = 0;
  const sides = ['+z', '-z', '+x', '-x'];
  for (const side of sides) {
    for (let j = 0; j <= TV; j++) {
      const t = j / TV;
      for (let i = 0; i <= U; i++) {
        const u = (i / U) * 2 - 1;
        const p = pt(side, u, t);
        positions.push(p.x, p.y, p.z);
        uvs.push(i / U, t);
      }
    }
    for (let j = 0; j < TV; j++) {
      for (let i = 0; i < U; i++) {
        const a = vidx + j * (U + 1) + i;
        const b = a + 1;
        const c = a + (U + 1);
        const d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }
    vidx += (U + 1) * (TV + 1);
  }
  const roofGeo = new THREE.BufferGeometry();
  roofGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  roofGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  roofGeo.setIndex(indices);
  roofGeo.computeVertexNormals();
  const roofMat = toon(0xffffff, { map: T.stoneTex, color: slabMat.color, side: THREE.DoubleSide });
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.castShadow = true;
  roof.receiveShadow = true;
  roof.userData.outline = false;
  g.add(roof);

  // ---- tile ridges + end caps
  const ridgeGeos = [];
  const capGeos = [];
  for (const side of sides) {
    const horiz = side === '+z' || side === '-z';
    const span = horiz ? outerW : outerD;
    const n = Math.max(3, Math.round((span - 0.25) / spacing));
    const inset = 0.075 / (span / 2);
    for (let i = 0; i < n; i++) {
      const u = lerp(-1 + inset, 1 - inset, i / (n - 1));
      const pts = [];
      for (let k = 0; k <= 4; k++) {
        const t = k / 4;
        const p = pt(side, u, t);
        p.y += radius * 0.72 + 0.02;
        pts.push(p);
      }
      const curveLine = new THREE.CatmullRomCurve3(pts);
      ridgeGeos.push(new THREE.TubeGeometry(curveLine, 7, radius, 5, false));
      // cap disc at the outer edge
      const out = pt(side, u, 1);
      const cg = new THREE.CylinderGeometry(radius * 1.25, radius * 1.25, 0.065, 10, 1, false);
      if (horiz) cg.rotateX(Math.PI / 2);
      else cg.rotateZ(Math.PI / 2);
      const off = 0.02;
      if (side === '+z') cg.translate(out.x, out.y + radius * 0.72 + 0.035, out.z + off);
      else if (side === '-z') cg.translate(out.x, out.y + radius * 0.72 + 0.035, out.z - off);
      else if (side === '+x') cg.translate(out.x + off, out.y + radius * 0.72 + 0.035, out.z);
      else cg.translate(out.x - off, out.y + radius * 0.72 + 0.035, out.z);
      capGeos.push(cg);
    }
  }
  const ridges = new THREE.Mesh(merge(ridgeGeos), ridgeMat);
  ridges.castShadow = true;
  g.add(ridges);
  const caps = new THREE.Mesh(merge(capGeos), capMat);
  g.add(caps);

  // ---- corner hip ridges with upturned tails
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const p0 = new THREE.Vector3(cx + sx * (topW / 2 - 0.02), topY + 0.03, cz + sz * (topD / 2 - 0.02));
      const p1 = new THREE.Vector3(cx + sx * lerp(topW / 2, outerW / 2, 0.5), topY - height * prof(0.5) + 0.06, cz + sz * lerp(topD / 2, outerD / 2, 0.5));
      const p2 = new THREE.Vector3(cx + sx * (outerW / 2 - 0.02), edgeY + 0.04, cz + sz * (outerD / 2 - 0.02));
      const p3 = new THREE.Vector3(cx + sx * (outerW / 2 + hornExt), edgeY + hornExt * 1.08, cz + sz * (outerD / 2 + hornExt));
      const curveLine = new THREE.CatmullRomCurve3([p0, p1, p2, p3]);
      const hip = new THREE.Mesh(new THREE.TubeGeometry(curveLine, 14, hipRadius, 6, false), ridgeMat);
      hip.castShadow = true;
      g.add(hip);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(hipRadius * 1.02, hornExt * 1.0, 6), capMat);
      tip.position.copy(p3);
      tip.rotation.z = -sx * 0.95;
      tip.rotation.x = sz * 0.95;
      g.add(tip);
    }
  }

  // ---- fascia boards & neon edges
  const fy = edgeY - 0.015;
  boxC(g, M.woodDeep, outerW * 0.97, 0.09, 0.075, cx, fy, cz + outerD / 2 - 0.035, { cast: false });
  boxC(g, M.woodDeep, outerW * 0.97, 0.09, 0.075, cx, fy, cz - outerD / 2 + 0.035, { cast: false });
  boxC(g, M.woodDeep, 0.075, 0.09, outerD * 0.97, cx + outerW / 2 - 0.035, fy, cz, { cast: false });
  boxC(g, M.woodDeep, 0.075, 0.09, outerD * 0.97, cx - outerW / 2 + 0.035, fy, cz, { cast: false });

  if (neon !== null) {
    const inset = 0.52;
    const yy = edgeY + 0.055;
    neonBar(g, neon, outerW - inset * 2, 0.05, 0.045, cx, yy, cz + outerD / 2 + 0.03, { intensity: neonI, speed: 1.1 });
    neonBar(g, neon, outerW - inset * 2, 0.05, 0.045, cx, yy, cz - outerD / 2 - 0.03, { intensity: neonI, speed: 1.1, phase: 1.9 });
    neonBar(g, neon, 0.045, 0.05, outerD - inset * 2, cx + outerW / 2 + 0.03, yy, cz, { intensity: neonI, speed: 1.1, phase: 0.8 });
    neonBar(g, neon, 0.045, 0.05, outerD - inset * 2, cx - outerW / 2 - 0.03, yy, cz, { intensity: neonI, speed: 1.1, phase: 2.7 });
  }
  return g;
}

/* ================================================================== */
/*  Listening-Rain Pavilion (听雨阁)                                    */
/* ================================================================== */

export function buildTower(root) {
  const g = group(root);
  const cx = -8.0;
  const cz = -7.9;

  // stone plinth
  boxB(g, M.stoneDark, 2.95, 0.42, 2.95, cx, 0, cz, { outline: true });
  boxB(g, M.stoneMid, 2.8, 0.1, 2.8, cx, 0.36, cz, { outline: true });

  /* ---------------- lower storey ---------------- */
  boxB(g, M.plaster, 2.3, 3.12, 2.3, cx, 0.38, cz, { outline: true });
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      boxB(g, M.woodRed, 0.17, 3.16, 0.17, cx + sx * 1.075, 0.38, cz + sz * 1.075, { outline: true });
    }
  }
  // horizontal timber bands
  boxC(g, M.woodRedDark, 2.34, 0.13, 0.04, cx, 3.22, cz + 1.17, { cast: false });
  boxC(g, M.woodRedDark, 0.04, 0.13, 2.34, cx + 1.17, 3.22, cz, { cast: false });
  // lower windows (+z & +x)
  const paperMatLower = new THREE.MeshBasicMaterial({ map: T.paperTex, color: new THREE.Color(1.05, 0.92, 0.72) });
  // +z face
  boxC(g, M.woodRedDark, 1.52, 0.62, 0.07, cx, 0.99, cz + 1.155, { outline: true });
  plane(g, paperMatLower, 1.26, 1.55, cx, 1.98, cz + 1.156, { cast: false });
  addLattice(g, { x: cx, y: 1.98, z: cz + 1.17, w: 1.3, h: 1.6, mat: M.woodDeep, cell: 0.28, rows: 5, pattern: 'step', frameW: 0.075, outline: true });
  // +x face
  boxC(g, M.woodRedDark, 0.07, 0.62, 1.52, cx + 1.155, 0.99, cz, { outline: true });
  plane(g, paperMatLower, 1.26, 1.55, cx + 1.157, 1.98, cz, { ry: Math.PI / 2, cast: false });
  addLattice(g, { x: cx + 1.17, y: 1.98, z: cz, ry: Math.PI / 2, w: 1.3, h: 1.6, mat: M.woodDeep, cell: 0.28, rows: 5, pattern: 'step', frameW: 0.075, outline: true });

  /* ---------------- tier 1 roof ---------------- */
  addTierRoof(g, {
    cx,
    cz,
    topY: 3.62,
    topW: 2.12,
    topD: 2.12,
    outerW: 3.78,
    outerD: 3.78,
    height: 1.0,
    curve: 1.5,
    spacing: 0.24,
    radius: 0.06,
    neon: 0xff5ed2,
    neonI: 2.0,
    hipRadius: 0.072,
    hornExt: 0.32,
  });
  // little plateau cover around the upper storey
  boxC(g, M.woodDeep, 2.14, 0.07, 2.14, cx, 3.63, cz, { outline: true });

  /* ---------------- upper storey ---------------- */
  boxB(g, M.plaster, 1.9, 1.7, 1.9, cx, 3.5, cz, { outline: true });
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      boxB(g, M.woodRed, 0.14, 1.74, 0.14, cx + sx * 0.88, 3.5, cz + sz * 0.88, { outline: true });
    }
  }
  boxC(g, M.woodRedDark, 1.94, 0.09, 0.04, cx, 4.1, cz + 0.955, { cast: false });
  boxC(g, M.woodRedDark, 0.04, 0.09, 1.94, cx + 0.955, 4.1, cz, { cast: false });
  const paperMatUpper = new THREE.MeshBasicMaterial({ map: T.paperTex, color: new THREE.Color(1.42, 1.25, 1.0) });
  // +z upper window
  plane(g, paperMatUpper, 0.95, 0.86, cx, 4.68, cz + 0.958, { cast: false });
  addLattice(g, { x: cx, y: 4.68, z: cz + 0.975, w: 0.99, h: 0.9, mat: M.woodDeep, cols: 3, rows: 3, pattern: 'step', frameW: 0.06, barW: 0.032, cell: 0.26, outline: true });
  // +x upper window
  plane(g, paperMatUpper, 0.95, 0.86, cx + 0.959, 4.68, cz, { ry: Math.PI / 2, cast: false });
  addLattice(g, { x: cx + 0.975, y: 4.68, z: cz, ry: Math.PI / 2, w: 0.99, h: 0.9, mat: M.woodDeep, cols: 3, rows: 3, pattern: 'step', frameW: 0.06, barW: 0.032, cell: 0.26, outline: true });

  // little name board on +x face
  boxC(g, M.woodBlack, 0.06, 0.78, 0.23, cx + 0.955, 4.68, cz - 0.72, { outline: true });
  const nameMat = new THREE.MeshBasicMaterial({ map: T.signTexture('听雨阁', { vertical: true, color: '#ffe6b0', glow: '#ffa94a', accent: '#ffbd7a', border: '#5fe6ff', tintA: 'rgba(80,48,20,0.55)', tintB: 'rgba(20,50,90,0.45)' }), transparent: true, color: new THREE.Color(1.18, 1.12, 1.02), depthWrite: false });
  plane(g, nameMat, 0.215, 0.74, cx + 0.989, 4.68, cz - 0.72, { ry: Math.PI / 2, cast: false, renderOrder: 3 });

  // wrap-around balcony on +x / +z
  const deckY = 4.12;
  boxC(g, M.woodDeep, 0.52, 0.085, 2.12, cx + 0.95 + 0.25, deckY, cz, { outline: true });
  boxC(g, M.woodDeep, 2.12, 0.085, 0.52, cx, deckY, cz + 0.95 + 0.25, { outline: true });
  // deck braces
  for (const bz of [-8.72, -7.9, -7.08]) {
    boxC(g, M.woodRedDark, 0.34, 0.09, 0.09, cx + 0.98, deckY - 0.1, bz, { rz: -0.55, cast: false });
  }
  for (const bx of [-8.82, -8.0, -7.18]) {
    boxC(g, M.woodRedDark, 0.09, 0.09, 0.34, bx, deckY - 0.1, cz + 0.98, { rx: 0.55, cast: false });
  }
  // railings
  const railZ = [-8.9, -8.24, -7.58, -6.92];
  railZ.forEach((z) => boxB(g, M.woodRed, 0.06, 0.43, 0.06, cx + 1.2, deckY + 0.04, z, { outline: false }));
  boxC(g, M.woodRed, 0.075, 0.065, 2.08, cx + 1.2, deckY + 0.49, cz, { outline: true });
  boxC(g, M.woodRedDark, 0.05, 0.05, 2.02, cx + 1.2, deckY + 0.28, cz, { cast: false });
  const railX = [-8.9, -8.24, -7.58, -6.92];
  railX.forEach((x) => boxB(g, M.woodRed, 0.06, 0.43, 0.06, x, deckY + 0.04, cz + 1.2, { outline: false }));
  boxC(g, M.woodRed, 2.08, 0.065, 0.075, cx, deckY + 0.49, cz + 1.2, { outline: true });
  boxC(g, M.woodRedDark, 2.02, 0.05, 0.05, cx, deckY + 0.28, cz + 1.2, { cast: false });
  // corner post
  boxB(g, M.woodRed, 0.085, 0.52, 0.085, cx + 1.2, deckY + 0.04, cz + 1.2, { outline: true });

  // lanterns on the balcony
  addLantern(g, cx + 1.27, deckY + 0.02, cz + 1.24, { r: 0.18, h: 0.34, char: '茶', string: 0.14, tassel: 0.26, intensity: 1.62, phase: 0.4 });
  addLantern(g, cx + 1.27, deckY + 0.02, cz - 0.66, { r: 0.17, h: 0.32, char: '雨', string: 0.14, tassel: 0.24, intensity: 1.55, phase: 2.6 });

  /* ---------------- top roof ---------------- */
  addTierRoof(g, {
    cx,
    cz,
    topY: 5.42,
    topW: 0.52,
    topD: 0.52,
    outerW: 3.16,
    outerD: 3.16,
    height: 1.38,
    curve: 1.65,
    spacing: 0.23,
    radius: 0.058,
    neon: 0x9a78ff,
    neonI: 2.25,
    hipRadius: 0.078,
    hornExt: 0.36,
  });
  // finial
  cyl(g, M.gold, 0.16, 0.23, 0.14, 12, cx, 5.42, cz, { outline: false });
  sphere(g, M.gold, 0.155, cx, 5.67, cz, { seg: 12, rings: 9 });
  cyl(g, M.goldDark, 0.045, 0.075, 0.22, 8, cx, 5.78, cz, { cast: false });
  sphere(g, M.gold, 0.1, cx, 6.04, cz, { seg: 10, rings: 8 });
  cyl(g, M.gold, 0.008, 0.05, 0.46, 8, cx, 6.1, cz, { cast: false });

  // warm interior glow elements / paper lamps
  addPaperLamp(g, cx + 0.35, 4.05, cz + 0.42, { r: 0.15, h: 0.34, string: 0.12, intensity: 1.5, phase: 1.3 });

  buildTowerInterior(g, { cx, cz });

  return g;
}
