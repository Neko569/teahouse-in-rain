import * as THREE from 'three';
import { makeRng, clamp } from './core.js';

const CN = '"Microsoft YaHei", "PingFang SC", "Noto Sans SC", sans-serif';
const KAI = '"KaiTi", "STKaiti", "Kaiti SC", "Microsoft YaHei", serif';
const MONO = '"Consolas", "Cascadia Mono", "Courier New", monospace';

function mkCanvas(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  draw(ctx, w, h);
  return c;
}

export function canvasTex(w, h, draw, opts = {}) {
  const tex = new THREE.CanvasTexture(mkCanvas(w, h, draw));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = opts.aniso ?? 8;
  if (opts.repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(opts.repeat[0], opts.repeat[1]);
  }
  if (opts.clamp) {
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
  }
  tex.needsUpdate = true;
  return tex;
}

export function cloneTex(tex) {
  const t = tex.clone();
  t.needsUpdate = true;
  return t;
}

function rrPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function glowText(ctx, text, x, y, opt = {}) {
  const {
    font = `bold 64px ${CN}`,
    color = '#ffffff',
    glow = color,
    blur = 18,
    align = 'center',
    baseline = 'middle',
    stroke = null,
    strokeWidth = 2,
    repeats = 2,
  } = opt;
  ctx.save();
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.shadowColor = glow;
  ctx.shadowBlur = blur;
  ctx.fillStyle = color;
  for (let i = 0; i < repeats; i++) ctx.fillText(text, x, y);
  if (stroke) {
    ctx.shadowBlur = 0;
    ctx.lineWidth = strokeWidth;
    ctx.strokeStyle = stroke;
    ctx.strokeText(text, x, y);
  }
  ctx.restore();
}

function speckle(ctx, w, h, n, seed, colors, aMin = 0.03, aMax = 0.12) {
  const r = makeRng(seed);
  for (let i = 0; i < n; i++) {
    ctx.globalAlpha = aMin + r() * (aMax - aMin);
    ctx.fillStyle = colors[Math.floor(r() * colors.length)];
    const s = 0.5 + r() * 2.2;
    ctx.fillRect(r() * w, r() * h, s, s);
  }
  ctx.globalAlpha = 1;
}

/* ------------------------------------------------------------------ */
/*  Surface textures                                                   */
/* ------------------------------------------------------------------ */

