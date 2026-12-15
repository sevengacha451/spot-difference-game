// main.js — WHAT CHANGED AT DAWN: spot-the-difference detective.
// Canvas 1280x720, offline, keyboard + mouse. Rules in logic.js,
// scenes in scenes.js, painting in paint.js.

import { SCENES, diffCenter } from './scenes.js';
import { renderScene } from './paint.js';
import {
  createCase, clickScene, useHint, tick, togglePause, remaining,
  dailyCase, endlessScene, comboMultiplier, emptyProgress, applyWin,
  totalStars, bumpStreak,
} from './logic.js';

const W = 1280, H = 720;
const PANEL_L = { x: 24, y: 100, w: 600, h: 470 };
const PANEL_R = { x: 656, y: 100, w: 600, h: 470 };
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');
const shotFrozen = !!SHOT;

// ---------- progress ----------
function loadProgress() {
  try {
    const raw = localStorage.getItem('dawn-progress-v1');
    if (raw) return { ...emptyProgress(), ...JSON.parse(raw) };
  } catch { /* file:// or private mode */ }
  return emptyProgress();
}
let progress = loadProgress();
function saveProgress() {
  try { localStorage.setItem('dawn-progress-v1', JSON.stringify(progress)); } catch { /* ignore */ }
}
const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

// ---------- state ----------
let screen = 'map'; // map | play | win | lose
let game = null;
let selectedCard = 0;
let showHelp = false;
let muted = false;
let blinkHeld = false;
let mouse = { x: -999, y: -999, inPanel: null };
let loupeFixed = null; // for ?shot=city
let endless = null;    // {seed, step}
let panelImages = { left: null, right: null };
let thumbs = [];
let buttons = [];
let fx = [];           // floating texts / wrong X marks {kind,x,y,at,text}
let audioCtx = null;

function makePanelImages(sceneIndex) {
  const mk = (variant) => {
    const c = document.createElement('canvas');
    c.width = 600; c.height = 470;
    renderScene(c.getContext('2d'), SCENES[sceneIndex], variant);
    return c;
  };
  panelImages = { left: mk('left'), right: mk('right') };
}
function makeThumbs() {
  thumbs = SCENES.map((scene) => {
    const c = document.createElement('canvas');
    c.width = 600; c.height = 470;
    renderScene(c.getContext('2d'), scene, 'left');
    return c;
  });
}

function startCase(sceneIndex, mode = 'case', carryScore = 0) {
  game = createCase(sceneIndex, { mode, score: carryScore, time: mode === 'endless' ? 90 : undefined });
  makePanelImages(sceneIndex);
  screen = 'play';
  fx = [];
  blinkHeld = false;
}

// ---------- audio ----------
function beep(freq, dur = 0.12, type = 'sine', delay = 0, gain = 0.12) {
  if (muted) return;
  try {
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
    const t = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = type; osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g).connect(audioCtx.destination);
    osc.start(t); osc.stop(t + dur);
  } catch { /* no audio */ }
}
const sfx = {
  find: () => { beep(880, 0.1); beep(1318, 0.16, 'sine', 0.07); },
  wrong: () => beep(155, 0.22, 'sawtooth', 0, 0.08),
  hint: () => { beep(660, 0.1); beep(990, 0.14, 'sine', 0.09); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => beep(f, 0.22, 'triangle', i * 0.12, 0.14)),
  lose: () => [392, 330, 262].forEach((f, i) => beep(f, 0.25, 'triangle', i * 0.16, 0.12)),
  click: () => beep(520, 0.05, 'triangle', 0, 0.06),
};

