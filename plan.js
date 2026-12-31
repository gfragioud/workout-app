// Training content and rules. No DOM in here, so plan.test.mjs can check it in Node.

// r: target range, in reps or (with hold) seconds. s: seconds one rep takes, both sides if `both`.
// per: do the whole set on each side. both: alternate sides, reps counted per side. kg: needs a dumbbell or kettlebell.
export const EX = {
  negPullup: { n: 'Pull-up negative', m: 'Lats, biceps, grip', r: [3, 6], s: 7,
    do: ['Step up so your chin is over the bar', 'Lower for five seconds, all the way to straight arms', 'Step back up. Do not pull'],
    no: ['Dropping through the last half, which is hard on the elbows'] },
  pullup: { n: 'Pull-up', m: 'Lats, upper back, biceps', r: [5, 10], s: 3.5,
    do: ['Pull your shoulder blades down first, then bend your arms', 'Drive your elbows toward your ribs', 'Chin over the bar, then lower to straight arms'],
    no: ['Kicking or swinging to finish a rep', 'Stopping short of straight arms at the bottom'] },
  weightedPullup: { n: 'Weighted pull-up', m: 'Lats, upper back, biceps', r: [4, 8], s: 4, kg: 1,
    do: ['Grip the dumbbell between your feet and cross your ankles', 'Brace your abs so the weight does not swing', 'Lower for two seconds, then step down onto a chair'],
    no: ['Dropping the dumbbell from height. Keep a chair beside you', 'Cutting the range to move more weight'] },
  // Chin-ups and diamond push-ups left the plan; they stay here so older sessions still show in the log.
  chinup: { n: 'Chin-up', m: 'Lats, biceps', r: [6, 12], s: 3.5,
    do: ['Palms face you, hands shoulder-width apart', 'Lead with your chest toward the bar', 'Lower under control to straight arms'],
    no: ['Shrugging your shoulders to your ears at the top'] },
  slowChinup: { n: 'Slow chin-up', m: 'Lats, biceps', r: [5, 10], s: 6,
    do: ['Pull up at normal speed', 'Pause for one second with your chin over the bar', 'Lower for a count of three'],
    no: ['Speeding up the lowering as you tire. End the set there'] },
  row: { n: 'One-arm row', m: 'Mid back, lats, rear shoulder', r: [8, 12], s: 2.8, per: 1, kg: 1,
    do: ['Support yourself on a chair, back flat like a table', 'Pull the weight toward your hip, not your chest', 'Let your shoulder blade slide forward at the bottom'],
    no: ['Twisting your torso to heave the weight up'] },
  yraise: { n: 'Prone Y raise', m: 'Lower traps, rear shoulder, spinal erectors', r: [10, 15], s: 3,
    do: ['Lie face down, arms in a Y, thumbs up', 'Lift your arms and chest a little, hold one second', 'Keep your feet on the floor'],
    no: ['Lifting the legs too. That squeezes the lower back for no extra benefit'] },
  kneeRaise: { n: 'Hanging knee raise', m: 'Abs, hip flexors, grip', r: [8, 15], s: 2.5,
    do: ['Hang with your shoulders pulled down', 'Bring your knees up, then curl your hips toward your ribs', 'Lower slowly so you do not swing'],
    no: ['Lifting only the thighs. The hip curl is the abs part'] },
  legRaise: { n: 'Hanging leg raise', m: 'Abs, hip flexors, grip', r: [6, 12], s: 3,
    do: ['Hang still, legs almost straight', 'Raise your legs to hip height or higher and tuck your hips', 'Take two seconds to lower'],
    no: ['Using a swing to get the next rep started'] },
  toesToBar: { n: 'Toes to bar', m: 'Abs, lats, hip flexors', r: [5, 10], s: 3.5,
    do: ['Press down on the bar with straight arms', 'Lift your legs until your toes reach the bar', 'Lower slowly to a dead stop'],
    no: ['Kipping. One clean rep beats three swung ones'] },
  reverseCrunch: { n: 'Reverse crunch', m: 'Lower abs', r: [12, 20], s: 2.5,
    do: ['Lie on your back, thighs vertical, knees bent', 'Curl your hips off the floor toward your ribs', 'Lower until your lower back is flat again'],
    no: ['Throwing the legs. The hips should lift, not swing'] },
  vup: { n: 'V-up', m: 'Whole abs, hip flexors', r: [8, 15], s: 3,
    do: ['Start long, lower back pressed to the floor', 'Fold up and reach your hands toward your shins', 'Unroll slowly'],
    no: ['Letting your lower back arch at the bottom. Bend your knees if it does'] },
  bicycle: { n: 'Slow bicycle crunch', m: 'Obliques, abs', r: [10, 20], s: 2.6, both: 1,
    do: ['Lift your shoulder blades and keep them up', 'Turn your ribs toward the bent knee, not just your elbow', 'One second per side'],
    no: ['Pulling on your neck. Fingertips only'] },
  sidePlank: { n: 'Side plank', m: 'Obliques, side of the lower back', r: [25, 45], hold: 1, per: 1,
    do: ['Elbow under your shoulder, feet stacked', 'Lift your hips until your body is one straight line', 'Breathe behind the brace'],
    no: ['Letting the hips sag or roll backward'] },
  starPlank: { n: 'Star side plank', m: 'Obliques, glutes, hips', r: [15, 35], hold: 1, per: 1,
    do: ['Set a solid side plank first', 'Lift the top leg to hip height or above', 'Keep both hips facing forward'],
    no: ['Bending at the waist to get the leg higher'] },
  pushup: { n: 'Push-up', m: 'Chest, triceps, front shoulder', r: [8, 20], s: 2.5,
    do: ['Hands just outside your shoulders', 'Elbows about 45 degrees from your body', 'Chest close to the floor, body in one line'],
    no: ['Sagging hips or a reaching neck'] },
  decline: { n: 'Decline push-up', m: 'Upper chest, front shoulder, triceps', r: [8, 20], s: 2.7,
    do: ['Feet on a stable chair against a wall', 'Squeeze your glutes so your back stays flat', 'Lower until your nose is just off the floor'],
    no: ['Letting the lower back arch as you tire'] },
  archer: { n: 'Archer push-up', m: 'Chest, triceps, front shoulder', r: [5, 10], s: 6, both: 1,
    do: ['Take a very wide hand position', 'Lower toward one hand and let the other arm go straight', 'Push back to the middle, then switch sides'],
    no: ['Forcing depth through a sore elbow. Go only as low as you control'] },
  diamond: { n: 'Diamond push-up', m: 'Triceps, inner chest', r: [8, 20], s: 2.7,
    do: ['Hands close together under your chest', 'Keep your elbows near your ribs', 'Lock out fully at the top'],
    no: ['Hands so close that your wrists hurt. A fist of space is fine'] },
  slowDiamond: { n: 'Slow diamond push-up', m: 'Triceps, inner chest', r: [6, 12], s: 6,
    do: ['Lower for a count of three', 'Hold one second just off the floor', 'Push up fast'],
    no: ['Resting on the floor during the pause'] },
  pike: { n: 'Pike push-up', m: 'Shoulders, triceps', r: [6, 12], s: 3,
    do: ['Hips high, body in an upside-down V', 'Lower your head to a point in front of your hands', 'Push the floor away and shrug at the top'],
    no: ['Lowering straight down between your hands. Head goes forward'] },
  elevatedPike: { n: 'Elevated pike push-up', m: 'Shoulders, triceps', r: [5, 12], s: 3.2,
    do: ['Feet on a stable chair against a wall, hips above your shoulders', 'Lower your head to a point in front of your hands', 'Stop just before your head touches'],
    no: ['Dropping quickly. Your neck is under you, so stay in control'] },
  press: { n: 'One-arm overhead press', m: 'Shoulders, triceps, obliques', r: [6, 12], s: 2.8, per: 1, kg: 1,
    do: ['Stand tall, squeeze your glutes', 'Press up until your upper arm is by your ear', 'Resist leaning away from the weight'],
    no: ['Arching your lower back to finish the press'] },
  rdl: { n: 'Romanian deadlift', m: 'Lower back, glutes, hamstrings', r: [8, 12], s: 4, kg: 1,
    do: ['Soft knees, push your hips straight back', 'Keep the weight close to your legs and your back flat', 'Stop when your hamstrings are tight, then stand tall'],
    no: ['Rounding the lower back to reach lower', 'Leaning back at the top'] },
  slrdl: { n: 'Single-leg deadlift', m: 'Lower back, glutes, hamstrings', r: [6, 10], s: 3.5, per: 1, kg: 1,
    do: ['Hold the weight on the side of the lifted leg', 'Hinge as one line from head to heel', 'Keep both hips facing the floor. Touch a wall if you need to'],
    no: ['Opening the hip to the side as the leg lifts'] },
  birdDog: { n: 'Bird dog', m: 'Lower back, glutes, deep core', r: [5, 8], s: 7, both: 1,
    do: ['On hands and knees, back flat', 'Reach the opposite arm and leg and hold three seconds', 'Move so slowly that a cup on your back would not spill'],
    no: ['Lifting the leg so high that your back arches'] },
  tuckHollow: { n: 'Tuck hollow hold', m: 'Abs', r: [20, 40], hold: 1,
    do: ['Press your lower back into the floor', 'Lift your shoulder blades, knees over hips', 'Reach your hands past your hips'],
    no: ['Holding your breath'] },
  hollow: { n: 'Hollow hold', m: 'Abs, hip flexors', r: [20, 45], hold: 1,
    do: ['Press your lower back into the floor and keep it there', 'Legs straight and low, arms by your ears', 'Raise your legs a little if your back lifts'],
    no: ['A gap under your lower back. That ends the set'] },
  hollowRock: { n: 'Hollow rock', m: 'Abs, hip flexors', r: [20, 45], hold: 1,
    do: ['Set a perfect hollow hold first', 'Rock from your shoulders to your hips', 'Keep the same shape the whole time'],
    no: ['Kicking the legs to make it rock'] },
  suitcase: { n: 'Suitcase march', m: 'Obliques, side of the lower back, grip', r: [30, 45], hold: 1, per: 1, kg: 1,
    do: ['Hold one weight at your side and stand tall', 'March on the spot, knees to hip height', 'Stay upright as if you held nothing'],
    no: ['Leaning away from the weight'] },
  plank: { n: 'Plank', m: 'Abs, deep core', r: [30, 60], hold: 1,
    do: ['Elbows under your shoulders', 'Tuck your hips and squeeze your glutes', 'Pull your elbows toward your toes without moving'],
    no: ['Hips sagging or piking up'] },
  longPlank: { n: 'Long-lever plank', m: 'Abs, deep core', r: [20, 45], hold: 1,
    do: ['Elbows a hand-length in front of your shoulders', 'Tuck your hips hard', 'Stop as soon as your back starts to sag'],
    no: ['Chasing time with a sagging back'] },
  // Warm-up only
  catCow: { n: 'Cat-cow', m: 'Spine', hold: 1, do: ['Round up, then gently arch', 'Move with your breath'], no: [] },
  armCircles: { n: 'Arm circles', m: 'Shoulders', hold: 1, do: ['Big slow circles', 'Change direction halfway'], no: [] },
  scapPull: { n: 'Shoulder-blade pull', m: 'Lower traps, grip', hold: 1, do: ['Check that your bar is secure', 'Hang with straight arms and pull your shoulders down'], no: [] },
  hinge: { n: 'Hip hinge', m: 'Hips, hamstrings', hold: 1, do: ['Hands on hips, push them back', 'Keep your back flat'], no: [] },
};

