// Run with: node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { EX, SLOTS, DAYS, place, advance, start, buildSteps, minutes, where, parseWeights, parseState, testSteps } from './plan.js';
import { FIG } from './figure.js';

const W = [8, 12, 16];
const strong = { pull: 12, push: 45, legs: 10 };

test('every exercise has a figure and every slot is trained', () => {
  for (const id in EX) assert.ok(FIG[id], `no figure for ${id}`);
  const used = new Set(DAYS.flatMap(d => d.blocks.flatMap(b => b[2])));
  assert.deepEqual([...used].sort(), Object.keys(SLOTS).sort());
});

test('sessions stay near 30 minutes from beginner targets to the top of every range', () => {
  const top = Object.fromEntries(Object.entries(SLOTS).map(([k, s]) => {
    const st = start(k, s.list.length - 1, W);
    return [k, { ...st, goal: EX[s.list.at(-1)].r[1] }];
  }));
  for (const slots of [place({ pull: 0, push: 5, legs: 0 }, W), place(strong, W), top])
    DAYS.forEach((_, d) => {
      const m = minutes(buildSteps(d, slots, false));
      assert.ok(m >= 24 && m <= 38, `day ${d}: ${m} min`);
    });
});

test('placement follows the test results', () => {
  const s = place(strong, W);
  assert.deepEqual(s.pull, { v: 2, goal: 4, kg: 8 });
  assert.deepEqual(s.chin, { v: 1, goal: 7 });
  assert.equal(SLOTS.push.list[s.push.v], 'archer');
  assert.equal(SLOTS.pull.list[place({ pull: 0, push: 0, legs: 0 }, W).pull.v], 'negPullup');
});

test('progression', () => {
  const st = { v: 0, goal: 8, kg: 8 };
  assert.deepEqual(advance('row', st, [8, 8, 8], 3, W), { v: 0, goal: 9, kg: 8 }, 'hit target: one more rep');
  assert.deepEqual(advance('row', st, [11, 10, 10], 3, W), { v: 0, goal: 11, kg: 8 }, 'target was too easy: catch up');
  assert.deepEqual(advance('row', st, [12, 12, 12], 3, W), { v: 0, goal: 8, kg: 12 }, 'top of range: next weight');
  assert.deepEqual(advance('row', { ...st, kg: 16 }, [12, 12, 12], 3, W), { v: 0, goal: 13, kg: 16 }, 'no heavier weight: more reps');
  assert.deepEqual(advance('row', st, [8, 7, 7], 3, W), st, 'small miss: repeat');
  assert.deepEqual(advance('row', { ...st, kg: 12 }, [5, 4, 4], 3, W), { v: 0, goal: 8, kg: 8 }, 'big miss at the minimum: lighter');
  assert.deepEqual(advance('row', st, [12, 12], 3, W), st, 'unfinished: repeat');
  assert.deepEqual(advance('chin', { v: 1, goal: 12 }, [12, 12, 12, 12], 4, W), { v: 2, goal: 5 }, 'top of range: harder version');
  assert.deepEqual(advance('chin', { v: 2, goal: 5 }, [3, 3, 2, 2], 4, W), { v: 1, goal: 6 }, 'big miss: easier version');
  assert.deepEqual(advance('push', { v: 0, goal: 14 }, [10, 9, 8, 8], 4, W), { v: 0, goal: 9 }, 'big miss: drop to what was managed');
  assert.deepEqual(advance('chin', { v: 0, goal: 3 }, [1, 1, 1, 1], 4, W), { v: 0, goal: 3 }, 'cannot go below the easiest');
});

test('steps: light week drops a set, timed one-sided holds get two sides, ids are unique', () => {
  const slots = place(strong, W), full = buildSteps(0, slots, false), light = buildSteps(0, slots, true);
  const sets = (steps, slot) => new Set(steps.filter(s => s.slot === slot).map(s => s.set)).size;
  assert.equal(sets(full, 'pull'), 4);
  assert.equal(sets(light, 'pull'), 3);
  assert.deepEqual(full.filter(s => s.slot === 'side' && s.set === 0).map(s => s.side), ['Left', 'Right']);
  for (const steps of [full, light, testSteps()]) assert.equal(new Set(steps.map(s => s.id)).size, steps.length);
});

test('position in the plan', () => {
  const log = n => Array.from({ length: n }, (_, i) => ({ day: i % 4 }));
  assert.deepEqual(where([]), { day: 0, week: 0, light: false });
  assert.deepEqual(where(log(5)), { day: 1, week: 1, light: false });
  assert.deepEqual(where(log(20)), { day: 0, week: 5, light: true });
  assert.deepEqual(where(log(24)), { day: 0, week: 0, light: false });
});

test('weights and saved data are cleaned', () => {
  assert.deepEqual(parseWeights('12, 8 kg; 7,5 and 12 -0'), [7.5, 8, 12]);
  assert.deepEqual(parseWeights('none'), []);
  assert.equal(parseState('not json'), null);
  assert.equal(parseState('{"a":1}'), null);
  assert.equal(parseState('null'), null);
  const s = { at: 5, voice: true, weights: W, slots: place(strong, W), tests: [{ d: '2026-12-30', ...strong }],
    log: [{ d: '2026-12-30', day: 0, mins: 31, light: false, sets: { pull: { ex: 'weightedPullup', kg: 8, r: [6, 6, 5, 5] } } }],
    active: { day: 1, test: false, light: false, i: 4, t0: 9, sets: { push: { 0: 6 } } } };
  assert.deepEqual(parseState(JSON.stringify(s)), s, 'round trip');
  const bad = parseState(JSON.stringify({ ...s, slots: { pull: { v: 99, goal: '<b>' } }, log: [{ d: '<img>', day: 0 }, { d: '2026-12-30', day: 7 }] }));
  assert.equal(bad.log.length, 0);
  assert.equal(bad.slots.pull.v, 2);
  assert.equal(bad.slots.pull.goal, 1);
});