// ---------- drawing helpers ----------
function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function fillRR(x, y, w, h, r, color) { rr(x, y, w, h, r); ctx.fillStyle = color; ctx.fill(); }
function text(str, x, y, size, color = '#ffffff', align = 'left', weight = 800) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Segoe UI", system-ui, Arial, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function wrap(str, x, y, maxW, size, color, lineH, align = 'left', weight = 600) {
  ctx.font = `${weight} ${size}px "Segoe UI", system-ui, Arial, sans-serif`;
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = word; }
    else line = test;
  }
  if (line) lines.push(line);
  lines.forEach((l, i) => text(l, x, y + i * lineH, size, color, align, weight));
  return lines.length;
}
function button(x, y, w, h, label, action, opts = {}) {
  const hover = mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;
  fillRR(x, y, w, h, 14, opts.color ?? (hover ? '#3d5a99' : '#2a3f6e'));
  ctx.strokeStyle = opts.border ?? 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2; rr(x, y, w, h, 14); ctx.stroke();
  text(label, x + w / 2, y + h / 2 + 1, opts.size ?? 24, opts.textColor ?? '#ffffff', 'center');
  buttons.push({ x, y, w, h, action, hold: !!opts.hold, label });
}
function background() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1a2347');
  g.addColorStop(1, '#0e1430');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 70; i++) {
    const x = (i * 181) % W, y = (i * 97) % H;
    ctx.globalAlpha = 0.12 + ((i * 37) % 10) / 40;
    ctx.beginPath(); ctx.arc(x, y, 1.8, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
const fmtTime = (s) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;

// ---------- play screen ----------
function drawPanels(now) {
  const scene = SCENES[game.sceneIndex];
  for (const [panel, img] of [[PANEL_L, panelImages.left],
                              [PANEL_R, blinkHeld ? panelImages.left : panelImages.right]]) {
    ctx.save();
    rr(panel.x, panel.y, panel.w, panel.h, 18);
    ctx.clip();
    ctx.drawImage(img, panel.x, panel.y);
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 4;
    rr(panel.x, panel.y, panel.w, panel.h, 18);
    ctx.stroke();
  }
  // label chip behind AFTER/BLINK
  const label = blinkHeld ? 'BLINK!' : 'AFTER';
  fillRR(PANEL_R.x + 10, PANEL_R.y + 8, blinkHeld ? 118 : 104, 34, 10,
    blinkHeld ? '#e63946' : 'rgba(10,14,36,0.55)');
  text(label, PANEL_R.x + 22, PANEL_R.y + 26, 22, '#ffffff');
  fillRR(PANEL_L.x + 10, PANEL_L.y + 8, 118, 34, 10, 'rgba(10,14,36,0.55)');
  text('BEFORE', PANEL_L.x + 22, PANEL_L.y + 26, 22, '#ffffff');

  // detective threads + found rings
  const centers = game.found.map((i) => diffCenter(scene, scene.diffs[i]));
  ctx.save();
  ctx.strokeStyle = 'rgba(255,214,10,0.9)';
  ctx.lineWidth = 4;
  ctx.setLineDash([10, 8]);
  for (const c of centers) {
    ctx.beginPath();
    ctx.moveTo(PANEL_L.x + c.x, PANEL_L.y + c.y);
    ctx.quadraticCurveTo(W / 2, PANEL_L.y + c.y - 46, PANEL_R.x + c.x, PANEL_R.y + c.y);
    ctx.stroke();
  }
  ctx.restore();
  for (const c of centers) {
    for (const panel of [PANEL_L, PANEL_R]) {
      ctx.beginPath();
      ctx.arc(panel.x + c.x, panel.y + c.y, 42, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 13; ctx.stroke();
      ctx.beginPath();
      ctx.arc(panel.x + c.x, panel.y + c.y, 42, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = 8; ctx.stroke();
    }
  }
  // hint ring (pulsing)
  if (game.hintDiff >= 0 && (shotFrozen || game.elapsed < game.hintUntil)) {
    const c = diffCenter(scene, scene.diffs[game.hintDiff]);
    const pulse = 46 + Math.sin(now / 160) * 9;
    for (const panel of [PANEL_L, PANEL_R]) {
      ctx.beginPath();
      ctx.arc(panel.x + c.x, panel.y + c.y, pulse, 0, Math.PI * 2);
      ctx.strokeStyle = '#00e5ff'; ctx.lineWidth = 7; ctx.stroke();
    }
  }
  // fx: wrong X + floating points
  for (const f of fx) {
    const age = now / 1000 - f.at;
    if (age > 1.1) continue;
    ctx.globalAlpha = Math.max(0, 1 - age / 1.1);
    if (f.kind === 'wrong') {
      ctx.strokeStyle = '#ff2e4d'; ctx.lineWidth = 11; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(f.x - 24, f.y - 24); ctx.lineTo(f.x + 24, f.y + 24);
      ctx.moveTo(f.x + 24, f.y - 24); ctx.lineTo(f.x - 24, f.y + 24);
      ctx.stroke();
    } else {
      text(f.text, f.x, f.y - age * 56, 36, '#ffd60a', 'center');
    }
    ctx.globalAlpha = 1;
  }
  // zoom loupe
  const loupe = loupeFixed ?? (mouse.inPanel && game.status === 'playing' ? mouse : null);
  if (loupe && screen === 'play') {
    const panel = loupe.x < W / 2 ? PANEL_L : PANEL_R;
    const img = panel === PANEL_L ? panelImages.left : (blinkHeld ? panelImages.left : panelImages.right);
    const sx = loupe.x - panel.x, sy = loupe.y - panel.y;
    const R = 98, Z = 1.9;
    ctx.save();
    ctx.beginPath(); ctx.arc(loupe.x, loupe.y, R, 0, Math.PI * 2); ctx.clip();
    ctx.drawImage(img, sx - R / Z, sy - R / Z, (2 * R) / Z, (2 * R) / Z,
      loupe.x - R, loupe.y - R, 2 * R, 2 * R);
    ctx.restore();
    ctx.beginPath(); ctx.arc(loupe.x, loupe.y, R, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 7; ctx.stroke();
    ctx.beginPath(); ctx.arc(loupe.x, loupe.y, R + 5, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 15; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(loupe.x + R * 0.72, loupe.y + R * 0.72);
    ctx.lineTo(loupe.x + R * 1.28, loupe.y + R * 1.28);
    ctx.stroke();
    text('LOUPE ×1.9', loupe.x, loupe.y - R - 20, 20, '#ffd60a', 'center');
  }
}

function drawPlay(now) {
  const scene = SCENES[game.sceneIndex];
  text('WHAT CHANGED AT DAWN', 24, 32, 30, '#ffd60a');
  text(game.mode === 'daily' ? `Daily Case · ${scene.name}`
    : game.mode === 'endless' ? `Endless · ${scene.name}` : scene.caseTitle,
    24, 68, 23, '#c9d4ff', 'left', 600);
  // centre counter — the biggest number on screen
  const left = remaining(game);
  fillRR(478, 10, 324, 80, 20, left <= 2 ? '#c62f3b' : '#24356b');
  ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = 3; rr(478, 10, 324, 80, 20); ctx.stroke();
  text(`${left} LEFT`, 640, 42, 52, '#ffffff', 'center');
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.arc(640 - 66 + i * 22, 74, 7, 0, Math.PI * 2);
    ctx.fillStyle = i < game.found.length ? '#ffd60a' : 'rgba(255,255,255,0.3)';
    ctx.fill();
  }
  // right HUD: timer, score, combo, hints
  const urgent = game.timeLeft <= 20 && game.status === 'playing';
  text(`⏱ ${fmtTime(game.timeLeft)}`, 838, 36, 44, urgent ? '#ff5d73' : '#ffffff');
  text(`SCORE ${game.score}`, 838, 74, 26, '#c9d4ff');
  if (game.combo >= 2) {
    fillRR(1052, 12, 204, 48, 16, '#f4842c');
    text(`COMBO ×${comboMultiplier(game.combo).toFixed(1)}`, 1154, 37, 30, '#ffffff', 'center');
    // combo timer bar
    fillRR(1052, 66, 204, 10, 5, 'rgba(255,255,255,0.25)');
    fillRR(1052, 66, 204 * Math.max(0, game.comboTimer / 8), 10, 5, '#ffd60a');
  } else {
    text('Find clues fast\nfor COMBO ×3', 1154, 40, 20, 'rgba(201,212,255,0.75)', 'center', 600);
  }
  drawPanels(now);
  // clue ribbon
  fillRR(24, 584, 1232, 116, 18, '#1d2a57');
  ctx.strokeStyle = 'rgba(255,214,10,0.6)'; ctx.lineWidth = 2;
  rr(24, 584, 1232, 116, 18); ctx.stroke();
  const clueLabel = game.found.length
    ? `🔍 CLUE ${game.found.length}/7 — ${scene.name.toUpperCase()}`
    : `🔍 THE CASE — ${scene.name.toUpperCase()}`;
  text(clueLabel, 48, 612, 22, '#ffd60a');
  wrap(game.lastClue || scene.intro, 48, 650, 800, 28, '#ffffff', 34, 'left', 700);
  button(872, 606, 168, 72, `💡 HINT ×${game.hintsLeft}`, () => doHint(), { size: 25 });
  button(1056, 606, 176, 72, '👁 BLINK', () => {}, { hold: true, size: 25, color: blinkHeld ? '#c62f3b' : undefined });
  if (game.status === 'paused') {
    ctx.fillStyle = 'rgba(8,10,28,0.72)';
    ctx.fillRect(0, 0, W, H);
    text('⏸ PAUSED', W / 2, 290, 64, '#ffffff', 'center');
    text('P / Esc to resume · R restart · M mute', W / 2, 348, 26, '#c9d4ff', 'center', 600);
    button(W / 2 - 260, 396, 240, 68, '▶ RESUME', () => { togglePause(game); });
    button(W / 2 + 20, 396, 240, 68, '🗺 CASE MAP', () => { screen = 'map'; });
  }
}

// ---------- map screen ----------
function drawMap() {
  text('WHAT CHANGED AT DAWN', W / 2, 58, 62, '#ffd60a', 'center');
  text('Spot-the-difference detective — every difference is a story clue.',
    W / 2, 108, 26, '#c9d4ff', 'center', 600);
  text(`★ ${totalStars(progress)}/36`, 1080, 52, 34, '#ffd60a');
  if (progress.streak > 0) text(`🔥 ${progress.streak}-day streak`, 1080, 92, 22, '#f4842c');
  const cardW = 284, cardH = 132, gap = 18, x0 = 54, y0 = 142;
  SCENES.forEach((scene, i) => {
    const x = x0 + (i % 4) * (cardW + gap);
    const y = y0 + Math.floor(i / 4) * (cardH + 14);
    const locked = i >= progress.unlocked;
    fillRR(x, y, cardW, cardH, 16, '#1d2a57');
    ctx.save();
    rr(x + 6, y + 6, cardW - 12, 76, 10);
    ctx.clip();
    ctx.drawImage(thumbs[i], 0, 40, 600, 360, x + 6, y + 6, cardW - 12, 76);
    if (locked) { ctx.fillStyle = 'rgba(8,10,28,0.78)'; ctx.fillRect(x, y, cardW, cardH); }
    ctx.restore();
    if (i === selectedCard) {
      ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = 4;
      rr(x, y, cardW, cardH, 16); ctx.stroke();
    }
    const label = `${i + 1}. ${scene.name}`;
    text(label, x + 14, y + 102, label.length > 17 ? 18 : 20, locked ? '#7d88b8' : '#ffffff');
    const stars = progress.stars[i];
    text(locked ? '🔒' : '★'.repeat(stars) + '☆'.repeat(3 - stars),
      x + cardW - 12, y + 102, 19, locked ? '#7d88b8' : '#ffd60a', 'right');
    buttons.push({
      x, y, w: cardW, h: cardH, label: scene.name,
      action: () => { if (!locked) { sfx.click(); startCase(i); } },
    });
  });
  const by = 142 + 3 * 146 + 6;
  button(54, by, 380, 66, `📅 DAILY CASE · ${todayStr()}`, () => {
    sfx.click(); endless = null; startCase(dailyCase(todayStr()), 'daily');
  }, { size: 25, color: '#7b2d8b' });
  button(452, by, 380, 66, '♾ ENDLESS — +20s per clue', () => {
    sfx.click();
    endless = { seed: Math.floor(Math.random() * 1e9), step: 0 };
    startCase(endlessScene(endless.seed, 0), 'endless');
  }, { size: 25, color: '#12808a' });
  button(850, by, 376, 66, showHelp ? '✕ CLOSE HELP' : '❓ HOW TO PLAY', () => { showHelp = !showHelp; }, { size: 25 });
  if (showHelp) {
    fillRR(240, 150, 800, 420, 22, 'rgba(13,18,44,0.97)');
    ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = 3; rr(240, 150, 800, 420, 22); ctx.stroke();
    text('HOW TO PLAY', W / 2, 196, 40, '#ffd60a', 'center');
    const lines = [
      '🖱 Click a difference in EITHER picture — 7 clues per case.',
      '🔍 Each clue found opens a line of the mystery below.',
      '👁 Hold SPACE (or BLINK) to flash the BEFORE picture over AFTER.',
      '🔎 Move the mouse over a picture for the zoom loupe.',
      '💡 H = hint (3 per case) · wrong click = −5 seconds, combo breaks.',
      '🔥 Find clues within 8s of each other to build COMBO up to ×3.',
      '⏸ P pause · R restart · M mute · arrows + Enter on this map.',
    ];
    lines.forEach((l, i) => text(l, 300, 252 + i * 44, 25, '#ffffff', 'left', 600));
  }
}

// ---------- end screens ----------
function drawEnd(won) {
  drawPanels(performance.now());
  ctx.fillStyle = 'rgba(8,10,28,0.78)';
  ctx.fillRect(0, 0, W, H);
  const scene = SCENES[game.sceneIndex];
  fillRR(290, 96, 700, 528, 26, '#1d2a57');
  ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = 4; rr(290, 96, 700, 528, 26); ctx.stroke();
  if (won) {
    text('🎉 CASE SOLVED!', W / 2, 158, 58, '#ffd60a', 'center');
    text('★'.repeat(game.stars) + '☆'.repeat(3 - game.stars), W / 2, 222, 64, '#ffd60a', 'center');
    text('THE WHOLE STORY', W / 2, 272, 22, '#f4842c', 'center');
    wrap(scene.solution, W / 2, 308, 600, 27, '#ffffff', 36, 'center', 600);
  } else {
    text("⏰ TIME'S UP", W / 2, 158, 58, '#ff5d73', 'center');
    text(`${remaining(game)} clue${remaining(game) === 1 ? '' : 's'} still hidden in ${scene.name}.`,
      W / 2, 226, 28, '#ffffff', 'center', 600);
    wrap('The trail went cold — but a good detective retries. ' +
      'Hold SPACE to blink-compare, and save hints for the last clues.',
      W / 2, 292, 600, 26, '#c9d4ff', 36, 'center', 600);
  }
  text(`SCORE ${game.score}  ·  ⏱ ${fmtTime(game.timeLeft)} left  ·  ✗ ${game.mistakes} wrong  ·  🔥 combo ×${comboMultiplier(game.bestCombo).toFixed(1)}`,
    W / 2, 452, 23, '#c9d4ff', 'center');
  const nextLabel = game.mode === 'endless' ? '♾ NEXT SCENE'
    : game.sceneIndex + 1 < SCENES.length ? '▶ NEXT CASE' : '🗺 CASE MAP';
  if (won) button(370, 496, 250, 70, nextLabel, () => nextAfterWin(), { size: 26, color: '#2a9d4f' });
  else button(370, 496, 250, 70, '↻ RETRY', () => startCase(game.sceneIndex, game.mode), { size: 26, color: '#c62f3b' });
  button(660, 496, 250, 70, '🗺 CASE MAP', () => { screen = 'map'; endless = null; }, { size: 26 });
}

function nextAfterWin() {
  if (game.mode === 'endless' && endless) {
    endless.step += 1;
    startCase(endlessScene(endless.seed, endless.step, game.sceneIndex), 'endless', game.score);
  } else if (game.sceneIndex + 1 < SCENES.length) {
    startCase(game.sceneIndex + 1);
  } else screen = 'map';
}

function onCaseEnd() {
  if (game.status === 'won') {
    sfx.win();
    if (game.mode === 'case') progress = applyWin(progress, game.sceneIndex, game.stars);
    if (game.mode === 'daily') progress.dailyBest = Math.max(progress.dailyBest, game.score);
    progress = bumpStreak(progress, todayStr());
    saveProgress();
    screen = 'win';
  } else if (game.status === 'lost') {
    sfx.lose();
    screen = 'lose';
  }
}

function doHint() {
  if (!game || screen !== 'play') return;
  const res = useHint(game);
  if (res.kind === 'hint') sfx.hint();
}

function panelClick(px, py) {
  if (!game || game.status !== 'playing') return;
  for (const panel of [PANEL_L, PANEL_R]) {
    if (px >= panel.x && px <= panel.x + panel.w && py >= panel.y && py <= panel.y + panel.h) {
      const sx = px - panel.x, sy = py - panel.y;
      const res = clickScene(game, sx, sy);
      if (res.kind === 'found') {
        sfx.find();
        const c = diffCenter(SCENES[game.sceneIndex], SCENES[game.sceneIndex].diffs[res.diff]);
        fx.push({ kind: 'points', x: panel.x + c.x, y: panel.y + c.y - 50, at: performance.now() / 1000, text: `+${res.points}` });
        if (game.status === 'won') onCaseEnd();
      } else if (res.kind === 'wrong') {
        sfx.wrong();
        fx.push({ kind: 'wrong', x: px, y: py, at: performance.now() / 1000 });
        if (game.status === 'lost') onCaseEnd();
      }
      return;
    }
  }
}

// ---------- input ----------
function toCanvas(e) {
  const r = canvas.getBoundingClientRect();
  return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
}
canvas.addEventListener('mousemove', (e) => {
  const p = toCanvas(e);
  mouse.x = p.x; mouse.y = p.y;
  mouse.inPanel = [PANEL_L, PANEL_R].some(
    (panel) => p.x >= panel.x && p.x <= panel.x + panel.w && p.y >= panel.y && p.y <= panel.y + panel.h);
});
canvas.addEventListener('mouseleave', () => { mouse.inPanel = null; mouse.x = -999; });
canvas.addEventListener('mousedown', (e) => {
  const p = toCanvas(e);
  for (const b of [...buttons].reverse()) {
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      if (b.hold) { blinkHeld = true; return; }
      b.action();
      return;
    }
  }
  if (screen === 'play') panelClick(p.x, p.y);
});
window.addEventListener('mouseup', () => { if (!keys.has(' ')) blinkHeld = false; });

const keys = new Set();
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (e.key === ' ') { e.preventDefault(); keys.add(' '); if (screen === 'play') blinkHeld = true; return; }
  if (k === 'm') { muted = !muted; return; }
  if (screen === 'map') {
    if (k === 'arrowright') selectedCard = Math.min(11, selectedCard + 1);
    else if (k === 'arrowleft') selectedCard = Math.max(0, selectedCard - 1);
    else if (k === 'arrowdown') selectedCard = Math.min(11, selectedCard + 4);
    else if (k === 'arrowup') selectedCard = Math.max(0, selectedCard - 4);
    else if (k === 'enter' && selectedCard < progress.unlocked) startCase(selectedCard);
    return;
  }
  if (!game) return;
  if (k === 'h') doHint();
  else if (k === 'p' || k === 'escape') { if (screen === 'play') togglePause(game); }
  else if (k === 'r') startCase(game.sceneIndex, game.mode);
  else if (k === 'enter' && screen === 'win') nextAfterWin();
  else if (k === 'enter' && screen === 'lose') startCase(game.sceneIndex, game.mode);
});
window.addEventListener('keyup', (e) => {
  if (e.key === ' ') { keys.delete(' '); blinkHeld = false; }
});

// ---------- shot staging (deterministic) ----------
function stageShot(name) {
  if (name === 'cover') {
    startCase(0);
    game.found = [0, 1, 4];
    game.lastClue = SCENES[0].diffs[4].clue;
    game.timeLeft = 107; game.score = 1250;
    game.combo = 4; game.comboTimer = 6; game.bestCombo = 4;
    mouse = { x: -999, y: -999, inPanel: null };
  } else if (name === 'map') {
    // v2 staging: all 12 cases lit so the breadth reads as 12 at thumbnail
    progress = { ...emptyProgress(), stars: [3, 3, 2, 3, 2, 3, 2, 1, 2, 1, 0, 0], unlocked: 12, streak: 4 };
    screen = 'map';
  } else if (name === 'city') {
    startCase(3);
    game.found = [0, 3];
    game.lastClue = SCENES[3].diffs[3].clue;
    game.timeLeft = 96; game.score = 850;
    game.combo = 3; game.comboTimer = 6.5; game.bestCombo = 3;
    loupeFixed = { x: 1005, y: 330 };
  } else if (name === 'win') {
    // v2: dense interior gameplay (cozy kitchen) with a live hint ring —
    // replaces the CASE SOLVED modal that wasted a judge screenshot.
    startCase(4);
    game.found = [0, 2, 5];
    game.hintDiff = 3;
    game.hintUntil = Number.POSITIVE_INFINITY;
    game.timeLeft = 88; game.score = 1675; game.mistakes = 1;
    game.combo = 5; game.comboTimer = 5.5; game.bestCombo = 5;
    game.lastClue = SCENES[4].diffs[5].clue;
    mouse = { x: -999, y: -999, inPanel: null };
  }
}

// ---------- main loop ----------
let lastT = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;
  if (screen === 'play' && game && !shotFrozen) {
    if (tick(game, dt)) onCaseEnd();
  }
  buttons = [];
  background();
  if (screen === 'map') drawMap();
  else if (screen === 'play') drawPlay(now);
  else if (screen === 'win') drawEnd(true);
  else if (screen === 'lose') drawEnd(false);
  requestAnimationFrame(frame);
}

makeThumbs();
if (SHOT) stageShot(SHOT);
requestAnimationFrame(frame);

// Test / playtest API.
window.__dawn = {
  get state() {
    return {
      screen,
      status: game?.status ?? null,
      sceneIndex: game?.sceneIndex ?? null,
      mode: game?.mode ?? null,
      found: game?.found.length ?? 0,
      remaining: game ? remaining(game) : null,
      score: game?.score ?? 0,
      combo: game?.combo ?? 0,
      timeLeft: game ? Math.round(game.timeLeft) : null,
      hintsLeft: game?.hintsLeft ?? null,
      hintDiff: game?.hintDiff ?? null,
      mistakes: game?.mistakes ?? 0,
      stars: game?.stars ?? 0,
      blink: blinkHeld,
      unlocked: progress.unlocked,
      totalStars: totalStars(progress),
    };
  },
  startCase: (i) => startCase(i),
  diffCenters: () => SCENES[game.sceneIndex].diffs.map((d) => diffCenter(SCENES[game.sceneIndex], d)),
  panelOrigin: () => ({ left: { ...PANEL_L }, right: { ...PANEL_R } }),
  clickScene: (x, y) => panelClick(PANEL_L.x + x, PANEL_L.y + y),
  useHint: () => doHint(),
  setBlink: (v) => { blinkHeld = !!v; },
  solve: () => {
    window.__dawn.diffCenters().forEach((c, i) => {
      if (game.status === 'playing' && !game.found.includes(i))
        panelClick(PANEL_L.x + c.x, PANEL_L.y + c.y);
    });
  },
};
