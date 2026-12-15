// logic.js — pure game rules for WHAT CHANGED AT DAWN. No DOM, no canvas.
// The renderer (main.js) owns pixels; everything testable lives here.

import { SCENES, diffCenter } from './scenes.js';

export const HINTS_PER_CASE = 3;
export const WRONG_TIME_PENALTY = 5;   // seconds
export const WRONG_SCORE_PENALTY = 25;
export const COMBO_WINDOW = 8;         // seconds to keep a chain alive
export const BASE_POINTS = 100;

// Deterministic RNG (mulberry32) for daily / endless seeding.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// Daily case: same scene for everyone on the same calendar date.
export function dailyCase(dateStr) {
  const rng = mulberry32(hashString('dawn-daily-' + dateStr));
  return Math.floor(rng() * SCENES.length);
}

// Endless: seeded scene sequence, never repeating the previous scene.
export function endlessScene(seed, step, prevIndex = -1) {
  const rng = mulberry32(hashString(`dawn-endless-${seed}-${step}`));
  let idx = Math.floor(rng() * SCENES.length);
  if (idx === prevIndex) idx = (idx + 1) % SCENES.length;
  return idx;
}

export function comboMultiplier(combo) {
  // combo = length of current chain (1 = first find). Caps at x3.
  return Math.min(3, 1 + 0.5 * Math.max(0, combo - 1));
}

export function starsFor(timeLeft, mistakes, hintsUsed) {
  if (timeLeft >= 55 && mistakes <= 2 && hintsUsed <= 1) return 3;
  if (timeLeft >= 25 && mistakes <= 5) return 2;
  return 1;
}

export function createCase(sceneIndex, opts = {}) {
  const scene = SCENES[sceneIndex];
  return {
    sceneIndex,
    mode: opts.mode ?? 'case', // 'case' | 'daily' | 'endless'
    status: 'playing',         // playing | won | lost | paused
    found: [],                 // diff indices, in find order
    timeLeft: opts.time ?? scene.time,
    timeTotal: opts.time ?? scene.time,
    hintsLeft: HINTS_PER_CASE,
    hintsUsed: 0,
    hintDiff: -1,              // diff index currently ringed by a hint
    hintUntil: 0,              // elapsed seconds when the hint ring fades
    score: opts.score ?? 0,
    combo: 0,
    comboTimer: 0,
    bestCombo: 0,
    mistakes: 0,
    elapsed: 0,
    lastClue: '',
    lastEvent: null,           // {kind:'found'|'wrong'|'hint', diff?, x, y, at}
    stars: 0,
  };
}

export function remaining(state) {
  return SCENES[state.sceneIndex].diffs.length - state.found.length;
}

// Click in scene coordinates (either panel; both share the same space).
export function clickScene(state, x, y) {
  if (state.status !== 'playing') return { kind: 'ignored' };
  const scene = SCENES[state.sceneIndex];
  let best = -1, bestDist = Infinity;
  scene.diffs.forEach((diff, i) => {
    if (state.found.includes(i)) return;
    const c = diffCenter(scene, diff);
    const d = Math.hypot(x - c.x, y - c.y);
    if (d <= c.r && d < bestDist) { best = i; bestDist = d; }
  });
  if (best === -1) {
    state.mistakes += 1;
    state.combo = 0;
    state.comboTimer = 0;
    state.timeLeft = Math.max(0, state.timeLeft - WRONG_TIME_PENALTY);
    state.score = Math.max(0, state.score - WRONG_SCORE_PENALTY);
    state.lastEvent = { kind: 'wrong', x, y, at: state.elapsed };
    if (state.timeLeft <= 0) state.status = 'lost';
    return { kind: 'wrong', mistakes: state.mistakes };
  }
  state.combo = state.comboTimer > 0 ? state.combo + 1 : 1;
  state.comboTimer = COMBO_WINDOW;
  state.bestCombo = Math.max(state.bestCombo, state.combo);
  const points = Math.round(BASE_POINTS * comboMultiplier(state.combo));
  state.score += points;
  state.found.push(best);
  state.lastClue = scene.diffs[best].clue;
  if (state.hintDiff === best) state.hintDiff = -1;
  state.lastEvent = { kind: 'found', diff: best, x, y, points, at: state.elapsed };
  if (state.mode === 'endless') state.timeLeft += 20;
  if (remaining(state) === 0) {
    state.status = 'won';
    state.stars = starsFor(state.timeLeft, state.mistakes, state.hintsUsed);
    state.score += Math.round(state.timeLeft) * 5; // time bonus
  }
  return { kind: 'found', diff: best, points, combo: state.combo };
}

export function useHint(state) {
  if (state.status !== 'playing' || state.hintsLeft <= 0) return { kind: 'ignored' };
  const scene = SCENES[state.sceneIndex];
  const unfound = scene.diffs.map((_, i) => i).filter((i) => !state.found.includes(i));
  if (!unfound.length) return { kind: 'ignored' };
  // Hint the unfound difference nearest the centre — helpful, not trivial.
  unfound.sort((a, b) => {
    const ca = diffCenter(scene, scene.diffs[a]);
    const cb = diffCenter(scene, scene.diffs[b]);
    return Math.hypot(ca.x - 300, ca.y - 235) - Math.hypot(cb.x - 300, cb.y - 235);
  });
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.hintDiff = unfound[0];
  state.hintUntil = state.elapsed + 2.5;
  state.lastEvent = { kind: 'hint', diff: state.hintDiff, at: state.elapsed };
  return { kind: 'hint', diff: state.hintDiff };
}

// Advance timers by dt seconds. Returns true if the case just timed out.
export function tick(state, dt) {
  if (state.status !== 'playing') return false;
  state.elapsed += dt;
  if (state.comboTimer > 0) {
    state.comboTimer -= dt;
    if (state.comboTimer <= 0) state.combo = 0;
  }
  state.timeLeft -= dt;
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    state.status = 'lost';
    return true;
  }
  return false;
}

export function togglePause(state) {
  if (state.status === 'playing') state.status = 'paused';
  else if (state.status === 'paused') state.status = 'playing';
  return state.status;
}

// Progress: {stars: [0..3 x12], unlocked: n, dailyBest, streak, lastDay}
export function emptyProgress() {
  return { stars: Array(SCENES.length).fill(0), unlocked: 1, dailyBest: 0, streak: 0, lastDay: '' };
}

export function applyWin(progress, sceneIndex, stars) {
  const next = { ...progress, stars: [...progress.stars] };
  next.stars[sceneIndex] = Math.max(next.stars[sceneIndex], stars);
  next.unlocked = Math.max(next.unlocked, Math.min(SCENES.length, sceneIndex + 2));
  return next;
}

export function totalStars(progress) {
  return progress.stars.reduce((a, b) => a + b, 0);
}

// Streak: consecutive calendar days with at least one case solved.
export function bumpStreak(progress, todayStr) {
  if (progress.lastDay === todayStr) return progress;
  const yesterday = new Date(todayStr + 'T12:00:00');
  yesterday.setDate(yesterday.getDate() - 1);
  const yStr = yesterday.toISOString().slice(0, 10);
  return {
    ...progress,
    streak: progress.lastDay === yStr ? progress.streak + 1 : 1,
    lastDay: todayStr,
  };
}