// Each slot is one job in the plan; its list runs from easier to harder.
// back: only the first set aims for the full target, later sets for this share of it. r: overrides the exercise's own range.
export const SLOTS = {
  pull: { n: 'Pull-up strength', list: ['negPullup', 'pullup', 'weightedPullup'] },
  chin: { n: 'Pull-ups toward 25', list: ['negPullup', 'pullup'] },
  row: { n: 'Rows', list: ['row'] },
  yraise: { n: 'Upper back', list: ['yraise'] },
  push: { n: 'Push-up strength', list: ['pushup', 'decline', 'archer'] },
  pushvol: { n: 'Push-ups toward 100', list: ['pushup'], r: [5, 100], back: 0.5 },
  pike: { n: 'Shoulder push-up', list: ['pike', 'elevatedPike'] },
  press: { n: 'Overhead press', list: ['press'] },
  hang: { n: 'Hanging abs', list: ['kneeRaise', 'legRaise', 'toesToBar'] },
  curl: { n: 'Floor abs', list: ['reverseCrunch', 'vup'] },
  bicycle: { n: 'Rotation', list: ['bicycle'] },
  hollow: { n: 'Hollow body', list: ['tuckHollow', 'hollow', 'hollowRock'] },
  plank: { n: 'Plank', list: ['plank', 'longPlank'] },
  side: { n: 'Side core', list: ['sidePlank', 'starPlank'] },
  suitcase: { n: 'Loaded side core', list: ['suitcase'] },
  rdl: { n: 'Hip hinge', list: ['rdl'] },
  slrdl: { n: 'One-leg hinge', list: ['slrdl'] },
  birdDog: { n: 'Lower-back control', list: ['birdDog'] },
};

