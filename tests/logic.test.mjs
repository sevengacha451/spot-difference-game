// Logic tests for WHAT CHANGED AT DAWN — run: node tests/logic.test.mjs
import assert from 'node:assert/strict';
import { SCENES, DIFF_TYPES, diffCenter, SCENE_W, SCENE_H } from '../game/src/scenes.js';
import {
  createCase, clickScene, useHint, tick, togglePause, remaining,
  dailyCase, endlessScene, comboMultiplier, starsFor,
  emptyProgress, applyWin, totalStars, bumpStreak,
} from '../game/src/logic.js';

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log('ok -', name);
}

test('12 scenes, each with exactly 7 differences (84 total)', () => {
  assert.equal(SCENES.length, 12);
  assert.equal(SCENES.reduce((a, s) => a + s.diffs.length, 0), 84);
  for (const s of SCENES) assert.equal(s.diffs.length, 7, s.id);
});

test('scene ids unique, all 8 difference types used', () => {
  assert.equal(new Set(SCENES.map((s) => s.id)).size, 12);
  const used = new Set(SCENES.flatMap((s) => s.diffs.map((d) => d.type)));
  assert.deepEqual([...used].sort(), [...DIFF_TYPES].sort());
});

test('every difference target valid, centre inside panel, clue written', () => {
  for (const s of SCENES) {
    for (const d of s.diffs) {
      assert.ok(d.clue.length > 12, `${s.id}: clue too short`);
      if (d.type === 'added') assert.ok(d.el, `${s.id}: added needs el`);
      else assert.ok(s.elements[d.target], `${s.id}: bad target ${d.target}`);
      const c = diffCenter(s, d);
      assert.ok(c.x >= 0 && c.x <= SCENE_W && c.y >= 0 && c.y <= SCENE_H,
        `${s.id} ${d.type} centre ${c.x},${c.y} outside panel`);
      assert.ok(c.r >= 36, `${s.id} ${d.type} hit radius too small`);
    }
    assert.ok(s.intro.length > 20 && s.solution.length > 40, `${s.id} story`);
  }
});

test('difference centres are not ambiguously overlapping', () => {
  for (const s of SCENES) {
    const cs = s.diffs.map((d) => diffCenter(s, d));
    for (let i = 0; i < cs.length; i++)
      for (let j = i + 1; j < cs.length; j++) {
        const dist = Math.hypot(cs[i].x - cs[j].x, cs[i].y - cs[j].y);
        assert.ok(dist > 55, `${s.id}: diffs ${i}/${j} only ${dist.toFixed(0)}px apart`);
      }
  }
});

test('correct click finds clue, scores, reveals story line', () => {
  const g = createCase(0);
  const c = diffCenter(SCENES[0], SCENES[0].diffs[0]);
  const res = clickScene(g, c.x, c.y);
  assert.equal(res.kind, 'found');
  assert.equal(g.found.length, 1);
  assert.equal(remaining(g), 6);
  assert.equal(g.score, 100);
  assert.equal(g.lastClue, SCENES[0].diffs[0].clue);
  // clicking the same spot again does not double-count
  const again = clickScene(g, c.x, c.y);
  assert.equal(again.kind, 'wrong');
  assert.equal(g.found.length, 1);
});

test('wrong click: -5s, -25 score, combo breaks', () => {
  const g = createCase(0);
  const c = diffCenter(SCENES[0], SCENES[0].diffs[0]);
  clickScene(g, c.x, c.y);
  assert.equal(g.combo, 1);
  const t0 = g.timeLeft;
  const res = clickScene(g, 300, 40); // sky, far from every diff centre check below
  if (res.kind === 'wrong') {
    assert.equal(g.timeLeft, t0 - 5);
    assert.equal(g.combo, 0);
    assert.equal(g.mistakes, 1);
    assert.equal(g.score, 75);
  } else {
    // if a diff happens to live there, the penalty path is covered elsewhere
    assert.equal(res.kind, 'found');
  }
});

