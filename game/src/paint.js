// paint.js — procedural flat-painted scenes. renderScene draws one panel
// (600x470) in its 'left' (original) or 'right' (changed) variant.

import { SCENE_W, SCENE_H } from './scenes.js';

const OUT = 'rgba(20,16,40,0.22)';

function shape(ctx, fill, path) {
  ctx.beginPath();
  path();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = OUT;
  ctx.lineWidth = 3;
  ctx.stroke();
}
const circle = (ctx, x, y, r, fill) => shape(ctx, fill, () => ctx.arc(x, y, r, 0, Math.PI * 2));
const rect = (ctx, x, y, w, h, fill) => shape(ctx, fill, () => ctx.rect(x, y, w, h));
const tri = (ctx, x1, y1, x2, y2, x3, y3, fill) =>
  shape(ctx, fill, () => { ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); });
const ellipse = (ctx, x, y, rx, ry, fill) =>
  shape(ctx, fill, () => ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2));

function patternOverlay(ctx, pat, x, y, w, h, clipPath) {
  if (!pat || pat === 'plain') return;
  ctx.save();
  ctx.beginPath();
  clipPath();
  ctx.clip();
  if (pat === 'stripes') {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = -2; i < 8; i++) ctx.fillRect(x + i * (w / 4), y - 4, w / 8, h + 8);
  } else if (pat === 'dots') {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 5; c++) {
        ctx.beginPath();
        ctx.arc(x + (c + 0.5) * (w / 5) + (r % 2) * 6, y + (r + 0.5) * (h / 4), Math.max(3, w / 22), 0, Math.PI * 2);
        ctx.fill();
      }
  }
  ctx.restore();
}