// Pull and push days alternate, so the same muscles never work on consecutive days.
// Blocks pair moves that do not compete, so one rests while the other works.
export const DAYS = [
  { n: 'Pull and abs', f: 'Strength', warm: ['catCow', 'armCircles', 'scapPull'], ramp: 'pullup',
    blocks: [[4, 60, ['pull', 'curl']], [3, 45, ['row', 'side']], [2, 40, ['yraise', 'hang']]] },
  { n: 'Push and lower back', f: 'Strength', warm: ['catCow', 'armCircles', 'hinge'], ramp: 'pushup',
    blocks: [[4, 60, ['push', 'rdl']], [3, 45, ['pike', 'birdDog']], [2, 30, ['hollow', 'suitcase']]] },
  { n: 'Pull and abs', f: 'Volume', warm: ['catCow', 'armCircles', 'scapPull'], ramp: 'pullup',
    blocks: [[5, 60, ['chin', 'bicycle']], [2, 45, ['row', 'hang']], [2, 40, ['yraise', 'side']]] },
  { n: 'Push and lower back', f: 'Volume', warm: ['catCow', 'armCircles', 'hinge'], ramp: 'pushup',
    blocks: [[4, 60, ['pushvol', 'slrdl']], [2, 45, ['press', 'birdDog']], [2, 30, ['plank', 'suitcase']]] },
];