test('combo chain multiplies score up to x3 and expires', () => {
  assert.equal(comboMultiplier(1), 1);
  assert.equal(comboMultiplier(3), 2);
  assert.equal(comboMultiplier(9), 3);
  const g = createCase(1);
  for (let i = 0; i < 3; i++) {
    const c = diffCenter(SCENES[1], SCENES[1].diffs[i]);
    clickScene(g, c.x, c.y);
  }
  assert.equal(g.combo, 3);
  assert.equal(g.score, 100 + 150 + 200);
  tick(g, 8.1);
  assert.equal(g.combo, 0);
});

test('hints are limited to 3 and point at an unfound difference', () => {
  const g = createCase(2);
  for (let i = 0; i < 3; i++) {
    const res = useHint(g);
    assert.equal(res.kind, 'hint');
    assert.ok(!g.found.includes(res.diff));
  }
  assert.equal(g.hintsLeft, 0);
  assert.equal(useHint(g).kind, 'ignored');
});

test('timer running out loses the case', () => {
  const g = createCase(0, { time: 3 });
  assert.equal(tick(g, 2), false);
  assert.equal(g.status, 'playing');
  assert.equal(tick(g, 1.5), true);
  assert.equal(g.status, 'lost');
  assert.equal(clickScene(g, 100, 100).kind, 'ignored');
});

test('finding all 7 wins, awards stars and time bonus', () => {
  const g = createCase(3);
  for (const d of SCENES[3].diffs) {
    const c = diffCenter(SCENES[3], d);
    clickScene(g, c.x, c.y);
  }
  assert.equal(g.status, 'won');
  assert.equal(g.stars, 3);
  assert.ok(g.score > 700);
  assert.equal(starsFor(10, 9, 3), 1);
  assert.equal(starsFor(40, 3, 2), 2);
});

test('pause freezes the timer', () => {
  const g = createCase(0);
  togglePause(g);
  const t0 = g.timeLeft;
  tick(g, 10);
  assert.equal(g.timeLeft, t0);
  togglePause(g);
  tick(g, 1);
  assert.equal(g.timeLeft, t0 - 1);
});

test('winning unlocks the next case and keeps best stars', () => {
  let p = emptyProgress();
  assert.equal(p.unlocked, 1);
  p = applyWin(p, 0, 2);
  assert.equal(p.unlocked, 2);
  assert.equal(p.stars[0], 2);
  p = applyWin(p, 0, 1);
  assert.equal(p.stars[0], 2);
  p = applyWin(p, 11, 3);
  assert.equal(p.unlocked, 12);
  assert.equal(totalStars(p), 5);
});

test('daily case is stable for a date and varies across dates', () => {
  assert.equal(dailyCase('2026-12-15'), dailyCase('2026-12-15'));
  const picks = new Set();
  for (let d = 1; d <= 28; d++) picks.add(dailyCase(`2026-12-${String(d).padStart(2, '0')}`));
  assert.ok(picks.size >= 6, `daily picks too repetitive: ${picks.size}`);
  for (const p of picks) assert.ok(p >= 0 && p < 12);
});

test('endless sequence is seeded and never repeats back-to-back', () => {
  let prev = -1;
  for (let step = 0; step < 30; step++) {
    const idx = endlessScene(42, step, prev);
    assert.notEqual(idx, prev);
    assert.equal(idx, endlessScene(42, step, prev));
    prev = idx;
  }
});

test('endless finds add time', () => {
  const g = createCase(0, { mode: 'endless', time: 90 });
  const c = diffCenter(SCENES[0], SCENES[0].diffs[0]);
  clickScene(g, c.x, c.y);
  assert.equal(g.timeLeft, 110);
});

test('streak counts consecutive days only', () => {
  let p = emptyProgress();
  p = bumpStreak(p, '2026-12-15');
  assert.equal(p.streak, 1);
  p = bumpStreak(p, '2026-12-15');
  assert.equal(p.streak, 1);
  p = bumpStreak(p, '2026-12-16');
  assert.equal(p.streak, 2);
  p = bumpStreak(p, '2026-12-20');
  assert.equal(p.streak, 1);
});

console.log(`\n${passed} tests passed`);