export const brickTex = canvasTex(
  512,
  512,
  (ctx, w, h) => {
    const r = makeRng(11);
    ctx.fillStyle = '#27344a';
    ctx.fillRect(0, 0, w, h);
    const rows = 12;
    const bh = h / rows;
    const bw = 98;
    const palette = ['#4b5f79', '#556b84', '#42566f', '#5d728a', '#3b4f67', '#486173', '#52657c'];
    for (let row = 0; row < rows; row++) {
      const off = row % 2 === 0 ? 0 : -bw / 2;
      for (let x = off; x < w; x += bw) {
        const bwid = bw - 5 + r() * 2;
        const col = palette[Math.floor(r() * palette.length)];
        ctx.fillStyle = col;
        ctx.fillRect(x + 3, row * bh + 3, bwid, bh - 5);
        const g = ctx.createLinearGradient(0, row * bh, 0, (row + 1) * bh);
        g.addColorStop(0, 'rgba(200,225,255,0.13)');
        g.addColorStop(0.25, 'rgba(200,225,255,0.02)');
        g.addColorStop(1, 'rgba(5,10,22,0.22)');
        ctx.fillStyle = g;
        ctx.fillRect(x + 3, row * bh + 3, bwid, bh - 5);
        if (r() < 0.12) {
          ctx.fillStyle = 'rgba(56,92,82,0.45)';
          ctx.fillRect(x + 3 + r() * 40, row * bh + bh - 11, 20 + r() * 35, 8);
        }
        if (r() < 0.2) {
          ctx.fillStyle = 'rgba(12,20,34,0.25)';
          ctx.fillRect(x + 3 + r() * 50, row * bh + 5, 16 + r() * 25, bh - 10);
        }
      }
    }
    // damp streaks
    for (let i = 0; i < 18; i++) {
      const x = r() * w;
      const len = 60 + r() * 260;
      const g = ctx.createLinearGradient(0, 0, 0, len);
      g.addColorStop(0, 'rgba(8,14,28,0.22)');
      g.addColorStop(1, 'rgba(8,14,28,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, 6 + r() * 16, len);
    }
    speckle(ctx, w, h, 700, 12, ['#a5c0de', '#0a1220', '#5c8a86'], 0.03, 0.1);
  },
  { repeat: [1, 1] }
);

export const plasterTex = canvasTex(
  512,
  512,
  (ctx, w, h) => {
    const r = makeRng(22);
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#d7e2ec');
    g.addColorStop(0.55, '#c6d4e0');
    g.addColorStop(1, '#a9bccd');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) {
      const x = r() * w;
      const y = r() * h;
      const rad = 30 + r() * 100;
      const rg = ctx.createRadialGradient(x, y, 0, x, y, rad);
      const dark = r() < 0.6;
      rg.addColorStop(0, dark ? 'rgba(74,102,128,0.11)' : 'rgba(255,255,255,0.12)');
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg;
      ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    // rain stains from the top
    for (let i = 0; i < 26; i++) {
      const x = r() * w;
      const y0 = r() * h * 0.35;
      const len = 80 + r() * 250;
      const lg = ctx.createLinearGradient(0, y0, 0, y0 + len);
      lg.addColorStop(0, 'rgba(44,68,92,0.22)');
      lg.addColorStop(1, 'rgba(44,68,92,0)');
      ctx.fillStyle = lg;
      ctx.fillRect(x, y0, 2 + r() * 9, len);
    }
    // damp rising from bottom
    const bg = ctx.createLinearGradient(0, h - 150, 0, h);
    bg.addColorStop(0, 'rgba(38,66,80,0)');
    bg.addColorStop(1, 'rgba(38,66,80,0.4)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, h - 150, w, 150);
    // a few exposed plaster patches
    for (let i = 0; i < 4; i++) {
      const x = r() * (w - 80);
      const y = 60 + r() * (h - 160);
      ctx.fillStyle = 'rgba(84,92,104,0.28)';
      ctx.beginPath();
      ctx.ellipse(x + 30, y + 20, 22 + r() * 16, 12 + r() * 12, r() * 2, 0, Math.PI * 2);
      ctx.fill();
    }
    speckle(ctx, w, h, 900, 23, ['#6e8ba2', '#ffffff', '#415c74'], 0.025, 0.08);
  },
  { repeat: [1, 1] }
);

export const woodTex = canvasTex(
  512,
  512,
  (ctx, w, h) => {
    const r = makeRng(33);
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, '#e3caa6');
    g.addColorStop(0.5, '#ead4b4');
    g.addColorStop(1, '#d8be99');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 170; i++) {
      const y0 = r() * h;
      const amp = 2 + r() * 9;
      const freq = 0.008 + r() * 0.014;
      const ph = r() * 10;
      ctx.strokeStyle = `rgba(${70 + r() * 40}, ${40 + r() * 25}, ${18 + r() * 18}, ${0.04 + r() * 0.15})`;
      ctx.lineWidth = 0.6 + r() * 2.2;
      ctx.beginPath();
      for (let x = -10; x <= w + 10; x += 12) {
        const y = y0 + Math.sin(x * freq + ph) * amp + Math.sin(x * 0.03 + ph * 2) * 1.4;
        if (x === -10) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    // knots
    for (let i = 0; i < 5; i++) {
      const x = r() * w;
      const y = r() * h;
      for (let k = 0; k < 4; k++) {
        ctx.strokeStyle = `rgba(74,42,22,${0.22 - k * 0.04})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(x, y, 8 + k * 6, 4 + k * 3, r() * 0.6, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    // soft vertical sheen
    const sg = ctx.createLinearGradient(0, 0, w, 0);
    sg.addColorStop(0, 'rgba(255,255,255,0.04)');
    sg.addColorStop(0.5, 'rgba(255,255,255,0.1)');
    sg.addColorStop(1, 'rgba(255,255,255,0.03)');
    ctx.fillStyle = sg;
    ctx.fillRect(0, 0, w, h);
  },
  { repeat: [1, 1] }
);

export const stoneTex = canvasTex(
  256,
  256,
  (ctx, w, h) => {
    const r = makeRng(44);
    ctx.fillStyle = '#d5dce5';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) {
      const x = r() * w;
      const y = r() * h;
      const rad = 12 + r() * 44;
      const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, r() < 0.5 ? 'rgba(90,110,134,0.13)' : 'rgba(255,255,255,0.13)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    speckle(ctx, w, h, 1200, 45, ['#5a6c84', '#ffffff', '#33465e'], 0.04, 0.14);
  },
  { repeat: [1, 1] }
);

export const paperTex = canvasTex(256, 256, (ctx, w, h) => {
  const g = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.72);
  g.addColorStop(0, '#fff3d2');
  g.addColorStop(0.5, '#ffd795');
  g.addColorStop(1, '#e8a25a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  const r = makeRng(55);
  for (let i = 0; i < 60; i++) {
    ctx.strokeStyle = `rgba(150,90,40,${0.04 + r() * 0.06})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    const y = r() * h;
    ctx.moveTo(0, y);
    ctx.lineTo(w, y + (r() - 0.5) * 8);
    ctx.stroke();
  }
});

/* ------------------------------------------------------------------ */
/*  Lanterns                                                           */
/* ------------------------------------------------------------------ */

export function lanternTex(char = '茶', style = 'red') {
  return canvasTex(256, 512, (ctx, w, h) => {
    const red = style === 'red';
    // cylindrical wrap: bright middle, deep edges
    const g = ctx.createLinearGradient(0, 0, w, 0);
    if (red) {
      g.addColorStop(0, '#b3241b');
      g.addColorStop(0.24, '#ff6a35');
      g.addColorStop(0.5, '#ffb461');
      g.addColorStop(0.76, '#ff6a35');
      g.addColorStop(1, '#b3241b');
    } else {
      g.addColorStop(0, '#c98745');
      g.addColorStop(0.25, '#ffd58f');
      g.addColorStop(0.5, '#fff2cf');
      g.addColorStop(0.75, '#ffd58f');
      g.addColorStop(1, '#c98745');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // top and bottom darker rims
    const tg = ctx.createLinearGradient(0, 0, 0, h);
    tg.addColorStop(0, 'rgba(70,15,8,0.65)');
    tg.addColorStop(0.14, 'rgba(70,15,8,0)');
    tg.addColorStop(0.86, 'rgba(70,15,8,0)');
    tg.addColorStop(1, 'rgba(70,15,8,0.65)');
    ctx.fillStyle = tg;
    ctx.fillRect(0, 0, w, h);
    // ribs
    for (let i = 0; i < 12; i++) {
      const x = (i / 12) * w;
      ctx.strokeStyle = 'rgba(92,24,12,0.34)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,220,160,0.15)';
      ctx.beginPath();
      ctx.moveTo(x + 3, 0);
      ctx.lineTo(x + 3, h);
      ctx.stroke();
    }
    const ink = red ? 'rgba(84,16,10,0.82)' : 'rgba(92,44,20,0.8)';
    if (char) {
      for (const cx of [w * 0.25, w * 0.75]) {
        ctx.save();
        ctx.font = `bold 112px ${KAI}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = ink;
        ctx.fillText(char, cx, h * 0.5);
        ctx.restore();
      }
    }
  });
}

export function lanternPaperTex(char = '') {
  return canvasTex(256, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#e7a258');
    g.addColorStop(0.2, '#ffe4ad');
    g.addColorStop(0.5, '#fff3d4');
    g.addColorStop(0.8, '#ffe0a5');
    g.addColorStop(1, '#d5914c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x <= w; x += 32) {
      ctx.strokeStyle = 'rgba(130,72,36,0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y <= h; y += 40) {
      ctx.strokeStyle = 'rgba(130,72,36,0.24)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    if (char) {
      for (const cx of [w * 0.25, w * 0.75]) {
        ctx.save();
        ctx.font = `bold 120px ${KAI}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = 'rgba(120,54,28,0.65)';
        ctx.fillText(char, cx, h * 0.5);
        ctx.restore();
      }
    }
  });
}

/* ------------------------------------------------------------------ */
/*  Text / signs                                                       */
/* ------------------------------------------------------------------ */

export function plaqueTexture(text, opts = {}) {
  const vertical = !!opts.vertical;
  const W = vertical ? 160 : 640;
  const H = vertical ? 640 : 180;
  return canvasTex(
    W,
    H,
    (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const color = opts.color || '#ffe2a2';
      const glow = opts.glow || '#ffae4d';
      const font = opts.font || KAI;
      if (vertical) {
        const chars = [...text];
        const step = (h - 90) / chars.length;
        const fs = Math.min(92, step * 0.84);
        chars.forEach((ch, i) => {
          glowText(ctx, ch, w / 2, 48 + step * (i + 0.5), {
            font: `bold ${fs}px ${font}`,
            color,
            glow,
            blur: 14,
          });
        });
      } else {
        const fs = opts.size || 112;
        glowText(ctx, text, w / 2, h * 0.48, {
          font: `bold ${fs}px ${font}`,
          color,
          glow,
          blur: 16,
          stroke: 'rgba(50,20,8,0.55)',
          strokeWidth: 5,
        });
        if (opts.sub) {
          glowText(ctx, opts.sub, w / 2, h * 0.86, {
            font: `600 22px ${CN}`,
            color: opts.subColor || '#ffd08a',
            glow,
            blur: 6,
          });
        }
        if (opts.seal) {
          ctx.fillStyle = '#c7382b';
          rrPath(ctx, w - 78, 22, 44, 44, 6);
          ctx.fill();
          glowText(ctx, opts.seal, w - 56, 45, { font: `bold 24px ${KAI}`, color: '#ffe9c9', glow: '#000', blur: 2 });
        }
      }
    },
    { clamp: true }
  );
}

/** Dark board with bright neon calligraphy - used as a lit sign face. */
export function signTexture(text, opts = {}) {
  const vertical = !!opts.vertical;
  const W = vertical ? 200 : 640;
  const H = vertical ? 640 : 200;
  return canvasTex(
    W,
    H,
    (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const bg = opts.bg || '#0a0f22';
      rrPath(ctx, 4, 4, w - 8, h - 8, 14);
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.save();
      rrPath(ctx, 4, 4, w - 8, h - 8, 14);
      ctx.clip();
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, opts.tintA || 'rgba(30,70,130,0.55)');
      g.addColorStop(0.55, 'rgba(10,14,36,0.15)');
      g.addColorStop(1, opts.tintB || 'rgba(130,30,110,0.5)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
      const color = opts.color || '#9af6ff';
      const glow = opts.glow || opts.accent || '#43d9ff';
      const border = opts.border || opts.accent || '#ff5ed2';
      // outer neon border
      ctx.save();
      ctx.shadowColor = border;
      ctx.shadowBlur = 16;
      ctx.strokeStyle = border;
      ctx.lineWidth = 6;
      rrPath(ctx, 10, 10, w - 20, h - 20, 12);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 1.5;
      rrPath(ctx, 18, 18, w - 36, h - 36, 9);
      ctx.stroke();
      ctx.restore();
      // corner notches
      ctx.fillStyle = border;
      for (const [cx, cy] of [
        [10, 10],
        [w - 10, 10],
        [10, h - 10],
        [w - 10, h - 10],
      ]) {
        ctx.beginPath();
        ctx.arc(cx, cy, 7, 0, Math.PI * 2);
        ctx.fill();
      }
      if (vertical) {
        const chars = [...text];
        const step = (h - 140) / chars.length;
        const fs = Math.min(118, step * 0.86);
        chars.forEach((ch, i) => {
          glowText(ctx, ch, w / 2, 82 + step * (i + 0.5), {
            font: `bold ${fs}px ${KAI}`,
            color,
            glow,
            blur: 20,
            stroke: 'rgba(10,14,30,0.55)',
            strokeWidth: 4,
          });
        });
        if (opts.sub) {
          ctx.save();
          ctx.translate(28, h - 46);
          ctx.font = `600 20px ${MONO}`;
          ctx.fillStyle = opts.accent || '#ffc4ef';
          ctx.textAlign = 'left';
          ctx.fillText(opts.sub, 0, 0);
          ctx.restore();
        }
      } else {
        const fs = opts.size || (text.length > 4 ? 108 : 126);
        glowText(ctx, text, w / 2, h * 0.46, {
          font: `bold ${fs}px ${KAI}`,
          color,
          glow,
          blur: 22,
          stroke: 'rgba(10,14,30,0.55)',
          strokeWidth: 4,
        });
        if (opts.sub) {
          glowText(ctx, opts.sub, w / 2, h * 0.84, {
            font: `600 23px ${MONO}`,
            color: opts.accent || '#ffc4ef',
            glow: opts.accent || '#ff5ed2',
            blur: 8,
          });
        }
      }
    },
    { clamp: true }
  );
}

/* ------------------------------------------------------------------ */
/*  Holograms                                                          */
/* ------------------------------------------------------------------ */

export function holoSignTexture() {
  return canvasTex(
    768,
    288,
    (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      // translucent gradient body
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, 'rgba(70,225,255,0.22)');
      g.addColorStop(0.5, 'rgba(110,120,255,0.12)');
      g.addColorStop(1, 'rgba(255,90,220,0.22)');
      ctx.fillStyle = g;
      ctx.fillRect(8, 8, w - 16, h - 16);
      // scan lines
      for (let y = 10; y < h - 8; y += 6) {
        ctx.fillStyle = 'rgba(140,235,255,0.07)';
        ctx.fillRect(10, y, w - 20, 2);
      }
      // frame
      ctx.save();
      ctx.shadowBlur = 16;
      ctx.shadowColor = '#4de6ff';
      ctx.strokeStyle = '#82f2ff';
      ctx.lineWidth = 5;
      // corner brackets
      const L = 70;
      for (const [sx, sy, ox, oy] of [
        [1, 1, 14, 14],
        [-1, 1, w - 14, 14],
        [1, -1, 14, h - 14],
        [-1, -1, w - 14, h - 14],
      ]) {
        ctx.beginPath();
        ctx.moveTo(ox + sx * L, oy);
        ctx.lineTo(ox, oy);
        ctx.lineTo(ox, oy + sy * 44);
        ctx.stroke();
      }
      ctx.restore();
      // tag top-left
      glowText(ctx, 'NEO · JIANGNAN', 44, 42, { font: `bold 22px ${MONO}`, color: '#a8f6ff', glow: '#36d8ff', blur: 8, align: 'left' });
      glowText(ctx, 'EST. 2049 // TEA', w - 44, 42, { font: `bold 20px ${MONO}`, color: '#ffc0f0', glow: '#ff5ed2', blur: 8, align: 'right' });
      // main calligraphy
      glowText(ctx, '听雨茶肆', w / 2, h * 0.52, {
        font: `bold 140px ${KAI}`,
        color: '#f2fdff',
        glow: '#5fe6ff',
        blur: 26,
        stroke: 'rgba(120,70,255,0.55)',
        strokeWidth: 5,
      });
      // decorative side circles
      for (const cx of [112, w - 112]) {
        ctx.save();
        ctx.strokeStyle = '#ff7fdc';
        ctx.shadowColor = '#ff4fd0';
        ctx.shadowBlur = 14;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx, h * 0.52, 30, 0, Math.PI * 2);
        ctx.stroke();
        ctx.font = `bold 30px ${KAI}`;
        ctx.fillStyle = '#ffd2f3';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('茶', cx, h * 0.52 + 2);
        ctx.restore();
      }
      // bottom line
      ctx.fillStyle = 'rgba(130,240,255,0.7)';
      ctx.fillRect(200, h - 46, w - 400, 2);
      glowText(ctx, 'RAINY NIGHT TEA HOUSE  ·  雨夜营业中', w / 2, h - 26, {
        font: `600 20px ${CN}`,
        color: '#ffe6a8',
        glow: '#ffb14d',
        blur: 8,
      });
    },
    { clamp: true }
  );
}

export function holoMenuTexture() {
  return canvasTex(
    512,
    660,
    (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, 'rgba(24,70,110,0.55)');
      g.addColorStop(0.5, 'rgba(14,32,72,0.38)');
      g.addColorStop(1, 'rgba(50,18,90,0.5)');
      rrPath(ctx, 8, 8, w - 16, h - 16, 20);
      ctx.fillStyle = g;
      ctx.fill();
      for (let y = 12; y < h - 10; y += 7) {
        ctx.fillStyle = 'rgba(130,230,255,0.05)';
        ctx.fillRect(12, y, w - 24, 2);
      }
      ctx.save();
      ctx.shadowColor = '#4fe8ff';
      ctx.shadowBlur = 14;
      ctx.strokeStyle = '#8bf3ff';
      ctx.lineWidth = 5;
      rrPath(ctx, 14, 14, w - 28, h - 28, 16);
      ctx.stroke();
      ctx.restore();
      glowText(ctx, '听 雨 茶 单', w / 2, 74, { font: `bold 62px ${KAI}`, color: '#f0fdff', glow: '#4fe3ff', blur: 18 });
      glowText(ctx, 'TEA MENU  //  RAINY NIGHT SPECIAL', w / 2, 126, { font: `600 20px ${MONO}`, color: '#ffb8ef', glow: '#ff58d4', blur: 8 });
      ctx.fillStyle = 'rgba(140,240,255,0.55)';
      ctx.fillRect(44, 154, w - 88, 2);
      const items = [
        ['桂花乌龙', 'OSMANTHUS OOLONG', '¥18', '#ffe19a'],
        ['雨前龙井', 'PRE-RAIN LONGJING', '¥22', '#a9f5ff'],
        ['茉莉银针', 'JASMINE SILVER', '¥16', '#ffc4ee'],
        ['陈皮普洱', 'AGED PUER', '¥20', '#ffcf8f'],
        ['夜雨特调', 'MIDNIGHT BREW', '¥26', '#9fffd9'],
      ];
      items.forEach(([cn, en, price, col], i) => {
        const y = 204 + i * 78;
        glowText(ctx, cn, 50, y, { font: `bold 39px ${CN}`, color: '#f2fbff', glow: '#77e9ff', blur: 8, align: 'left' });
        glowText(ctx, en, 52, y + 27, { font: `500 16px ${MONO}`, color: 'rgba(160,220,240,0.8)', glow: '#000', blur: 0, align: 'left' });
        ctx.save();
        ctx.setLineDash([3, 7]);
        ctx.strokeStyle = 'rgba(130,235,255,0.35)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(232, y + 5);
        ctx.lineTo(390, y + 5);
        ctx.stroke();
        ctx.restore();
        glowText(ctx, price, w - 46, y + 4, { font: `bold 40px ${MONO}`, color: col, glow: col, blur: 12, align: 'right' });
      });
      ctx.fillStyle = 'rgba(140,240,255,0.45)';
      ctx.fillRect(44, h - 104, w - 88, 2);
      glowText(ctx, '◈ 扫码点单  ·  SCAN TO ORDER  ·  全息投影 HOLOGram', w / 2, h - 70, {
        font: `600 20px ${CN}`,
        color: '#bff5ff',
        glow: '#4fe0ff',
        blur: 8,
      });
      glowText(ctx, '24H OPEN  ·  听雨巷 7 号', w / 2, h - 38, { font: `600 19px ${MONO}`, color: '#ffdca6', glow: '#ff9d43', blur: 6 });
    },
    { clamp: true }
  );
}

export function holoScreenTexture(variant = 0) {
  return canvasTex(
    384,
    768,
    (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createLinearGradient(0, 0, w, h);
      if (variant === 0) {
        g.addColorStop(0, 'rgba(40,160,230,0.45)');
        g.addColorStop(0.5, 'rgba(20,50,120,0.22)');
        g.addColorStop(1, 'rgba(120,50,220,0.4)');
      } else {
        g.addColorStop(0, 'rgba(140,40,170,0.42)');
        g.addColorStop(0.5, 'rgba(30,40,110,0.22)');
        g.addColorStop(1, 'rgba(30,150,210,0.4)');
      }
      rrPath(ctx, 6, 6, w - 12, h - 12, 18);
      ctx.fillStyle = g;
      ctx.fill();
      for (let y = 10; y < h - 8; y += 6) {
        ctx.fillStyle = 'rgba(150,235,255,0.06)';
        ctx.fillRect(10, y, w - 20, 2);
      }
      ctx.save();
      ctx.shadowColor = variant === 0 ? '#4fe8ff' : '#ff6cd8';
      ctx.shadowBlur = 14;
      ctx.strokeStyle = variant === 0 ? '#8cf4ff' : '#ffa4ea';
      ctx.lineWidth = 5;
      rrPath(ctx, 12, 12, w - 24, h - 24, 14);
      ctx.stroke();
      ctx.restore();

      if (variant === 0) {
        glowText(ctx, '◈ LANE 07', 36, 50, { font: `bold 22px ${MONO}`, color: '#9ff5ff', glow: '#35d9ff', blur: 8, align: 'left' });
        glowText(ctx, '听雨巷', w / 2, 132, { font: `bold 92px ${KAI}`, color: '#f4feff', glow: '#56e3ff', blur: 22 });
        glowText(ctx, 'TINGYU ALLEY', w / 2, 196, { font: `600 22px ${MONO}`, color: '#ffc2f0', glow: '#ff5ed2', blur: 8 });
        // map lines
        ctx.save();
        ctx.strokeStyle = 'rgba(150,240,255,0.65)';
        ctx.lineWidth = 4;
        ctx.shadowColor = '#44dcff';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.moveTo(52, 420);
        ctx.lineTo(132, 420);
        ctx.lineTo(132, 318);
        ctx.lineTo(262, 318);
        ctx.lineTo(262, 380);
        ctx.stroke();
        ctx.fillStyle = '#ff7fdc';
        ctx.beginPath();
        ctx.arc(132, 372, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        glowText(ctx, 'YOU ARE HERE', 164, 362, { font: `bold 15px ${MONO}`, color: '#ffd0f2', glow: '#ff5ed2', blur: 5, align: 'left' });
        glowText(ctx, '听雨茶肆', 52, 470, { font: `bold 34px ${CN}`, color: '#f8fdff', glow: '#66e6ff', blur: 10, align: 'left' });
        glowText(ctx, '→ 30m', w - 44, 472, { font: `bold 34px ${MONO}`, color: '#9fffd2', glow: '#3df2b1', blur: 12, align: 'right' });
        ctx.fillStyle = 'rgba(150,240,255,0.35)';
        ctx.fillRect(44, 506, w - 88, 2);
        glowText(ctx, '雨夜路滑 · 请慢行', w / 2, 548, { font: `600 28px ${CN}`, color: '#ffe8b2', glow: '#ffb14d', blur: 9 });
        // waveform bars
        const r = makeRng(71);
        for (let i = 0; i < 22; i++) {
          const bh = 12 + r() * 62;
          ctx.fillStyle = i % 3 === 0 ? 'rgba(255,130,220,0.8)' : 'rgba(120,235,255,0.8)';
          ctx.fillRect(52 + i * 13, 670 - bh, 7, bh);
        }
        glowText(ctx, 'SIGNAL ▮▮▮▮▯  RAIN 96%', w / 2, 716, { font: `600 17px ${MONO}`, color: '#a7ecff', glow: '#42d6ff', blur: 5 });
      } else {
        glowText(ctx, 'NIGHT LIMITED', 36, 50, { font: `bold 22px ${MONO}`, color: '#ffb5ec', glow: '#ff58d4', blur: 8, align: 'left' });
        glowText(ctx, '雨夜', w / 2, 132, { font: `bold 104px ${KAI}`, color: '#fff2fb', glow: '#ff62d8', blur: 22 });
        glowText(ctx, '限定', w / 2, 226, { font: `bold 104px ${KAI}`, color: '#eefcff', glow: '#54e4ff', blur: 22 });
        // cup icon
        ctx.save();
        ctx.strokeStyle = '#ffd58d';
        ctx.shadowColor = '#ff9e3d';
        ctx.shadowBlur = 16;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.arc(w / 2, 400, 62, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(w / 2, 358, 64, 0, Math.PI, false);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(w / 2 + 86, 372, 28, -0.5 * Math.PI, 0.5 * Math.PI);
        ctx.stroke();
        ctx.restore();
        for (const sx of [-26, 0, 28]) {
          ctx.strokeStyle = 'rgba(160,240,255,0.75)';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(w / 2 + sx, 276);
          ctx.quadraticCurveTo(w / 2 + sx + 14, 256, w / 2 + sx, 236);
          ctx.stroke();
        }
        glowText(ctx, '桂花乌龙 · 第二杯半价', w / 2, 512, { font: `bold 30px ${CN}`, color: '#fff0d0', glow: '#ffab4e', blur: 10 });
        glowText(ctx, 'OSMANTHUS OOLONG  //  2ND 50% OFF', w / 2, 552, { font: `600 16px ${MONO}`, color: '#ffc1ee', glow: '#ff58d4', blur: 5 });
        ctx.fillStyle = 'rgba(255,150,225,0.4)';
        ctx.fillRect(44, 590, w - 88, 2);
        glowText(ctx, '听雨茶肆  ·  TEA HOUSE', w / 2, 636, { font: `bold 30px ${KAI}`, color: '#c9fbff', glow: '#4fe4ff', blur: 10 });
        glowText(ctx, '▮▮▮  HOLO-AD 07  ▮▮▮', w / 2, 700, { font: `600 17px ${MONO}`, color: '#9defff', glow: '#42d6ff', blur: 5 });
      }
    },
    { clamp: true }
  );
}

export function holoTagTexture(text, color = '#a9f5ff', glow = '#35d8ff', sub = '') {
  return canvasTex(
    256,
    136,
    (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      rrPath(ctx, 6, 6, w - 12, h - 12, 18);
      ctx.fillStyle = 'rgba(10,22,48,0.55)';
      ctx.fill();
      ctx.save();
      ctx.shadowColor = glow;
      ctx.shadowBlur = 14;
      ctx.strokeStyle = color;
      ctx.lineWidth = 5;
      rrPath(ctx, 10, 10, w - 20, h - 20, 14);
      ctx.stroke();
      ctx.restore();
      glowText(ctx, text, w / 2, sub ? h * 0.42 : h * 0.52, { font: `bold 62px ${MONO}`, color, glow, blur: 14 });
      if (sub) glowText(ctx, sub, w / 2, h * 0.8, { font: `bold 20px ${CN}`, color: '#ffe3b0', glow: '#ffab4a', blur: 5 });
    },
    { clamp: true }
  );
}

/* ------------------------------------------------------------------ */
/*  Posters, vending machine, runes                                    */
/* ------------------------------------------------------------------ */

export function posterTexture(kind = 0) {
  return canvasTex(256, 360, (ctx, w, h) => {
    const r = makeRng(100 + kind);
    if (kind === 0) {
      ctx.fillStyle = '#14122e';
      ctx.fillRect(0, 0, w, h);
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, 'rgba(255,79,208,0.25)');
      g.addColorStop(0.5, 'rgba(70,220,255,0.1)');
      g.addColorStop(1, 'rgba(255,79,208,0.24)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.save();
      ctx.shadowColor = '#ff4fd0';
      ctx.shadowBlur = 24;
      ctx.fillStyle = '#ff6bd6';
      ctx.beginPath();
      ctx.arc(w / 2, 118, 68, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#14122e';
      ctx.beginPath();
      ctx.arc(w / 2 + 24, 102, 62, 0, Math.PI * 2);
      ctx.fill();
      glowText(ctx, '雨夜茶会', w / 2, 226, { font: `bold 44px ${KAI}`, color: '#fff1fb', glow: '#ff5ed2', blur: 14 });
      glowText(ctx, 'RAINY NIGHT TEA PARTY', w / 2, 268, { font: `bold 15px ${MONO}`, color: '#93f2ff', glow: '#35d8ff', blur: 6 });
      ctx.strokeStyle = 'rgba(130,240,255,0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(38, 288);
      ctx.lineTo(w - 38, 288);
      ctx.stroke();
      glowText(ctx, 'SAT 21:00  ·  听雨巷 7 号', w / 2, 314, { font: `bold 18px ${CN}`, color: '#ffe1a6', glow: '#ffae4a', blur: 5 });
      glowText(ctx, 'LIVE HOLO-DJ  /  FREE TEA', w / 2, 340, { font: `500 12px ${MONO}`, color: '#b9c8ee', glow: '#000', blur: 0 });
    } else if (kind === 1) {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#f6d67a');
      g.addColorStop(0.55, '#f2b65e');
      g.addColorStop(1, '#d77a4d');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#1c4a46';
      ctx.fillRect(18, 18, w - 36, 6);
      ctx.fillRect(18, h - 24, w - 36, 6);
      glowText(ctx, '新品', 52, 54, { font: `bold 24px ${CN}`, color: '#fff5dc', glow: '#ff8a3d', blur: 6 });
      glowText(ctx, '桂花乌龙', w / 2, 104, { font: `bold 50px ${KAI}`, color: '#1d3d3b', glow: '#fff2c9', blur: 2, repeats: 1 });
      // boba cup
      ctx.save();
      ctx.fillStyle = 'rgba(255,250,235,0.85)';
      ctx.beginPath();
      ctx.moveTo(92, 150);
      ctx.lineTo(164, 150);
      ctx.lineTo(154, 278);
      ctx.lineTo(102, 278);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#1d3d3b';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = '#b56c2e';
      ctx.beginPath();
      ctx.moveTo(97, 182);
      ctx.lineTo(159, 182);
      ctx.lineTo(153, 272);
      ctx.lineTo(103, 272);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#3a2318';
      for (let i = 0; i < 9; i++) {
        ctx.beginPath();
        ctx.arc(108 + (i % 3) * 15 + r() * 4, 260 - Math.floor(i / 3) * 13, 6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = '#1d3d3b';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(126, 150);
      ctx.lineTo(130, 118);
      ctx.stroke();
      ctx.restore();
      glowText(ctx, '¥18', w - 52, 206, { font: `bold 42px ${MONO}`, color: '#c22f2f', glow: '#fff0cf', blur: 2, repeats: 1 });
      glowText(ctx, 'OSMANTHUS OOLONG', w / 2, 318, { font: `bold 16px ${MONO}`, color: '#22423f', glow: '#fff0cf', blur: 0, repeats: 1 });
    } else if (kind === 2) {
      ctx.fillStyle = '#080b1c';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(90,230,255,0.3)';
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 24) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 24) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      // neon cat face
      ctx.save();
      ctx.shadowBlur = 18;
      ctx.shadowColor = '#ff4fd0';
      ctx.strokeStyle = '#ff77db';
      ctx.lineWidth = 7;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(64, 136);
      ctx.lineTo(58, 68);
      ctx.lineTo(104, 98);
      ctx.quadraticCurveTo(128, 88, 152, 98);
      ctx.lineTo(198, 68);
      ctx.lineTo(192, 136);
      ctx.quadraticCurveTo(214, 168, 190, 204);
      ctx.quadraticCurveTo(128, 242, 66, 204);
      ctx.quadraticCurveTo(42, 168, 64, 136);
      ctx.stroke();
      ctx.shadowColor = '#4fe8ff';
      ctx.strokeStyle = '#8ff4ff';
      ctx.beginPath();
      ctx.arc(96, 156, 13, 0, Math.PI * 2);
      ctx.moveTo(173, 156);
      ctx.arc(160, 156, 13, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(118, 180);
      ctx.lineTo(138, 180);
      ctx.lineTo(128, 192);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
      glowText(ctx, 'NEON CAT', w / 2, 268, { font: `bold 42px ${MONO}`, color: '#9ff5ff', glow: '#35d8ff', blur: 14 });
      glowText(ctx, '夜猫电台 · 88.7', w / 2, 308, { font: `bold 23px ${CN}`, color: '#ffc8f2', glow: '#ff58d4', blur: 8 });
      glowText(ctx, '深夜营业 / MIDNIGHT ONLY', w / 2, 338, { font: `500 13px ${CN}`, color: '#ffe0a5', glow: '#ff9d3d', blur: 4 });
    } else {
      ctx.fillStyle = '#1a0d12';
      ctx.fillRect(0, 0, w, h);
      ctx.save();
      ctx.strokeStyle = '#ff5b4a';
      ctx.shadowColor = '#ff4030';
      ctx.shadowBlur = 16;
      ctx.lineWidth = 6;
      for (let i = 0; i < 2; i++) {
        rrPath(ctx, 22 + i * 16, 22 + i * 16, w - 44 - i * 32, h - 44 - i * 32, 12);
        ctx.stroke();
      }
      ctx.restore();
      // eye bot
      ctx.save();
      ctx.fillStyle = '#ffcf6a';
      ctx.shadowColor = '#ff9a3d';
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.ellipse(w / 2, 120, 76, 44, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1a0d12';
      ctx.beginPath();
      ctx.arc(w / 2, 120, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff5b4a';
      ctx.beginPath();
      ctx.arc(w / 2 + 8, 114, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      glowText(ctx, '维修终端', w / 2, 224, { font: `bold 46px ${CN}`, color: '#fff0c9', glow: '#ff5638', blur: 12 });
      glowText(ctx, 'CYBER REPAIR 24H', w / 2, 266, { font: `bold 18px ${MONO}`, color: '#8ff3ff', glow: '#35d8ff', blur: 6 });
      glowText(ctx, '无人机 · 义体 · 全息屏', w / 2, 304, { font: `bold 19px ${CN}`, color: '#ffd9b0', glow: '#ff8d42', blur: 4 });
      glowText(ctx, '巷口右转 →', w / 2, 334, { font: `bold 16px ${CN}`, color: '#ff8fdf', glow: '#ff4fd0', blur: 5 });
    }
    // paper grain / wear
    for (let i = 0; i < 28; i++) {
      ctx.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${0.03 + r() * 0.06})`;
      ctx.fillRect(r() * w, r() * h, 2 + r() * 26, 1 + r() * 2);
    }
  });
}

export function vendingTexture() {
  return canvasTex(512, 900, (ctx, w, h) => {
    ctx.fillStyle = '#06111f';
    ctx.fillRect(0, 0, w, h);
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#0b2c4a');
    bg.addColorStop(0.45, '#08182e');
    bg.addColorStop(1, '#170d30');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    // header
    const hg = ctx.createLinearGradient(0, 0, w, 0);
    hg.addColorStop(0, 'rgba(255,80,210,0.28)');
    hg.addColorStop(1, 'rgba(70,220,255,0.28)');
    ctx.fillStyle = hg;
    ctx.fillRect(0, 0, w, 150);
    glowText(ctx, '夜雨冷萃', w / 2, 62, { font: `bold 84px ${KAI}`, color: '#f2feff', glow: '#4fe0ff', blur: 20 });
    glowText(ctx, 'NIGHT DRIP  ·  COLD BREW  ·  24H', w / 2, 122, { font: `bold 22px ${MONO}`, color: '#ffc0f0', glow: '#ff58d4', blur: 8 });
    // window
    rrPath(ctx, 26, 164, w - 52, 520, 16);
    ctx.fillStyle = 'rgba(10,34,58,0.75)';
    ctx.fill();
    ctx.strokeStyle = '#54e4ff';
    ctx.lineWidth = 4;
    ctx.stroke();
    const r = makeRng(91);
    const cols = ['#ff6bd6', '#6ff0ff', '#ffd36e', '#8dffb0', '#ff8e5c', '#b39bff'];
    for (let row = 0; row < 3; row++) {
      const shelfY = 196 + row * 168;
      ctx.fillStyle = 'rgba(160,235,255,0.14)';
      ctx.fillRect(40, shelfY + 124, w - 80, 5);
      for (let c = 0; c < 4; c++) {
        const cx = 86 + c * 114;
        const col = cols[(row * 4 + c) % cols.length];
        const isBottle = (row + c) % 3 === 0;
        ctx.save();
        ctx.shadowColor = col;
        ctx.shadowBlur = 10;
        const g = ctx.createLinearGradient(cx - 30, 0, cx + 30, 0);
        g.addColorStop(0, 'rgba(10,20,40,0.9)');
        g.addColorStop(0.4, col);
        g.addColorStop(0.7, '#ffffff');
        g.addColorStop(1, col);
        ctx.fillStyle = g;
        if (isBottle) {
          rrPath(ctx, cx - 24, shelfY + 42, 48, 84, 10);
          ctx.fill();
          rrPath(ctx, cx - 10, shelfY + 16, 20, 30, 5);
          ctx.fill();
          ctx.fillStyle = '#0e2238';
          ctx.fillRect(cx - 24, shelfY + 74, 48, 26);
          glowText(ctx, ['茶', '雨', '啡', '汽'][(row + c) % 4], cx, shelfY + 88, { font: `bold 22px ${KAI}`, color: '#fff', glow: col, blur: 6, repeats: 1 });
        } else {
          rrPath(ctx, cx - 27, shelfY + 46, 54, 78, 9);
          ctx.fill();
          ctx.fillStyle = 'rgba(8,18,36,0.8)';
          ctx.fillRect(cx - 27, shelfY + 64, 54, 28);
          glowText(ctx, ['冷萃', '乌龙', '龙井', '普洱', '桂花', '茉莉'][(row * 4 + c) % 6], cx, shelfY + 79, { font: `bold 18px ${CN}`, color: '#fff', glow: col, blur: 5, repeats: 1 });
        }
        ctx.restore();
        glowText(ctx, `¥${[12, 15, 18, 22][(row + c) % 4]}`, cx, shelfY + 142, { font: `bold 20px ${MONO}`, color: '#a9f5ff', glow: '#35d8ff', blur: 5 });
      }
    }
    // glass reflection
    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(70, 164);
    ctx.lineTo(170, 164);
    ctx.lineTo(30, 684);
    ctx.lineTo(26, 684);
    ctx.lineTo(26, 470);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // selection panel
    rrPath(ctx, 34, 706, 200, 120, 12);
    ctx.fillStyle = 'rgba(8,22,40,0.9)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(140,240,255,0.6)';
    ctx.lineWidth = 3;
    ctx.stroke();
    glowText(ctx, 'SELECT', 134, 730, { font: `bold 20px ${MONO}`, color: '#8ff4ff', glow: '#35d8ff', blur: 5 });
    for (let i = 0; i < 8; i++) {
      const bx = 54 + (i % 4) * 39;
      const by = 752 + Math.floor(i / 4) * 34;
      ctx.fillStyle = i === 2 ? '#ff5ed2' : 'rgba(120,235,255,0.65)';
      rrPath(ctx, bx, by, 28, 22, 5);
      ctx.fill();
    }
    rrPath(ctx, 256, 706, 222, 120, 12);
    ctx.fillStyle = 'rgba(8,22,40,0.9)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,140,230,0.65)';
    ctx.stroke();
    glowText(ctx, '◈ 碰一碰支付', 367, 738, { font: `bold 27px ${CN}`, color: '#ffe2f7', glow: '#ff5ed2', blur: 8 });
    glowText(ctx, 'TAP  ·  FACE  ·  CODE', 367, 774, { font: `bold 18px ${MONO}`, color: '#9ff2ff', glow: '#35d8ff', blur: 5 });
    glowText(ctx, '▮▮▮▮▮▮▯▯', 367, 804, { font: `bold 20px ${MONO}`, color: '#ffe0a5', glow: '#ff9d3d', blur: 5 });
    // bottom slot
    rrPath(ctx, 58, 846, w - 116, 30, 8);
    ctx.fillStyle = '#03070f';
    ctx.fill();
    ctx.strokeStyle = 'rgba(120,230,255,0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();
  });
}

export function runesTexture(seed = 1, colorA = '#79f3ff', colorB = '#ff7bdc') {
  return canvasTex(
    512,
    96,
    (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const r = makeRng(seed * 97 + 5);
      const tokens = ['01', '10', '雨', '茶', '11', '00', '夜', '灯', '101', '010', '听', '01', '10', '云', '11', '00'];
      let x = 10;
      let i = 0;
      while (x < w - 30) {
        const t = tokens[(i + seed) % tokens.length];
        const col = r() < 0.7 ? colorA : colorB;
        glowText(ctx, t, x, h * 0.5, {
          font: `bold ${t.length > 2 ? 34 : 44}px ${t.length > 1 && /[01]/.test(t) ? MONO : KAI}`,
          color: col,
          glow: col,
          blur: 10,
          align: 'left',
        });
        x += t.length > 2 ? 64 : t.length === 2 ? 52 : 58;
        i++;
      }
      ctx.fillStyle = 'rgba(120,235,255,0.35)';
      ctx.fillRect(0, h - 3, w, 3);
    },
    { clamp: true }
  );
}

/* ------------------------------------------------------------------ */
/*  Interior art                                                       */
/* ------------------------------------------------------------------ */

export function scrollTexture(kind = 0) {
  return canvasTex(300, 600, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#efe2c4');
    g.addColorStop(0.5, '#e3d2ae');
    g.addColorStop(1, '#cbb58c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(96,66,38,0.5)';
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.strokeStyle = 'rgba(96,66,38,0.28)';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, w - 48, h - 48);
    if (kind === 0) {
      // ink mountains
      const layers = [
        ['rgba(32,52,66,0.28)', 360],
        ['rgba(28,48,60,0.5)', 420],
        ['rgba(18,34,46,0.82)', 480],
      ];
      layers.forEach(([col, base], li) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(20, h - 40);
        let y = base;
        for (let x = 20; x <= w - 20; x += 12) {
          y = base - 70 * Math.max(0, Math.sin((x + li * 50) * 0.021 + li * 1.3)) - 30 * Math.sin(x * 0.06 + li);
          ctx.lineTo(x, y);
        }
        ctx.lineTo(w - 20, h - 40);
        ctx.closePath();
        ctx.fill();
      });
      ctx.fillStyle = 'rgba(200,64,44,0.9)';
      ctx.beginPath();
      ctx.arc(214, 122, 30, 0, Math.PI * 2);
      ctx.fill();
      // mist
      ctx.fillStyle = 'rgba(238,226,198,0.5)';
      ctx.beginPath();
      ctx.ellipse(150, 410, 150, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      // calligraphy
      glowText(ctx, '听', 68, 120, { font: `bold 58px ${KAI}`, color: '#1c232c', glow: '#000', blur: 0, repeats: 1 });
      glowText(ctx, '雨', 68, 184, { font: `bold 58px ${KAI}`, color: '#1c232c', glow: '#000', blur: 0, repeats: 1 });
      ctx.fillStyle = '#b7332a';
      ctx.fillRect(50, 232, 40, 40);
      glowText(ctx, '茶', 70, 252, { font: `bold 26px ${KAI}`, color: '#f5e7c9', glow: '#000', blur: 0, repeats: 1 });
    } else {
      // neon-circuit landscape scroll
      ctx.fillStyle = 'rgba(12,26,40,0.82)';
      ctx.fillRect(38, 60, w - 76, 230);
      ctx.save();
      ctx.strokeStyle = '#6df0ff';
      ctx.shadowColor = '#32d6ff';
      ctx.shadowBlur = 10;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(52, 236);
      ctx.lineTo(96, 236);
      ctx.lineTo(130, 164);
      ctx.lineTo(168, 214);
      ctx.lineTo(208, 112);
      ctx.lineTo(248, 196);
      ctx.stroke();
      ctx.fillStyle = '#ff6bd6';
      ctx.beginPath();
      ctx.arc(222, 106, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      for (let i = 0; i < 4; i++) {
        glowText(ctx, ['山', '静', '日', '长'][i], 86 + i * 40, 360, { font: `bold 42px ${KAI}`, color: '#24313a', glow: '#000', blur: 0, repeats: 1 });
      }
      glowText(ctx, 'NEON MOUNTAIN', w / 2, 440, { font: `bold 20px ${MONO}`, color: '#35505f', glow: '#000', blur: 0, repeats: 1 });
      ctx.fillStyle = '#b7332a';
      ctx.fillRect(w - 84, 476, 40, 40);
      glowText(ctx, '雨', w - 64, 497, { font: `bold 26px ${KAI}`, color: '#f5e7c9', glow: '#000', blur: 0, repeats: 1 });
    }
    speckle(ctx, w, h, 220, 200 + kind, ['#6b5334', '#fff6dd'], 0.03, 0.08);
  });
}

export function foldingScreenTexture() {
  return canvasTex(1024, 640, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#f2e6c8');
    g.addColorStop(0.55, '#e6d2a8');
    g.addColorStop(1, '#b99a6b');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // gold moon
    ctx.save();
    ctx.shadowColor = '#ffcf7a';
    ctx.shadowBlur = 30;
    ctx.fillStyle = '#e9b964';
    ctx.beginPath();
    ctx.arc(750, 160, 82, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // ink mountains across the 4 panels
    const layers = [
      { c: 'rgba(44,72,86,0.32)', base: 420, amp: 120, f: 0.007, ph: 0.4 },
      { c: 'rgba(26,52,66,0.55)', base: 480, amp: 150, f: 0.009, ph: 1.8 },
      { c: 'rgba(14,32,44,0.88)', base: 560, amp: 120, f: 0.013, ph: 3.1 },
    ];
    layers.forEach(({ c, base, amp, f, ph }) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 8) {
        const y = base - amp * Math.abs(Math.sin(x * f + ph)) - 28 * Math.sin(x * 0.025 + ph * 2);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
    });
    // neon circuit traces threading through the painting
    ctx.save();
    ctx.shadowBlur = 8;
    ctx.shadowColor = '#3fe4ff';
    ctx.strokeStyle = 'rgba(70,225,255,0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(30, 520);
    ctx.lineTo(190, 520);
    ctx.lineTo(250, 440);
    ctx.lineTo(420, 440);
    ctx.lineTo(470, 500);
    ctx.lineTo(660, 500);
    ctx.stroke();
    ctx.fillStyle = '#ff6bd6';
    for (const [x, y] of [
      [190, 520],
      [420, 440],
      [660, 500],
    ]) {
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    // calligraphy column
    ['听', '雨', '山', '房'].forEach((ch, i) => {
      glowText(ctx, ch, 86, 120 + i * 58, { font: `bold 52px ${KAI}`, color: '#1e2a30', glow: '#000', blur: 0, repeats: 1 });
    });
    ctx.fillStyle = '#b7332a';
    ctx.fillRect(66, 354, 40, 40);
    glowText(ctx, '茶', 86, 375, { font: `bold 26px ${KAI}`, color: '#f5e7c9', glow: '#000', blur: 0, repeats: 1 });
    // birds
    ctx.strokeStyle = 'rgba(24,40,50,0.8)';
    ctx.lineWidth = 3;
    for (const [x, y, s] of [
      [360, 150, 1],
      [420, 190, 0.8],
      [520, 130, 0.65],
    ]) {
      ctx.beginPath();
      ctx.moveTo(x - 14 * s, y);
      ctx.quadraticCurveTo(x - 5 * s, y - 10 * s, x, y);
      ctx.quadraticCurveTo(x + 6 * s, y - 10 * s, x + 15 * s, y);
      ctx.stroke();
    }
    speckle(ctx, w, h, 500, 77, ['#6b5334', '#fff6dd'], 0.02, 0.06);
  });
}

export function menuBoardTexture() {
  return canvasTex(512, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#2a1a14');
    g.addColorStop(1, '#150d0b');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const r = makeRng(303);
    for (let i = 0; i < 26; i++) {
      ctx.strokeStyle = `rgba(240,200,140,${0.04 + r() * 0.06})`;
      ctx.lineWidth = 1 + r() * 2;
      ctx.beginPath();
      const y = r() * h;
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(w * 0.3, y + r() * 8 - 4, w * 0.6, y + r() * 8 - 4, w, y + r() * 6 - 3);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,194,105,0.75)';
    ctx.lineWidth = 4;
    ctx.strokeRect(14, 14, w - 28, h - 28);
    glowText(ctx, '今 日 茶 单', w / 2, 56, { font: `bold 46px ${KAI}`, color: '#ffe0a0', glow: '#ff9f3d', blur: 10 });
    const rows = [
      ['雨前龙井', '¥22'],
      ['桂花乌龙', '¥18'],
      ['茉莉银针', '¥16'],
    ];
    rows.forEach(([a, b], i) => {
      const y = 108 + i * 40;
      glowText(ctx, a, 68, y, { font: `bold 28px ${CN}`, color: '#fff3d9', glow: '#ffb14d', blur: 4, align: 'left' });
      ctx.fillStyle = 'rgba(255,220,160,0.35)';
      for (let x = 210; x < 390; x += 14) ctx.fillRect(x, y + 8, 6, 2);
      glowText(ctx, b, w - 68, y, { font: `bold 28px ${MONO}`, color: '#9ff5ff', glow: '#34d8ff', blur: 7, align: 'right' });
    });
    glowText(ctx, '· 夜雨特调 ¥26 ·', w / 2, 228, { font: `bold 23px ${CN}`, color: '#ffc4ee', glow: '#ff58d4', blur: 6 });
  });
}

/* ------------------------------------------------------------------ */
/*  Cloth / leaves / blinds                                            */
/* ------------------------------------------------------------------ */

export function norenTexture(char = '茶', color = '#1e3260', accent = '#f3ead6') {
  return canvasTex(256, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, color);
    g.addColorStop(1, '#0e1a36');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // cloth folds
    for (let i = 0; i < 7; i++) {
      const x = 18 + i * 36;
      const fg = ctx.createLinearGradient(x, 0, x + 22, 0);
      fg.addColorStop(0, 'rgba(0,0,0,0.2)');
      fg.addColorStop(0.5, 'rgba(255,255,255,0.09)');
      fg.addColorStop(1, 'rgba(0,0,0,0.16)');
      ctx.fillStyle = fg;
      ctx.fillRect(x, 0, 24, h);
    }
    ctx.strokeStyle = accent;
    ctx.globalAlpha = 0.85;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(16, 22);
    ctx.lineTo(w - 16, 22);
    ctx.stroke();
    ctx.globalAlpha = 1;
    if (char) {
      ctx.save();
      ctx.font = `bold 150px ${KAI}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = accent;
      ctx.fillText(char, w / 2, h * 0.44);
      ctx.restore();
    }
    // seigaiha waves at bottom
    ctx.strokeStyle = accent;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 4;
    for (let row = 0; row < 3; row++) {
      for (let cx = -20; cx < w + 40; cx += 64) {
        const x = cx + (row % 2 ? 32 : 0);
        const y = h - 34 - row * 26;
        for (let k = 0; k < 3; k++) {
          ctx.beginPath();
          ctx.arc(x, y, 10 + k * 8, Math.PI, 0);
          ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 1;
    speckle(ctx, w, h, 160, 321, ['#ffffff', '#000000'], 0.02, 0.06);
  });
}

export function bambooBlindTexture() {
  return canvasTex(
    128,
    256,
    (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      for (let y = 0; y < h; y += 10) {
        const g = ctx.createLinearGradient(0, y, 0, y + 7);
        g.addColorStop(0, '#d6b27c');
        g.addColorStop(0.5, '#a67a47');
        g.addColorStop(1, '#6f4c28');
        ctx.fillStyle = g;
        ctx.fillRect(0, y, w, 7);
      }
      ctx.fillStyle = 'rgba(40,24,12,0.55)';
      for (const x of [16, 64, 112]) ctx.fillRect(x, 0, 3, h);
    },
    { repeat: [1, 1] }
  );
}

export function leafTexture(kind = 'banana') {
  const W = kind === 'bamboo' ? 128 : 256;
  const H = kind === 'bamboo' ? 512 : 512;
  return canvasTex(W, H, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2;
    const top = 8;
    const bot = h - 8;
    // leaf silhouette
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    if (kind === 'banana') {
      grad.addColorStop(0, '#7cc47e');
      grad.addColorStop(0.35, '#3f9a6b');
      grad.addColorStop(0.75, '#2a7a5b');
      grad.addColorStop(1, '#1f5d49');
    } else if (kind === 'bamboo') {
      grad.addColorStop(0, '#a6dd8c');
      grad.addColorStop(0.5, '#5cb076');
      grad.addColorStop(1, '#2e7d5c');
    } else {
      grad.addColorStop(0, '#8fd18b');
      grad.addColorStop(1, '#2f7c5c');
    }
    ctx.fillStyle = grad;
    const halfW = kind === 'bamboo' ? 36 : 104;
    ctx.beginPath();
    ctx.moveTo(cx, top);
    ctx.quadraticCurveTo(cx + halfW * 1.35, h * 0.26, cx + halfW, h * 0.52);
    ctx.quadraticCurveTo(cx + halfW * 0.7, h * 0.8, cx, bot);
    ctx.quadraticCurveTo(cx - halfW * 0.7, h * 0.8, cx - halfW, h * 0.52);
    ctx.quadraticCurveTo(cx - halfW * 1.35, h * 0.26, cx, top);
    ctx.closePath();
    ctx.fill();
    // midrib
    ctx.strokeStyle = kind === 'banana' ? 'rgba(210,238,170,0.8)' : 'rgba(222,244,176,0.8)';
    ctx.lineWidth = kind === 'bamboo' ? 4 : 7;
    ctx.beginPath();
    ctx.moveTo(cx, top + 6);
    ctx.lineTo(cx, bot - 10);
    ctx.stroke();
    // side veins
    const r = makeRng(kind === 'banana' ? 501 : 502);
    const n = kind === 'banana' ? 16 : 12;
    for (let i = 0; i < n; i++) {
      const y = h * (0.14 + (i / n) * 0.72);
      for (const s of [-1, 1]) {
        ctx.strokeStyle = `rgba(212,240,178,${0.2 + r() * 0.18})`;
        ctx.lineWidth = kind === 'banana' ? 2.4 : 1.6;
        ctx.beginPath();
        ctx.moveTo(cx, y);
        ctx.quadraticCurveTo(cx + s * halfW * 0.6, y - 22, cx + s * halfW * 0.92, y - 46);
        ctx.stroke();
      }
    }
    if (kind === 'banana') {
      // wind tears and dry edges
      ctx.globalCompositeOperation = 'destination-out';
      for (const [side, pos, len] of [
        [-1, 0.36, 0.16],
        [1, 0.58, 0.2],
        [1, 0.44, 0.1],
        [-1, 0.66, 0.14],
      ]) {
        const y = h * pos;
        ctx.beginPath();
        ctx.moveTo(cx + side * 4, y);
        ctx.lineTo(cx + side * halfW * 1.2, y + h * len);
        ctx.lineTo(cx + side * halfW * 1.2, y + h * len + 12);
        ctx.closePath();
        ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
      const bg = ctx.createLinearGradient(0, h * 0.8, 0, h);
      bg.addColorStop(0, 'rgba(190,150,70,0)');
      bg.addColorStop(1, 'rgba(190,150,70,0.32)');
      ctx.fillStyle = bg;
      ctx.fillRect(0, h * 0.8, w, h * 0.2);
    }
  }, { clamp: true });
}

/* ------------------------------------------------------------------ */
/*  Ground glow / reflection helpers                                   */
/* ------------------------------------------------------------------ */

/** A soft elliptical pool of light for the wet ground. */
export function glowSpotTexture(color = '#ffb45e', core = 0.9) {
  return canvasTex(256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const c = new THREE.Color(color);
    const rgb = `${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)}`;
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, `rgba(${rgb},${core})`);
    g.addColorStop(0.3, `rgba(${rgb},${core * 0.55})`);
    g.addColorStop(0.65, `rgba(${rgb},${core * 0.16})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

/** Stylised wet reflection: several soft vertical streaks of colour. */
export function streakTexture(colors = ['#ffb15a', '#ff7d4a']) {
  return canvasTex(256, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';
    const r = makeRng(colors.length * 31 + 7);
    colors.forEach((col, ci) => {
      const cx = w * (0.26 + (ci / Math.max(1, colors.length - 1)) * 0.48) + (r() - 0.5) * 20;
      for (let k = 0; k < 6; k++) {
        const sw = 8 + r() * 26;
        const x = cx + (r() - 0.5) * 70;
        const y0 = h * (0.08 + r() * 0.12);
        const y1 = h * (0.8 + r() * 0.18);
        const g = ctx.createLinearGradient(0, y0, 0, y1);
        g.addColorStop(0, 'rgba(0,0,0,0)');
        g.addColorStop(0.16, col);
        g.addColorStop(0.5, col);
        g.addColorStop(0.82, col);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.save();
        ctx.globalAlpha = 0.18 + r() * 0.25;
        ctx.fillStyle = g;
        ctx.shadowColor = col;
        ctx.shadowBlur = 18;
        rrPath(ctx, x - sw / 2, y0, sw, y1 - y0, sw / 2);
        ctx.fill();
        ctx.restore();
      }
    });
    // fade edges horizontally
    ctx.globalCompositeOperation = 'destination-in';
    const hg = ctx.createLinearGradient(0, 0, w, 0);
    hg.addColorStop(0, 'rgba(0,0,0,0)');
    hg.addColorStop(0.25, 'rgba(0,0,0,0.9)');
    hg.addColorStop(0.75, 'rgba(0,0,0,0.9)');
    hg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = hg;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';
  });
}

export function umbrellaTexture(main = '#d24a35', accent = '#ffcf87', pattern = '#ffd9a0') {
  return canvasTex(512, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, main);
    g.addColorStop(0.55, '#e8784a');
    g.addColorStop(1, accent);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // ribs fan lines along V
    for (let i = 0; i < 32; i++) {
      const x = (i / 32) * w;
      ctx.strokeStyle = i % 4 === 0 ? 'rgba(70,22,16,0.55)' : 'rgba(90,30,20,0.28)';
      ctx.lineWidth = i % 4 === 0 ? 4 : 2;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    // radial rings
    for (const y of [h * 0.34, h * 0.68]) {
      ctx.strokeStyle = 'rgba(255,224,170,0.34)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    // plum blossoms & wave dots
    const r = makeRng(611);
    for (let i = 0; i < 18; i++) {
      const x = r() * w;
      const y = 60 + r() * (h - 130);
      const rad = 7 + r() * 8;
      ctx.fillStyle = pattern;
      ctx.globalAlpha = 0.55 + r() * 0.35;
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2 + r();
        ctx.beginPath();
        ctx.arc(x + Math.cos(a) * rad, y + Math.sin(a) * rad, rad * 0.62, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#b4302a';
      ctx.beginPath();
      ctx.arc(x, y, rad * 0.36, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // edge band
    const bg = ctx.createLinearGradient(0, h - 54, 0, h);
    bg.addColorStop(0, 'rgba(60,18,20,0)');
    bg.addColorStop(1, 'rgba(60,18,20,0.72)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, h - 54, w, 54);
  });
}

export function cakeTagTexture(text, color = '#ffd38a') {
  // small wooden/paper tag with red border
  return canvasTex(160, 96, (ctx, w, h) => {
    ctx.fillStyle = '#2a1810';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255,205,130,0.8)';
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    glowText(ctx, text, w / 2, h / 2 + 2, { font: `bold 44px ${KAI}`, color: '#ffe4b0', glow: '#ffa24a', blur: 5 });
  });
}