export const WEEKS = 6; // five building weeks, then a light one
export const GOALS = { pull: 25, push: 100 };
export const TESTS = { pull: 'pullup', push: 'pushup', legs: 'legRaise' };

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

export const exOf = (slot, st) => SLOTS[slot].list[st.v];
export const range = (slot, v) => SLOTS[slot].r ?? EX[SLOTS[slot].list[v]].r;
/** Target for the later sets of a slot. Light weeks use it for every set. */
export const backGoal = (slot, st) => Math.round(st.goal * (SLOTS[slot].back ?? 1));

/** Fresh state for a slot at ladder position v. */
export function start(slot, v, weights) {
  const ex = EX[SLOTS[slot].list[v]];
  return { v, goal: range(slot, v)[0], ...(ex.kg && { kg: weights[0] }) };
}

/** Starting point for every slot, from tested maxes. */
export function place({ pull, push, legs }, weights) {
  const v = {
    pull: pull < 5 ? 0 : pull < 10 ? 1 : 2, chin: pull < 5 ? 0 : 1,
    push: push < 20 ? 0 : push < 35 ? 1 : 2, pike: push < 30 ? 0 : 1,
    hang: legs < 5 ? 0 : legs < 12 ? 1 : 2, hollow: legs < 5 ? 0 : 1, plank: push < 35 ? 0 : 1,
  };
  const slots = Object.fromEntries(Object.keys(SLOTS).map(k => [k, start(k, v[k] ?? 0, weights)]));
  // For the tested moves themselves, about 60% of max can be repeated over several sets, and 85% done once.
  const from = { pullup: pull, pushup: push, legRaise: legs };
  for (const [k, st] of Object.entries(slots)) {
    const id = exOf(k, st);
    if (from[id]) st.goal = clamp(Math.round(from[id] * (SLOTS[k].back ? 0.85 : 0.6)), ...range(k, st.v));
  }
  return slots;
}