function textOn(ctx, t, x, y, size, color = '#ffffff') {
  ctx.fillStyle = color;
  ctx.font = `800 ${size}px "Segoe UI", system-ui, Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(t, x, y);
}

// Each painter draws centred on (0,0) with size s (roughly half-width).
const PAINTERS = {
  sun(ctx, s, c) {
    ctx.strokeStyle = c; ctx.lineWidth = 7; ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * s * 0.78, Math.sin(a) * s * 0.78);
      ctx.lineTo(Math.cos(a) * s * 1.12, Math.sin(a) * s * 1.12);
      ctx.stroke();
    }
    circle(ctx, 0, 0, s * 0.72, c);
    circle(ctx, -s * 0.24, -s * 0.1, s * 0.09, '#7a4a00');
    circle(ctx, s * 0.24, -s * 0.1, s * 0.09, '#7a4a00');
    ctx.strokeStyle = '#7a4a00'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, s * 0.08, s * 0.34, 0.25, Math.PI - 0.25); ctx.stroke();
  },
  moon(ctx, s, c) {
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.8, 0, Math.PI * 2);
    ctx.arc(s * 0.42, -s * 0.3, s * 0.66, 0, Math.PI * 2, true);
    ctx.fillStyle = c;
    ctx.fill('evenodd');
  },
  cloud(ctx, s, c) {
    ellipse(ctx, 0, s * 0.18, s * 1.05, s * 0.5, c);
    circle(ctx, -s * 0.45, -s * 0.05, s * 0.48, c);
    circle(ctx, s * 0.3, -s * 0.22, s * 0.58, c);
  },
  star(ctx, s, c) {
    shape(ctx, c, () => {
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const r = i % 2 ? s * 0.45 : s;
        const x = Math.cos(a) * r, y = Math.sin(a) * r;
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.closePath();
    });
  },
  bird(ctx, s, c) {
    ellipse(ctx, 0, 0, s * 0.85, s * 0.58, c);                    // body
    circle(ctx, s * 0.72, -s * 0.42, s * 0.42, c);                // head
    tri(ctx, s * 1.05, -s * 0.5, s * 1.5, -s * 0.32, s * 1.02, -s * 0.18, '#ffb703'); // beak
    circle(ctx, s * 0.8, -s * 0.5, s * 0.1, '#ffffff');
    ellipse(ctx, -s * 0.1, -s * 0.05, s * 0.5, s * 0.34, 'rgba(255,255,255,0.35)'); // wing
    tri(ctx, -s * 0.8, 0, -s * 1.45, -s * 0.5, -s * 1.3, s * 0.35, c); // tail
  },
  kite(ctx, s, c) {
    tri(ctx, 0, -s, s * 0.72, 0, 0, s, c);
    tri(ctx, 0, -s, -s * 0.72, 0, 0, s, '#ffd60a');
    ctx.strokeStyle = 'rgba(20,16,40,0.55)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, s);
    ctx.quadraticCurveTo(s * 0.7, s * 1.7, s * 0.1, s * 2.4); ctx.stroke();
    tri(ctx, s * 0.42, s * 1.55, s * 0.85, s * 1.4, s * 0.6, s * 1.85, '#4361ee');
  },
  balloon(ctx, s, c, el) {
    const body = () => ctx.ellipse(0, -s * 0.25, s * 0.78, s * 0.95, 0, 0, Math.PI * 2);
    shape(ctx, c, body);
    patternOverlay(ctx, el.pat, -s * 0.78, -s * 1.2, s * 1.56, s * 1.9, body);
    tri(ctx, -s * 0.18, s * 0.68, s * 0.18, s * 0.68, 0, s * 0.95, c);
    ctx.strokeStyle = 'rgba(20,16,40,0.6)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(0, s * 0.95); ctx.quadraticCurveTo(s * 0.4, s * 1.5, 0, s * 2.1); ctx.stroke();
  },
  lighthouse(ctx, s, c) {
    tri(ctx, -s * 0.55, s * 1.5, -s * 0.34, -s * 0.9, s * 0.34, -s * 0.9, '#ffffff');
    tri(ctx, s * 0.55, s * 1.5, s * 0.34, -s * 0.9, -s * 0.34, -s * 0.9, '#ffffff');
    rect(ctx, -s * 0.47, -s * 0.1, s * 0.94, s * 0.42, c);
    rect(ctx, -s * 0.53, s * 0.72, s * 1.06, s * 0.42, c);
    rect(ctx, -s * 0.4, -s * 1.3, s * 0.8, s * 0.45, '#37474f');
    circle(ctx, 0, -s * 1.08, s * 0.24, '#ffe66d');
    tri(ctx, -s * 0.55, -s * 1.28, s * 0.55, -s * 1.28, 0, -s * 1.75, c);
  },
  boat(ctx, s, c) {
    tri(ctx, s * 0.08, -s * 1.15, s * 0.08, s * 0.25, s * 0.95, s * 0.25, '#ffffff'); // sail
    tri(ctx, -s * 0.08, -s * 0.85, -s * 0.08, s * 0.25, -s * 0.7, s * 0.25, '#ffe8d6');
    ctx.strokeStyle = '#6a4c2f'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, -s * 1.25); ctx.lineTo(0, s * 0.4); ctx.stroke();
    shape(ctx, c, () => {
      ctx.moveTo(-s * 1.15, s * 0.35); ctx.lineTo(s * 1.15, s * 0.35);
      ctx.lineTo(s * 0.78, s * 0.95); ctx.lineTo(-s * 0.78, s * 0.95); ctx.closePath();
    });
    rect(ctx, -s * 1.15, s * 0.35, s * 2.3, s * 0.18, 'rgba(255,255,255,0.55)');
  },
  flag(ctx, s, c) {
    ctx.strokeStyle = '#5a4632'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-s * 0.7, -s * 1.3); ctx.lineTo(-s * 0.7, s * 1.3); ctx.stroke();
    shape(ctx, c, () => {
      ctx.moveTo(-s * 0.7, -s * 1.3);
      ctx.quadraticCurveTo(s * 0.2, -s * 1.55, s * 1.05, -s * 0.95);
      ctx.quadraticCurveTo(s * 0.2, -s * 0.6, -s * 0.7, -s * 0.42);
      ctx.closePath();
    });
    circle(ctx, -s * 0.7, -s * 1.38, s * 0.14, '#ffd60a');
  },
  sign(ctx, s, c, el) {
    const w = el.w ?? s * 2.6;
    ctx.strokeStyle = '#5a4632'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(0, s * 0.3); ctx.lineTo(0, s * 1.5); ctx.stroke();
    rect(ctx, -w / 2, -s * 0.62, w, s * 1.05, c);
    rect(ctx, -w / 2 + 5, -s * 0.62 + 5, w - 10, s * 1.05 - 10, 'rgba(255,255,255,0.16)');
    const fs = Math.min(s * 0.62, (w - 14) / Math.max(3, (el.t ?? '').length * 0.62));
    textOn(ctx, el.t ?? '', 0, -s * 0.08, fs);
  },
  crate(ctx, s, c) {
    rect(ctx, -s * 0.85, -s * 0.85, s * 1.7, s * 1.7, c);
    ctx.strokeStyle = 'rgba(20,16,40,0.35)'; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-s * 0.85, -s * 0.85); ctx.lineTo(s * 0.85, s * 0.85);
    ctx.moveTo(s * 0.85, -s * 0.85); ctx.lineTo(-s * 0.85, s * 0.85);
    ctx.stroke();
  },
  barrel(ctx, s, c) {
    shape(ctx, c, () => ctx.ellipse(0, 0, s * 0.78, s, 0, 0, Math.PI * 2));
    ctx.strokeStyle = 'rgba(20,16,40,0.4)'; ctx.lineWidth = 5;
    for (const yy of [-s * 0.45, s * 0.45]) {
      ctx.beginPath(); ctx.ellipse(0, yy, s * 0.74, s * 0.2, 0, 0, Math.PI); ctx.stroke();
    }
  },
  fish(ctx, s, c) {
    ellipse(ctx, 0, 0, s, s * 0.55, c);
    tri(ctx, -s * 0.85, 0, -s * 1.55, -s * 0.62, -s * 1.55, s * 0.62, c);
    circle(ctx, s * 0.55, -s * 0.14, s * 0.13, '#ffffff');
    circle(ctx, s * 0.58, -s * 0.14, s * 0.07, '#14213d');
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(s * 0.25, 0, s * 0.4, -1, 1); ctx.stroke();
  },
  wave(ctx, s, c) {
    ctx.strokeStyle = c; ctx.lineWidth = 8; ctx.lineCap = 'round';
    for (const [yy, off] of [[-s * 0.3, 0], [s * 0.35, s * 0.4]]) {
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const x = -s * 1.2 + (i / 24) * s * 2.4;
        const y = yy + Math.sin((i / 24) * Math.PI * 3 + off) * s * 0.18;
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
  },
  tree(ctx, s, c) {
    rect(ctx, -s * 0.14, s * 0.25, s * 0.28, s * 1.05, '#7a4a2b');
    circle(ctx, 0, -s * 0.45, s * 0.78, c);
    circle(ctx, -s * 0.62, -s * 0.02, s * 0.55, c);
    circle(ctx, s * 0.62, -s * 0.02, s * 0.55, c);
    for (const [x, y] of [[-0.4, -0.6], [0.35, -0.85], [0.55, -0.1], [-0.65, 0.05], [0.05, -0.3]])
      circle(ctx, x * s, y * s, s * 0.11, '#e63946');
  },
  pine(ctx, s, c, el) {
    rect(ctx, -s * 0.13, s * 0.75, s * 0.26, s * 0.6, '#6a4c2f');
    const tiers = [[-1.25, 0.52], [-0.72, 0.74], [-0.15, 0.98]];
    for (const [top, half] of tiers)
      tri(ctx, 0, top * s, -half * s, (top + 0.85) * s, half * s, (top + 0.85) * s, c);
    if (el.pat === 'dots') {
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      for (const [x, y] of [[-0.3, -0.8], [0.28, -0.55], [-0.5, -0.1], [0.45, 0.15], [0, -1.05], [-0.15, 0.35]]) {
        ctx.beginPath(); ctx.arc(x * s, y * s, s * 0.13, 0, Math.PI * 2); ctx.fill();
      }
    }
  },
  house(ctx, s, c) {
    rect(ctx, -s * 0.85, -s * 0.25, s * 1.7, s * 1.45, c);
    tri(ctx, -s * 1.05, -s * 0.22, s * 1.05, -s * 0.22, 0, -s * 1.15, '#8a3b3b');
    rect(ctx, -s * 0.24, s * 0.42, s * 0.48, s * 0.78, '#6a4c2f');
    circle(ctx, s * 0.12, s * 0.82, s * 0.06, '#ffd60a');
    rect(ctx, -s * 0.68, -s * 0.02, s * 0.42, s * 0.42, '#fff3b0');
    rect(ctx, s * 0.28, -s * 0.02, s * 0.42, s * 0.42, '#fff3b0');
    rect(ctx, s * 0.42, -s * 1.05, s * 0.3, s * 0.55, '#9a8a7a');
  },
  building(ctx, s, c, el) {
    const h = el.h ?? s * 3;
    rect(ctx, -s * 0.8, -h / 2, s * 1.6, h, c);
    rect(ctx, -s * 0.88, -h / 2 - 8, s * 1.76, 12, 'rgba(0,0,0,0.35)');
    const cols = 3, rows = Math.max(3, Math.floor(h / 44));
    for (let r = 0; r < rows; r++)
      for (let col = 0; col < cols; col++) {
        const lit = el.pat === 'sparse'
          ? (r * 3 + col) % 4 === 0
          : (r * 3 + col) % 3 !== 2;
        rect(ctx, -s * 0.58 + col * s * 0.44, -h / 2 + 18 + r * 42, s * 0.3, 26,
          lit ? '#ffe66d' : 'rgba(160,190,230,0.35)');
      }
  },
  awning(ctx, s, c, el) {
    const body = () => {
      ctx.moveTo(-s * 1.15, -s * 0.5); ctx.lineTo(s * 1.15, -s * 0.5);
      ctx.lineTo(s * 0.92, s * 0.42);
      for (let i = 0; i < 5; i++)
        ctx.arc(s * 0.92 - (i + 0.5) * (s * 1.84 / 5), s * 0.42, s * 0.184, 0, Math.PI, false);
      ctx.closePath();
    };
    shape(ctx, c, body);
    patternOverlay(ctx, el.pat, -s * 1.15, -s * 0.5, s * 2.3, s * 1.1, body);
  },
  lamp(ctx, s, c) {
    ctx.strokeStyle = '#37474f'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -s * 0.7); ctx.lineTo(0, s * 1.35); ctx.stroke();
    const glow = ctx.createRadialGradient(0, -s * 0.95, 2, 0, -s * 0.95, s * 1.15);
    glow.addColorStop(0, 'rgba(255,230,120,0.75)');
    glow.addColorStop(1, 'rgba(255,230,120,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(0, -s * 0.95, s * 1.15, 0, Math.PI * 2); ctx.fill();
    circle(ctx, 0, -s * 0.95, s * 0.42, '#ffe66d');
    tri(ctx, -s * 0.55, -s * 1.28, s * 0.55, -s * 1.28, 0, -s * 1.68, '#37474f');
  },
  cat(ctx, s, c) {
    ellipse(ctx, 0, s * 0.35, s * 0.85, s * 0.6, c);                 // body
    circle(ctx, s * 0.62, -s * 0.28, s * 0.5, c);                    // head
    tri(ctx, s * 0.28, -s * 0.62, s * 0.42, -s * 1.05, s * 0.62, -s * 0.66, c);
    tri(ctx, s * 0.68, -s * 0.7, s * 0.95, -s * 1.02, s * 1.0, -s * 0.55, c);
    circle(ctx, s * 0.5, -s * 0.32, s * 0.09, '#14213d');
    circle(ctx, s * 0.82, -s * 0.32, s * 0.09, '#14213d');
    ctx.strokeStyle = c; ctx.lineWidth = s * 0.24; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-s * 0.8, s * 0.3);
    ctx.quadraticCurveTo(-s * 1.35, -s * 0.1, -s * 1.15, -s * 0.75); ctx.stroke();
    rect(ctx, -s * 0.55, s * 0.78, s * 0.3, s * 0.34, c);
    rect(ctx, s * 0.3, s * 0.78, s * 0.3, s * 0.34, c);
  },
  dog(ctx, s, c) {
    ellipse(ctx, 0, s * 0.25, s * 0.95, s * 0.58, c);
    circle(ctx, s * 0.85, -s * 0.3, s * 0.48, c);
    ellipse(ctx, s * 0.62, -s * 0.42, s * 0.2, s * 0.42, '#7a4a2b'); // ear
    circle(ctx, s * 0.98, -s * 0.38, s * 0.09, '#14213d');
    circle(ctx, s * 1.3, -s * 0.18, s * 0.13, '#14213d');            // nose
    ctx.strokeStyle = c; ctx.lineWidth = s * 0.22; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-s * 0.9, s * 0.05);
    ctx.quadraticCurveTo(-s * 1.4, -s * 0.4, -s * 1.25, -s * 0.8); ctx.stroke();
    rect(ctx, -s * 0.65, s * 0.65, s * 0.28, s * 0.5, c);
    rect(ctx, s * 0.45, s * 0.65, s * 0.28, s * 0.5, c);
    rect(ctx, s * 0.42, -s * 0.12, s * 0.34, s * 0.2, '#e63946');    // collar
  },
  flower(ctx, s, c) {
    ctx.strokeStyle = '#2a7d4f'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, s * 0.1); ctx.lineTo(0, s * 1.25); ctx.stroke();
    ellipse(ctx, s * 0.34, s * 0.75, s * 0.36, s * 0.16, '#2a9d4f');
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      circle(ctx, Math.cos(a) * s * 0.52, -s * 0.35 + Math.sin(a) * s * 0.52, s * 0.42, c);
    }
    circle(ctx, 0, -s * 0.35, s * 0.38, '#ffd60a');
  },
  bush(ctx, s, c) {
    circle(ctx, -s * 0.55, s * 0.15, s * 0.62, c);
    circle(ctx, s * 0.55, s * 0.15, s * 0.62, c);
    circle(ctx, 0, -s * 0.3, s * 0.75, c);
    for (const [x, y] of [[-0.5, -0.2], [0.3, -0.55], [0.65, 0.1], [-0.1, 0.15]])
      circle(ctx, x * s, y * s, s * 0.1, '#ef6aa5');
  },
  bench(ctx, s, c) {
    rect(ctx, -s, -s * 0.55, s * 2, s * 0.24, c);
    rect(ctx, -s, -s * 0.12, s * 2, s * 0.24, c);
    rect(ctx, -s * 1.05, s * 0.32, s * 2.1, s * 0.26, c);
    rect(ctx, -s * 0.85, s * 0.58, s * 0.18, s * 0.62, '#37474f');
    rect(ctx, s * 0.67, s * 0.58, s * 0.18, s * 0.62, '#37474f');
  },
  umbrella(ctx, s, c, el) {
    const canopy = () => {
      ctx.moveTo(-s * 1.25, s * 0.1);
      ctx.arc(0, s * 0.1, s * 1.25, Math.PI, 0);
      for (let i = 0; i < 4; i++)
        ctx.arc(s * 1.25 - (i + 0.5) * (s * 2.5 / 4), s * 0.1, s * 0.3125, 0, Math.PI, false);
      ctx.closePath();
    };
    shape(ctx, c, canopy);
    patternOverlay(ctx, el.pat, -s * 1.25, -s * 1.15, s * 2.5, s * 1.3, canopy);
    ctx.strokeStyle = '#5a4632'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -s * 1.2); ctx.lineTo(0, s * 1.35); ctx.stroke();
  },
  tent(ctx, s, c, el) {
    const body = () => { ctx.moveTo(0, -s * 0.95); ctx.lineTo(-s * 1.25, s * 0.85); ctx.lineTo(s * 1.25, s * 0.85); ctx.closePath(); };
    shape(ctx, c, body);
    patternOverlay(ctx, el.pat, -s * 1.25, -s * 0.95, s * 2.5, s * 1.8, body);
    tri(ctx, 0, -s * 0.25, -s * 0.45, s * 0.85, s * 0.45, s * 0.85, '#3a2a1a');
    tri(ctx, 0, -s * 0.95, 0, -s * 1.45, s * 0.55, -s * 1.2, '#e63946');
  },
  fire(ctx, s, c) {
    rect(ctx, -s * 0.85, s * 0.55, s * 1.7, s * 0.3, '#7a4a2b');
    rect(ctx, -s * 0.7, s * 0.82, s * 1.4, s * 0.28, '#5a3a20');
    shape(ctx, c, () => {
      ctx.moveTo(0, -s * 1.25);
      ctx.quadraticCurveTo(s * 0.85, -s * 0.2, s * 0.55, s * 0.55);
      ctx.quadraticCurveTo(0, s * 0.85, -s * 0.55, s * 0.55);
      ctx.quadraticCurveTo(-s * 0.85, -s * 0.2, 0, -s * 1.25);
    });
    shape(ctx, '#ffd60a', () => {
      ctx.moveTo(0, -s * 0.55);
      ctx.quadraticCurveTo(s * 0.45, s * 0.1, s * 0.3, s * 0.55);
      ctx.quadraticCurveTo(0, s * 0.75, -s * 0.3, s * 0.55);
      ctx.quadraticCurveTo(-s * 0.45, s * 0.1, 0, -s * 0.55);
    });
  },
  mushroom(ctx, s, c, el) {
    rect(ctx, -s * 0.34, -s * 0.05, s * 0.68, s * 0.95, '#fff3e0');
    const cap = () => { ctx.moveTo(-s, s * 0.05); ctx.arc(0, s * 0.05, s, Math.PI, 0); ctx.closePath(); };
    shape(ctx, c, cap);
    patternOverlay(ctx, el.pat, -s, -s * 0.95, s * 2, s, cap);
  },
  butterfly(ctx, s, c) {
    ellipse(ctx, -s * 0.62, -s * 0.42, s * 0.62, s * 0.45, c);
    ellipse(ctx, s * 0.62, -s * 0.42, s * 0.62, s * 0.45, c);
    ellipse(ctx, -s * 0.52, s * 0.42, s * 0.5, s * 0.38, c);
    ellipse(ctx, s * 0.52, s * 0.42, s * 0.5, s * 0.38, c);
    circle(ctx, -s * 0.66, -s * 0.45, s * 0.16, '#ffffff');
    circle(ctx, s * 0.66, -s * 0.45, s * 0.16, '#ffffff');
    ellipse(ctx, 0, 0, s * 0.18, s * 0.85, '#2b2b3d');
    circle(ctx, 0, -s * 0.95, s * 0.24, '#2b2b3d');
  },
  bee(ctx, s, c) {
    ellipse(ctx, 0, 0, s * 0.9, s * 0.66, c);
    ctx.save();
    ctx.beginPath(); ctx.ellipse(0, 0, s * 0.9, s * 0.66, 0, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = '#2b2b3d';
    ctx.fillRect(-s * 0.45, -s, s * 0.32, s * 2);
    ctx.fillRect(s * 0.18, -s, s * 0.32, s * 2);
    ctx.restore();
    ellipse(ctx, -s * 0.15, -s * 0.78, s * 0.5, s * 0.3, 'rgba(200,235,255,0.9)');
    circle(ctx, s * 0.62, -s * 0.15, s * 0.11, '#14213d');
  },
  fence(ctx, s, c) {
    for (let i = 0; i < 5; i++) {
      const x = -s + i * (s / 2);
      shape(ctx, c, () => {
        ctx.moveTo(x - s * 0.16, s * 0.8); ctx.lineTo(x - s * 0.16, -s * 0.45);
        ctx.lineTo(x, -s * 0.75); ctx.lineTo(x + s * 0.16, -s * 0.45);
        ctx.lineTo(x + s * 0.16, s * 0.8); ctx.closePath();
      });
    }
    rect(ctx, -s * 1.15, -s * 0.28, s * 2.3, s * 0.2, c);
    rect(ctx, -s * 1.15, s * 0.32, s * 2.3, s * 0.2, c);
  },
  window(ctx, s, c, el) {
    rect(ctx, -s * 0.8, -s, s * 1.6, s * 2, '#ffffff');
    rect(ctx, -s * 0.66, -s * 0.86, s * 1.32, s * 1.72, c);
    if (el.pat === 'curtain') {
      shape(ctx, '#e63946', () => { ctx.moveTo(-s * 0.66, -s * 0.86); ctx.lineTo(-s * 0.18, -s * 0.86); ctx.quadraticCurveTo(-s * 0.5, 0, -s * 0.66, s * 0.86); ctx.closePath(); });
      shape(ctx, '#e63946', () => { ctx.moveTo(s * 0.66, -s * 0.86); ctx.lineTo(s * 0.18, -s * 0.86); ctx.quadraticCurveTo(s * 0.5, 0, s * 0.66, s * 0.86); ctx.closePath(); });
    } else if (el.pat === 'dots') {
      patternOverlay(ctx, 'dots', -s * 0.66, -s * 0.86, s * 1.32, s * 1.72,
        () => ctx.rect(-s * 0.66, -s * 0.86, s * 1.32, s * 1.72));
    }
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.86); ctx.lineTo(0, s * 0.86);
    ctx.moveTo(-s * 0.66, 0); ctx.lineTo(s * 0.66, 0);
    ctx.stroke();
  },
  clock(ctx, s, c, el) {
    circle(ctx, 0, 0, s, '#6a4c2f');
    circle(ctx, 0, 0, s * 0.84, c);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      circle(ctx, Math.cos(a) * s * 0.68, Math.sin(a) * s * 0.68, s * 0.05, '#37474f');
    }
    const hour = parseInt(el.t ?? '12', 10) % 12;
    const ha = (hour / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = '#14213d'; ctx.lineCap = 'round';
    ctx.lineWidth = s * 0.13;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ha) * s * 0.48, Math.sin(ha) * s * 0.48); ctx.stroke();
    ctx.lineWidth = s * 0.09;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -s * 0.68); ctx.stroke();
    textOn(ctx, el.t ?? '', 0, s * 0.42, s * 0.5, '#c62f3b');
  },
  shelf(ctx, s, c, el) {
    rect(ctx, -s * 0.95, -s * 1.35, s * 1.9, s * 2.7, c);
    const palettes = {
      books: ['#e63946', '#4361ee', '#ffd60a', '#2a9d4f', '#9b5de5', '#f4842c'],
      books2: ['#2a9d4f', '#f4842c', '#9b5de5', '#e63946', '#4361ee', '#ffd60a'],
    };
    const cols = palettes[el.pat] ?? palettes.books;
    for (let row = 0; row < 3; row++) {
      const y = -s * 1.18 + row * s * 0.88;
      for (let i = 0; i < 6; i++)
        rect(ctx, -s * 0.82 + i * s * 0.28, y, s * 0.22, s * 0.66, cols[(i + row * 2) % 6]);
      rect(ctx, -s * 0.95, y + s * 0.7, s * 1.9, s * 0.12, 'rgba(0,0,0,0.3)');
    }
  },
  table(ctx, s, c) {
    rect(ctx, -s * 1.25, -s * 0.42, s * 2.5, s * 0.3, c);
    rect(ctx, -s * 1.05, -s * 0.12, s * 0.24, s * 1.15, '#7a4a2b');
    rect(ctx, s * 0.81, -s * 0.12, s * 0.24, s * 1.15, '#7a4a2b');
    ellipse(ctx, 0, -s * 0.55, s * 0.55, s * 0.16, '#ffffff');
  },
  chair(ctx, s, c) {
    rect(ctx, -s * 0.62, -s * 1.15, s * 0.24, s * 1.5, c);
    rect(ctx, -s * 0.62, -s * 1.15, s * 1.1, s * 0.26, c);
    rect(ctx, -s * 0.62, -s * 0.55, s * 1.1, s * 0.24, c);
    rect(ctx, -s * 0.72, s * 0.05, s * 1.45, s * 0.28, c);
    rect(ctx, -s * 0.6, s * 0.33, s * 0.2, s * 0.95, '#5a3a20');
    rect(ctx, s * 0.42, s * 0.33, s * 0.2, s * 0.95, '#5a3a20');
  },
  cup(ctx, s, c) {
    shape(ctx, c, () => {
      ctx.moveTo(-s * 0.75, -s * 0.55); ctx.lineTo(s * 0.75, -s * 0.55);
      ctx.lineTo(s * 0.55, s * 0.75); ctx.lineTo(-s * 0.55, s * 0.75); ctx.closePath();
    });
    ctx.strokeStyle = c; ctx.lineWidth = s * 0.24;
    ctx.beginPath(); ctx.arc(s * 0.85, -s * 0.05, s * 0.42, -1.2, 1.2); ctx.stroke();
    ellipse(ctx, 0, -s * 0.55, s * 0.75, s * 0.18, '#6a4c2f');
    ctx.strokeStyle = 'rgba(120,120,140,0.8)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-s * 0.25, -s * 0.95);
    ctx.quadraticCurveTo(-s * 0.5, -s * 1.3, -s * 0.2, -s * 1.6); ctx.stroke();
  },
  book(ctx, s, c) {
    rect(ctx, -s * 0.62, -s * 0.85, s * 1.24, s * 1.7, c);
    rect(ctx, -s * 0.44, -s * 0.68, s * 0.9, s * 1.36, '#fff8e8');
    rect(ctx, -s * 0.62, -s * 0.85, s * 0.24, s * 1.7, 'rgba(0,0,0,0.28)');
    textOn(ctx, '★', s * 0.05, 0, s * 0.8, c);
  },
  car(ctx, s, c) {
    shape(ctx, c, () => {
      ctx.moveTo(-s * 1.3, s * 0.45); ctx.lineTo(-s * 1.25, -s * 0.05);
      ctx.quadraticCurveTo(-s * 0.7, -s * 0.15, -s * 0.45, -s * 0.62);
      ctx.lineTo(s * 0.5, -s * 0.62);
      ctx.quadraticCurveTo(s * 0.95, -s * 0.15, s * 1.3, s * 0.02);
      ctx.lineTo(s * 1.3, s * 0.45); ctx.closePath();
    });
    rect(ctx, -s * 0.38, -s * 0.55, s * 0.42, s * 0.42, '#cfe8ff');
    rect(ctx, s * 0.14, -s * 0.55, s * 0.42, s * 0.42, '#cfe8ff');
    circle(ctx, -s * 0.78, s * 0.5, s * 0.34, '#23233d');
    circle(ctx, s * 0.78, s * 0.5, s * 0.34, '#23233d');
    circle(ctx, -s * 0.78, s * 0.5, s * 0.15, '#c9ced6');
    circle(ctx, s * 0.78, s * 0.5, s * 0.15, '#c9ced6');
    circle(ctx, s * 1.22, s * 0.12, s * 0.13, '#ffe66d');
  },
  train(ctx, s, c) {
    rect(ctx, -s * 1.7, -s * 0.75, s * 3.4, s * 1.15, c);
    rect(ctx, -s * 1.7, s * 0.08, s * 3.4, s * 0.32, 'rgba(255,255,255,0.75)');
    for (let i = 0; i < 5; i++)
      rect(ctx, -s * 1.5 + i * s * 0.62, -s * 0.58, s * 0.44, s * 0.44, '#fff3b0');
    rect(ctx, s * 1.28, -s * 0.58, s * 0.34, s * 0.7, '#cfe8ff');
    circle(ctx, -s * 1.25, s * 0.62, s * 0.3, '#23233d');
    circle(ctx, -s * 0.35, s * 0.62, s * 0.3, '#23233d');
    circle(ctx, s * 0.85, s * 0.62, s * 0.3, '#23233d');
    circle(ctx, s * 1.55, s * 0.62, s * 0.3, '#23233d');
    rect(ctx, -s * 1.85, s * 0.88, s * 3.7, s * 0.14, '#5a4632');
  },
  bike(ctx, s, c) {
    ctx.strokeStyle = '#23233d'; ctx.lineWidth = 6;
    circle(ctx, -s * 0.85, s * 0.55, s * 0.52, 'rgba(0,0,0,0)');
    circle(ctx, s * 0.85, s * 0.55, s * 0.52, 'rgba(0,0,0,0)');
    ctx.strokeStyle = c; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-s * 0.85, s * 0.55); ctx.lineTo(-s * 0.1, -s * 0.35);
    ctx.lineTo(s * 0.7, -s * 0.3); ctx.lineTo(s * 0.85, s * 0.55);
    ctx.moveTo(-s * 0.1, -s * 0.35); ctx.lineTo(s * 0.15, s * 0.55);
    ctx.lineTo(s * 0.85, s * 0.55);
    ctx.stroke();
    rect(ctx, -s * 0.42, -s * 0.55, s * 0.55, s * 0.16, '#6a4c2f');
    ctx.strokeStyle = '#23233d'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(s * 0.7, -s * 0.3); ctx.lineTo(s * 0.85, -s * 0.62); ctx.stroke();
  },
  windmill(ctx, s, c) {
    tri(ctx, -s * 0.62, s * 1.5, s * 0.62, s * 1.5, s * 0.3, -s * 0.55, '#e8dcc8');
    tri(ctx, -s * 0.62, s * 1.5, -s * 0.3, -s * 0.55, s * 0.3, -s * 0.55, '#d9c9a8');
    rect(ctx, -s * 0.22, s * 0.75, s * 0.44, s * 0.75, '#6a4c2f');
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.5;
      ctx.save();
      ctx.translate(0, -s * 0.72);
      ctx.rotate(a);
      shape(ctx, c, () => {
        ctx.moveTo(0, 0); ctx.lineTo(s * 0.3, -s * 0.25);
        ctx.lineTo(s * 1.15, -s * 0.42); ctx.lineTo(s * 1.15, s * 0.05);
        ctx.closePath();
      });
      ctx.restore();
    }
    circle(ctx, 0, -s * 0.72, s * 0.16, '#6a4c2f');
  },
  snowman(ctx, s, c) {
    circle(ctx, 0, s * 0.62, s * 0.78, c);
    circle(ctx, 0, -s * 0.38, s * 0.55, c);
    circle(ctx, -s * 0.18, -s * 0.5, s * 0.08, '#14213d');
    circle(ctx, s * 0.18, -s * 0.5, s * 0.08, '#14213d');
    tri(ctx, 0, -s * 0.38, s * 0.62, -s * 0.28, 0, -s * 0.2, '#f4842c');
    rect(ctx, -s * 0.42, -s * 1.05, s * 0.84, s * 0.16, '#23233d');
    rect(ctx, -s * 0.28, -s * 1.5, s * 0.56, s * 0.48, '#23233d');
    rect(ctx, -s * 0.5, -s * 0.02, s, s * 0.24, '#e63946');
    circle(ctx, 0, s * 0.45, s * 0.09, '#14213d');
    circle(ctx, 0, s * 0.78, s * 0.09, '#14213d');
  },
  globe(ctx, s, c) {
    circle(ctx, 0, -s * 0.25, s * 0.85, c);
    ellipse(ctx, -s * 0.35, -s * 0.55, s * 0.34, s * 0.24, '#2a9d4f');
    ellipse(ctx, s * 0.4, -s * 0.1, s * 0.3, s * 0.38, '#57a773');
    ellipse(ctx, -s * 0.15, s * 0.25, s * 0.26, s * 0.18, '#2a9d4f');
    ctx.strokeStyle = '#6a4c2f'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, -s * 0.25, s * 0.98, 0.5, Math.PI - 0.5); ctx.stroke();
    tri(ctx, -s * 0.55, s * 1.05, s * 0.55, s * 1.05, 0, s * 0.55, '#8a5a33');
  },
  crab(ctx, s, c) {
    ellipse(ctx, 0, 0, s * 0.85, s * 0.58, c);
    circle(ctx, -s * 1.05, -s * 0.55, s * 0.42, c);
    circle(ctx, s * 1.05, -s * 0.55, s * 0.42, c);
    circle(ctx, -s * 0.28, -s * 0.62, s * 0.14, '#ffffff');
    circle(ctx, s * 0.28, -s * 0.62, s * 0.14, '#ffffff');
    circle(ctx, -s * 0.28, -s * 0.62, s * 0.07, '#14213d');
    circle(ctx, s * 0.28, -s * 0.62, s * 0.07, '#14213d');
    ctx.strokeStyle = c; ctx.lineWidth = s * 0.18; ctx.lineCap = 'round';
    for (const dir of [-1, 1])
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(dir * s * 0.7, s * (0.05 + i * 0.22));
        ctx.lineTo(dir * s * 1.3, s * (0.35 + i * 0.3));
        ctx.stroke();
      }
  },
};

// v2: deterministic painted texture so scenes read "richly painted" at
// thumbnail size. Identical in both variants — never a false difference.
function seededRand(seedStr) {
  let h = 2166136261;
  for (const ch of seedStr) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822519); h ^= h >>> 13; return ((h >>> 0) % 10000) / 10000; };
}

function texture(ctx, scene) {
  const rnd = seededRand(scene.id);
  const gy = scene.ground.y;
  const dark = scene.backdrop === 'city' || scene.backdrop === 'snow';
  // sky grain / stars / sparkle
  for (let i = 0; i < 90; i++) {
    const x = rnd() * SCENE_W, y = rnd() * gy * 0.92;
    ctx.globalAlpha = dark ? 0.35 + rnd() * 0.6 : 0.05 + rnd() * 0.1;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(x, y, dark ? 1 + rnd() * 1.8 : 2 + rnd() * 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (scene.backdrop === 'sea') {
    // sun/moon glitter path + foam + pier posts in the foreground water
    ctx.strokeStyle = 'rgba(255,240,190,0.55)'; ctx.lineCap = 'round';
    for (let i = 0; i < 34; i++) {
      const y = gy + 12 + rnd() * (SCENE_H - gy - 24);
      const x = 60 + rnd() * 480, w = 14 + rnd() * 46;
      ctx.lineWidth = 2 + rnd() * 3;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    for (let i = 0; i < 46; i++) {
      ctx.beginPath();
      ctx.ellipse(rnd() * SCENE_W, gy + 8 + rnd() * (SCENE_H - gy - 16), 3 + rnd() * 7, 1.6 + rnd() * 2.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(70,45,25,0.75)';
    for (const px of [36, 150, 452, 556]) ctx.fillRect(px, SCENE_H - 58, 13, 58);
    ctx.fillStyle = 'rgba(70,45,25,0.5)';
    ctx.fillRect(0, SCENE_H - 62, SCENE_W, 9);
    // distant sail silhouettes on the horizon
    ctx.fillStyle = 'rgba(40,40,80,0.35)';
    for (const [sx, ss] of [[238, 26], [392, 18]]) {
      ctx.beginPath();
      ctx.moveTo(sx, gy - ss); ctx.lineTo(sx, gy - 2); ctx.lineTo(sx + ss * 0.8, gy - 2);
      ctx.closePath(); ctx.fill();
      ctx.fillRect(sx - ss * 0.7, gy - 4, ss * 1.7, 5);
    }
  } else if (scene.backdrop === 'hills') {
    // pine silhouette ridge + grass tufts + flower dots
    ctx.fillStyle = 'rgba(24,70,44,0.5)';
    for (let x = 6; x < SCENE_W; x += 34) {
      const hgt = 34 + rnd() * 30;
      ctx.beginPath();
      ctx.moveTo(x, gy - hgt); ctx.lineTo(x - 15, gy + 4); ctx.lineTo(x + 15, gy + 4);
      ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(20,90,50,0.65)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let i = 0; i < 60; i++) {
      const x = rnd() * SCENE_W, y = gy + 14 + rnd() * (SCENE_H - gy - 20);
      ctx.beginPath();
      ctx.moveTo(x, y); ctx.lineTo(x - 4, y - 11);
      ctx.moveTo(x + 5, y); ctx.lineTo(x + 6, y - 13);
      ctx.moveTo(x + 10, y); ctx.lineTo(x + 15, y - 10);
      ctx.stroke();
    }
    const cols = ['#ef6aa5', '#ffd60a', '#ffffff', '#ff8fa3'];
    for (let i = 0; i < 42; i++) {
      ctx.fillStyle = cols[i % 4];
      ctx.beginPath();
      ctx.arc(rnd() * SCENE_W, gy + 16 + rnd() * (SCENE_H - gy - 24), 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (scene.backdrop === 'town' || scene.backdrop === 'city') {
    // pavement grid + road dashes / crosswalk
    ctx.strokeStyle = dark ? 'rgba(255,255,255,0.14)' : 'rgba(90,70,50,0.25)';
    ctx.lineWidth = 3;
    for (let x = 0; x <= SCENE_W; x += 60) {
      ctx.beginPath(); ctx.moveTo(x, gy + 6); ctx.lineTo(x - 30, SCENE_H); ctx.stroke();
    }
    for (let i = 1; i <= 3; i++) {
      const y = gy + i * ((SCENE_H - gy) / 3.4);
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(SCENE_W, y); ctx.stroke();
    }
    ctx.fillStyle = dark ? 'rgba(255,230,120,0.75)' : 'rgba(255,255,255,0.65)';
    for (let x = 18; x < SCENE_W; x += 86) ctx.fillRect(x, SCENE_H - 26, 46, 9);
    if (dark) {
      const neon = ['#ff5d8f', '#00e5ff', '#ffd60a', '#9b5de5'];
      for (let i = 0; i < 16; i++) {
        ctx.globalAlpha = 0.5 + rnd() * 0.5;
        ctx.fillStyle = neon[i % 4];
        ctx.beginPath();
        ctx.arc(rnd() * SCENE_W, 30 + rnd() * (gy - 90), 2.5 + rnd() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  } else if (scene.backdrop === 'wall') {
    // wallpaper motif + wainscot panels + patterned rug
    ctx.fillStyle = 'rgba(150,105,60,0.16)';
    for (let y = 26; y < gy - 70; y += 44)
      for (let x = 22 + ((y / 44) % 2) * 22; x < SCENE_W; x += 44) {
        ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(150,105,60,0.3)'; ctx.fill();
        ctx.fillStyle = 'rgba(150,105,60,0.16)';
      }
    ctx.strokeStyle = 'rgba(110,72,40,0.45)'; ctx.lineWidth = 4;
    for (let x = 18; x < SCENE_W - 60; x += 118) ctx.strokeRect(x, gy - 48, 96, 40);
    ctx.fillStyle = 'rgba(160,60,70,0.5)';
    ctx.beginPath(); ctx.ellipse(300, SCENE_H - 34, 252, 30, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,220,170,0.7)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(300, SCENE_H - 34, 218, 22, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(300, SCENE_H - 34, 150, 14, 0, 0, Math.PI * 2); ctx.stroke();
  } else if (scene.backdrop === 'snow') {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 12; i++) {
      ctx.beginPath();
      ctx.ellipse(rnd() * SCENE_W, gy + 18 + rnd() * (SCENE_H - gy - 30), 34 + rnd() * 46, 9 + rnd() * 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(140,170,210,0.55)';
    for (let i = 0; i < 18; i++) {
      ctx.beginPath();
      ctx.ellipse(40 + i * 30 + rnd() * 8, SCENE_H - 30 - (i % 2) * 16, 9, 4.5, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // soft vignette for painted depth
  const v = ctx.createRadialGradient(300, 225, 190, 300, 235, 460);
  v.addColorStop(0, 'rgba(10,10,30,0)');
  v.addColorStop(1, 'rgba(10,10,30,0.2)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);
}

function backdrop(ctx, scene) {
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  g.addColorStop(0, scene.sky[0]);
  g.addColorStop(1, scene.sky[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);
  const gy = scene.ground.y;
  if (scene.backdrop === 'hills' || scene.backdrop === 'snow') {
    const hill = scene.backdrop === 'snow' ? 'rgba(210,228,248,0.9)' : 'rgba(46,110,70,0.45)';
    ellipse(ctx, 110, gy + 26, 240, 95, hill);
    ellipse(ctx, 470, gy + 34, 270, 110, hill);
  } else if (scene.backdrop === 'town' || scene.backdrop === 'city') {
    const dark = scene.backdrop === 'city';
    const cols = dark ? ['#1b2347', '#232c57', '#1b2347', '#2a3468'] : ['rgba(160,140,170,0.5)', 'rgba(140,160,190,0.5)', 'rgba(180,150,140,0.5)', 'rgba(150,170,160,0.5)'];
    const hs = [150, 210, 175, 235, 160, 200];
    hs.forEach((h, i) => {
      rect(ctx, i * 102 - 8, gy - h + 46, 96, h, cols[i % cols.length]);
      if (dark) {
        ctx.fillStyle = 'rgba(255,230,120,0.8)';
        for (let r = 0; r < 5; r++)
          for (let cix = 0; cix < 3; cix++)
            if ((i * 7 + r * 3 + cix) % 3) ctx.fillRect(i * 102 + 10 + cix * 28, gy - h + 66 + r * 34, 13, 17);
      }
    });
  } else if (scene.backdrop === 'wall') {
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    for (let x = 0; x < SCENE_W; x += 75) ctx.fillRect(x, 0, 3, gy);
    ctx.fillStyle = 'rgba(122,74,43,0.55)';
    ctx.fillRect(0, gy - 54, SCENE_W, 8);
  } else if (scene.backdrop === 'sea') {
    ellipse(ctx, 60, gy - 6, 190, 60, 'rgba(90,90,140,0.35)');
    ellipse(ctx, 560, gy - 2, 170, 52, 'rgba(90,90,140,0.3)');
  }
  // ground
  ctx.fillStyle = scene.ground.c;
  ctx.fillRect(0, gy, SCENE_W, SCENE_H - gy);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(0, gy, SCENE_W, 5);
  if (scene.backdrop === 'sea') {
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      const y = gy + 26 + i * 17, x = (i * 137) % 520;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 62, y); ctx.stroke();
    }
  } else if (scene.backdrop === 'wall') {
    ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 3;
    for (let x = 40; x < SCENE_W; x += 92) {
      ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x - 26, SCENE_H); ctx.stroke();
    }
  } else {
    ctx.fillStyle = 'rgba(0,0,0,0.07)';
    for (let i = 0; i < 26; i++) {
      const x = (i * 173) % SCENE_W, y = gy + 16 + ((i * 61) % Math.max(20, SCENE_H - gy - 24));
      ctx.beginPath(); ctx.ellipse(x, y, 26, 6, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (scene.backdrop === 'snow') {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 60; i++) {
      const x = (i * 97) % SCENE_W, y = (i * 53) % (gy + 40);
      ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2); ctx.fill();
    }
  }
  texture(ctx, scene);
}

const NO_SHADOW = new Set(['sun', 'moon', 'cloud', 'bird', 'balloon', 'kite',
  'star', 'butterfly', 'bee', 'fish', 'wave', 'window', 'clock', 'shelf']);

function drawElement(ctx, el) {
  const painter = PAINTERS[el.k];
  if (!painter) return;
  if (!NO_SHADOW.has(el.k)) {
    // soft contact shadow — part of the element, moves/resizes with it
    ctx.save();
    ctx.fillStyle = 'rgba(12,14,36,0.22)';
    ctx.beginPath();
    ctx.ellipse(el.x + el.s * 0.14, el.y + el.s * 1.28, el.s * 1.02, el.s * 0.26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.save();
  ctx.translate(el.x, el.y);
  if (el.flip) ctx.scale(-1, 1);
  painter(ctx, el.s, el.c, el);
  ctx.restore();
}

// variant: 'left' original, 'right' with the 7 differences applied.
export function renderScene(ctx, scene, variant) {
  backdrop(ctx, scene);
  const byTarget = new Map();
  if (variant === 'right') for (const d of scene.diffs) if (d.target >= 0) byTarget.set(d.target, d);
  scene.elements.forEach((el, i) => {
    const d = byTarget.get(i);
    if (!d) { drawElement(ctx, el); return; }
    if (d.type === 'missing') return;
    const mod = { ...el };
    if (d.type === 'color') mod.c = d.c2 ?? '#9b5de5';
    else if (d.type === 'moved') { mod.x += d.dx ?? 0; mod.y += d.dy ?? 0; }
    else if (d.type === 'resized') mod.s = el.s * (d.f ?? 1.5);
    else if (d.type === 'flipped') mod.flip = !el.flip;
    else if (d.type === 'text') mod.t = d.t2 ?? el.t;
    else if (d.type === 'pattern') mod.pat = d.pat2 ?? (el.pat === 'dots' ? 'stripes' : 'dots');
    drawElement(ctx, mod);
  });
  if (variant === 'right')
    for (const d of scene.diffs) if (d.type === 'added') drawElement(ctx, d.el);
}