/** Next session's target for a slot, given the reps or seconds done in each set. */
export function advance(slot, st, sets, planned, weights) {
  if (sets.length < planned) return st;
  if (SLOTS[slot].back) sets = sets.slice(0, 1); // the long set decides
  const ex = EX[exOf(slot, st)], [min, max] = range(slot, st.v);
  const step = ex.hold ? 5 : max >= 20 ? 2 : 1;
  const low = Math.min(...sets), avg = sets.reduce((a, b) => a + b, 0) / sets.length;
  if (low >= st.goal) {
    if (low < max) return { ...st, goal: Math.min(low + step, max) };
    const heavier = ex.kg && weights.find(w => w > st.kg);
    if (heavier) return { ...st, kg: heavier, goal: min };
    if (st.v < SLOTS[slot].list.length - 1) return start(slot, st.v + 1, weights);
    return { ...st, goal: Math.min(low + step, max * 2) }; // nothing harder left: add reps
  }
  if (avg >= st.goal * 0.8) return st;
  if (st.goal > min) return { ...st, goal: clamp(Math.round(avg), min, st.goal - step) };
  const lighter = ex.kg && weights.findLast(w => w < st.kg);
  if (lighter) return { ...st, kg: lighter, goal: min };
  return st.v ? start(slot, st.v - 1, weights) : st;
}

const work = (id, ex, more) => ({ k: 'work', id, ex, ...more });
const rest = (id, secs, more) => ({ k: 'rest', id, secs, ...more });

const warmup = (moves) => moves.flatMap((ex, i) => [
  rest(`w${i}r`, 6), work(`w${i}`, ex, { goal: 30, note: 'Warm-up' }),
]);

/** A session as a flat list of steps. Ids stay stable when a slot switches exercise. */
export function buildSteps(day, slots, light) {
  const { warm, ramp, blocks } = DAYS[day];
  const steps = warmup(warm);
  if (slots.pull.v > 0 || ramp !== 'pullup')
    steps.push(rest('rampr', 10), work('ramp', ramp, { goal: ramp === 'pullup' ? 3 : 8, note: 'Warm-up, easy reps' }));
  blocks.forEach(([rounds, secs, pair], b) => {
    const sets = light ? rounds - 1 : rounds;
    for (let set = 0; set < sets; set++) for (const slot of pair) {
      const id = `${b}.${set}.${slot}`, ex = exOf(slot, slots[slot]);
      const long = !!SLOTS[slot].back && !set && !light;
      const step = { slot, set, sets, long, goal: set || light ? backGoal(slot, slots[slot]) : slots[slot].goal };
      steps.push(rest(id + 'r', secs));
      if (EX[ex].hold && EX[ex].per)
        steps.push(work(id, ex, { ...step, side: 'Left' }), rest(id + 's', 6, { note: 'Switch sides' }), work(id + 'R', ex, { ...step, side: 'Right' }));
      else steps.push(work(id, ex, step));
    }
  });
  return steps;
}

export function testSteps() {
  return [
    ...warmup(['catCow', 'armCircles', 'scapPull']),
    rest('t0', 60), work('pull', 'pullup', { test: 'pull', goal: 0, note: 'Max test' }),
    rest('t1', 180), work('push', 'pushup', { test: 'push', goal: 0, note: 'Max test' }),
    rest('t2', 180), work('legs', 'legRaise', { test: 'legs', goal: 0, note: 'Max test' }),
  ];
}

/** Estimated session length in minutes. */
export function minutes(steps) {
  const secs = steps.reduce((sum, s) => {
    if (s.k === 'rest') return sum + s.secs;
    const ex = EX[s.ex];
    return sum + (ex.hold ? s.goal : (s.goal || 12) * ex.s * (ex.per ? 2 : 1) + 5); // 5 s to get into position
  }, 0);
  return Math.round(secs / 60);
}

/** Position in the plan: which session is next and which week it falls in. */
export function where(log) {
  const last = log.at(-1), week = Math.floor(log.length / DAYS.length) % WEEKS;
  return { day: last ? (last.day + 1) % DAYS.length : 0, week, light: week === WEEKS - 1 };
}

/** Most reps ever done in one set of a tested move, from tests and logged sessions. */
export const best = ({ tests, log }, key) => Math.max(0, ...tests.map(t => t[key]),
  ...log.flatMap(e => Object.values(e.sets).flatMap(s => s.ex === TESTS[key] ? s.r : [])));

export const parseWeights = text => [...new Set((String(text).match(/\d+(?:[.,]\d+)?/g) ?? [])
  .map(n => +n.replace(',', '.')).filter(n => n > 0 && n <= 100))].sort((a, b) => a - b);

/** Rebuild state from saved or pasted JSON, keeping only values the app understands. Null if it is not ours. */
export function parseState(json) {
  try {
    const raw = JSON.parse(json);
    if (!Array.isArray(raw.log) || !Array.isArray(raw.weights)) return null;
    const num = (n, lo = 0, hi = 1000) => Number.isFinite(+n) ? clamp(+n, lo, hi) : lo;
    const isDate = d => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d);
    const setsOf = o => Object.fromEntries(Object.entries(o ?? {}).filter(([k]) => SLOTS[k]).map(([k, v]) =>
      [k, { ex: EX[v.ex] ? v.ex : SLOTS[k].list[0], ...(v.kg && { kg: num(v.kg) }), r: Array.from(v.r ?? [], n => num(n)) }]));
    const weights = parseWeights(raw.weights.join(' '));
    const tests = (raw.tests ?? []).filter(t => isDate(t.d)).map(t => ({ d: t.d, pull: num(t.pull), push: num(t.push), legs: num(t.legs) }));
    const placed = weights.length && tests.length ? place(tests.at(-1), weights) : null;
    const slots = raw.slots && weights.length ? Object.fromEntries(Object.keys(SLOTS).map(k => {
      const s = raw.slots[k];
      if (placed && !(s?.v < SLOTS[k].list.length)) return [k, placed[k]]; // that version left the plan: start from the last max test
      const v = Math.round(num(s?.v, 0, SLOTS[k].list.length - 1)), base = start(k, v, weights);
      return [k, s ? { ...base, goal: Math.round(num(s.goal, 1, 300)), ...(base.kg && s.kg && { kg: num(s.kg, 1, 100) }) } : base];
    })) : null;
    return {
      at: num(raw.at, 0, Infinity), voice: raw.voice !== false, weights, slots,
      tests,
      log: raw.log.filter(e => isDate(e.d) && DAYS[e.day]).map(e => ({ d: e.d, day: +e.day, mins: num(e.mins), light: !!e.light, sets: setsOf(e.sets) })),
      active: raw.active && (raw.active.test || DAYS[raw.active.day]) ? {
        day: +raw.active.day || 0, test: !!raw.active.test, light: !!raw.active.light, i: Math.round(num(raw.active.i)), t0: num(raw.active.t0, 0, Infinity),
        sets: Object.fromEntries(Object.entries(raw.active.sets ?? {}).filter(([k]) => SLOTS[k] || TESTS[k]).map(([k, v]) =>
          [k, Object.fromEntries(Object.entries(v ?? {}).map(([i, n]) => [Math.round(num(i, 0, 9)), num(n)]))])),
      } : null,
    };
  } catch { return null; }
}
