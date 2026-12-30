// A jointed 2D figure posed by data. Units are SVG units in a 240 x 210 box; angles are degrees, 0 = right, 90 = up.
const FLOOR = 198, BAR = 16, TORSO = 46, UA = 24, FA = 23, TH = 36, SH = 36;
const rad = Math.PI / 180;
const at = ([x, y], a, d) => [x + d * Math.cos(a * rad), y - d * Math.sin(a * rad)];

// A limb is either [x, y, bend] (reach for a point, elbow or knee to that side) or {u, f} (upper and lower segment angles).
function limb(root, spec, l1, l2) {
  if (!Array.isArray(spec)) { const j = at(root, spec.u, l1); return [root, j, at(j, spec.f, l2)]; }
  const [x, y, bend] = spec, dx = x - root[0], dy = root[1] - y;
  const d = Math.min(l1 + l2 - 0.01, Math.max(Math.abs(l1 - l2) + 0.01, Math.hypot(dx, dy))), base = Math.atan2(dy, dx) / rad;
  const a = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)) / rad;
  return [root, at(root, base + bend * a, l1), at(root, base, d)];
}
const mirror = (spec, cx) => Array.isArray(spec) ? [2 * cx - spec[0], spec[1], -spec[2]] : { u: 180 - spec.u, f: 180 - spec.f };

const p = n => n.toFixed(1);
const line = (...pts) => 'M' + pts.map(q => p(q[0]) + ' ' + p(q[1])).join('L');
const path = (cls, d, w) => `<path class="${cls}" d="${d}" stroke-width="${w}"/>`;
const bell = ([x, y]) => `<g class="kg" transform="translate(${p(x)} ${p(y)})"><path d="M-9 0H9" stroke-width="4"/><path d="M-10-6V6M10-6V6" stroke-width="7"/></g>`;

function draw(o, fig) {
  const front = !!o.sw, back = o.t + 90, belly = o.t - 90, len = o.tl ?? TORSO;
  const hip = o.hip, S = at(hip, o.t, len);
  const s1 = at(S, belly, o.sw ?? 0), s2 = at(S, back, o.sw ?? 0), h1 = at(hip, belly, front ? 7 : 0), h2 = at(hip, back, front ? 7 : 0);
  const arm1 = limb(s1, o.arm, UA, FA), arm2 = limb(s2, o.arm2 ?? (front ? mirror(o.arm, hip[0]) : o.arm), UA, FA);
  const leg1 = limb(h1, o.leg, TH, SH), leg2 = limb(h2, o.leg2 ?? (front ? mirror(o.leg, hip[0]) : o.leg), TH, SH);
  const mid = at(at(hip, o.t, len / 2), back, (o.c ?? 0) * 2);
  const head = at(S, o.t + (o.hd ?? 0), o.nk ?? 16);
  const far = front ? 'b' : 'b far';
  const foot = (leg, a) => path('', line(leg[2], at(leg[2], a, front ? 7 : 11)), 7);
  const legs = (cls, leg, a) => `<g class="${cls}">${path('', line(...leg), 12)}${foot(leg, a)}</g>`;
  const arms = (cls, a) => `<g class="${cls}">${path('', line(...a), 9.5)}</g>`;
  const ft = o.ft ?? 0, ft2 = o.ft2 ?? (front ? 180 - ft : ft);
  const torso = front
    ? `<path class="b full" d="${line(s1, s2, h2, h1)}Z" stroke-width="12"/>`
    : path('b', `M${p(hip[0])} ${p(hip[1])}Q${p(mid[0])} ${p(mid[1])} ${p(S[0])} ${p(S[1])}`, 18);

  // Worked muscles, as strokes laid along the body part.
  const on = (f, off) => at(at(hip, o.t, len * f), back, off + (front ? 0 : 4 * f * (1 - f) * (o.c ?? 0)));
  const both = (f1, f2, x) => line(on(f1, x), on(f2, x)) + line(on(f1, -x), on(f2, -x));
  const seg = (l, i, f1, f2) => { const q = f => [l[i][0] + (l[i + 1][0] - l[i][0]) * f, l[i][1] + (l[i + 1][1] - l[i][1]) * f]; return line(q(f1), q(f2)); };
  const pair = front && fig.kg !== 'hand';
  const M = {
    lats: () => front ? both(.35, .8, 11) : line(on(.4, 5), on(.85, 5)), chest: () => front ? both(.8, .82, 7) : line(on(.68, -5), on(.9, -5)),
    abs: () => front ? line(on(.1, 0), on(.6, 0)) : line(on(.12, -5), on(.58, -5)), side: () => front ? both(.15, .5, 9) : line(on(.12, 0), on(.55, 0)),
    low: () => line(on(.05, 5), on(.42, 5)), upper: () => front ? both(.86, .96, 6) : line(on(.72, 5), on(.96, 5)),
    delt: () => line(s1, at(s1, 0, .1)) + (pair ? line(s2, at(s2, 0, .1)) : ''),
    arm: () => seg(arm1, 0, .3, .8) + (pair ? seg(arm2, 0, .3, .8) : ''), glute: () => line(on(-.02, 3), on(.06, 3)), ham: () => seg(leg1, 0, .3, .85),
  };
  const limbs = m => m === 'arm' || m === 'delt' || m === 'ham';
  const marks = keep => (fig.m ?? []).filter(m => limbs(m) === keep).map(m => path('m', M[m](), m === 'delt' || m === 'glute' ? 9 : 5)).join('');

  const kgAt = fig.kg === 'hand' ? bell(arm1[2]) : fig.kg === 'feet' ? bell([(leg1[2][0] + leg2[2][0]) / 2, leg1[2][1] + 5]) : '';
  const hd = `<circle class="b full" cx="${p(head[0])}" cy="${p(head[1])}" r="9.5"/>`;
  const behind = `<g class="b far">${path('', line(hip, [113, 194]) + line(hip, [127, 194]), 10)}</g>`; // seen head-on, legs point away
  return (o.tl ? behind : legs(far, leg2, ft2)) + arms(far, arm2) + (o.tl ? '' : legs('b', leg1, ft))
    + (o.tl ? '' : hd) + torso + marks(false) + arms('b', arm1) + marks(true) + (o.tl ? hd : '') + kgAt;
}

const lerp = (a, b, f) => typeof a === 'number' ? a + (b - a) * f
  : Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], f))
  : Object.fromEntries(Object.keys(a).map(k => [k, lerp(a[k], b[k] ?? a[k], f)]));

// ---- Poses. q: for each pose, [ms to reach it, ms to hold it].
const body = (ax, ay, th, more) => ({ hip: at([ax, ay], th, TH + SH), t: th, leg: { u: th + 180, f: th + 180 }, ft: -78, ...more }); // straight from ankle to shoulder
const hands = (x, y = FLOOR - 4) => ({ arm: [x, y, -1] });
const chair = [28, 160, 34];

const hang = (y, more) => ({ hip: [120, y + TORSO], t: 90, sw: 14, arm: [150, BAR, -1], leg: { u: -86, f: -92 }, ft: -80, ...more });
const pull = [hang(60.4, { nk: 13 }), hang(31, { nk: 16 })];
const chin = [{ hip: [114, 108.4], t: 88, arm: [122, BAR, -1], leg: { u: -78, f: -96 }, ft: -50 }, { hip: [106, 80], t: 80, arm: [122, BAR, -1], leg: { u: -66, f: -100 }, ft: -50 }];
const hung = (u, f, t, hip) => ({ hip, t, arm: [112, BAR, -1], leg: { u, f }, ft: f + 60 });
const push = [body(42, 188, 18.5, hands(153)), body(42, 188, 3.5, hands(153))];
const decl = [body(46, 151, 1, hands(163)), body(46, 151, -14.5, hands(163))];
const headOn = (x, y, h, more) => ({ hip: [x, y + 6], t: 90, tl: 6, sw: 15, nk: 13, arm: [120 + h, 194, 1], arm2: [120 - h, 194, -1], leg: { u: -90, f: -90 }, ...more });
const supine = (t, hip, arm, leg, more) => ({ hip, t, arm, leg, ft: 60, ...more });
const stand = more => ({ hip: [116, 116], t: 90, leg: [114, 188, 1], ft: 0, ...more });
const front = more => ({ hip: [120, 116], t: 90, sw: 14, leg: { u: -85, f: -90 }, ft: -25, ...more });
const quad = more => ({ hip: [92, 156], t: 6, arm: { u: -88, f: -92 }, arm2: { u: -88, f: -92 }, leg: { u: -90, f: 180 }, leg2: { u: -90, f: 180 }, ft: 180, ft2: 180, ...more });
const sideOn = (th, more) => ({ hip: at([44, 186], th, 72), t: th, sw: 9, arm2: { u: 180 + th, f: 180 + th }, arm: { u: -92, f: -4 }, leg: { u: 180 + th, f: 180 + th }, leg2: { u: 180 + th, f: 180 + th }, ft: 90 + th, ft2: 90 + th, nk: 17, ...more });
const march = (a, b) => stand({ arm: { u: -90, f: -88 }, arm2: { u: -70, f: -40 }, leg: a, leg2: b });
const down = { u: -90, f: -91 }, up = { u: -8, f: -92 };

export const FIG = {
  negPullup: { k: [pull[1], pull[0]], q: [[500, 600], [5000, 500]], m: ['lats', 'arm'], bar: 1 },
  pullup: { k: pull, q: [[1500, 400], [1000, 400]], m: ['lats', 'arm'], bar: 1 },
  weightedPullup: { k: pull, q: [[2000, 400], [1100, 400]], m: ['lats', 'arm'], bar: 1, kg: 'feet' },
  scapPull: { k: [hang(61, { nk: 7 }), hang(58, { nk: 17 })], q: [[1000, 500], [800, 900]], m: ['upper'], bar: 1 },
  chinup: { k: chin, q: [[1500, 400], [1000, 400]], m: ['lats', 'arm'], bar: 1 },
  slowChinup: { k: chin, q: [[3000, 400], [1200, 1200]], m: ['lats', 'arm'], bar: 1 },
  kneeRaise: { k: [hung(-90, -92, 90, [110, 108]), hung(35, -80, 104, [120, 106])], q: [[1300, 400], [800, 300]], m: ['abs'], bar: 1 },
  legRaise: { k: [hung(-90, -91, 90, [110, 108]), hung(8, 5, 104, [120, 106])], q: [[1800, 400], [900, 300]], m: ['abs'], bar: 1 },
  toesToBar: { k: [hung(-90, -91, 90, [110, 108]), hung(98, 96, 132, [134, 96])], q: [[1900, 400], [1100, 300]], m: ['abs', 'lats'], bar: 1 },

  row: { k: [0, 1].map(i => ({ hip: [92, 120], t: 14, arm: i ? [112, 118, -1] : [128, 154, -1], arm2: [154, 151, 1], leg: [86, 188, 1], leg2: [106, 188, 1], ft: 0 })), q: [[1400, 300], [800, 400]], m: ['lats', 'upper'], kg: 'hand', box: [142, 155, 40] },
  yraise: { k: [body(38, 192, 0, { arm: { u: -6, f: -3 }, hip: [110, 189] }), body(38, 192, 9, { arm: { u: 26, f: 26 }, hip: [110, 189], leg: { u: 180, f: 180 } })], q: [[1000, 300], [800, 1000]], m: ['upper', 'low'] },

  pushup: { k: push, q: [[800, 300], [1200, 200]], m: ['chest', 'arm'] },
  decline: { k: decl, q: [[900, 300], [1300, 200]], m: ['chest', 'arm'], box: chair },
  archer: { k: [headOn(120, 158, 44), headOn(135, 180, 44), headOn(120, 158, 44), headOn(105, 180, 44)], q: [[900, 200], [1500, 300], [900, 200], [1500, 300]], m: ['arm', 'delt'] },
  diamond: { k: [headOn(120, 150, 6), headOn(120, 178, 6)], q: [[900, 300], [1300, 200]], m: ['arm'] },
  slowDiamond: { k: [headOn(120, 150, 6), headOn(120, 178, 6)], q: [[700, 300], [3000, 1000]], m: ['arm'] },
  pike: { k: [{ hip: [86, 126], t: -45, arm: [141, 194, -1], leg: [50, 188, 1], ft: -70 }, { hip: [106, 143], t: -50, arm: [141, 194, -1], leg: [50, 188, 1], ft: -70 }], q: [[1000, 300], [1500, 200]], m: ['delt', 'arm'] },
  elevatedPike: { k: [{ hip: [112, 110], t: -80, arm: [126, 194, -1], leg: [52, 150, 1], ft: -70 }, { hip: [122, 133], t: -72, arm: [126, 194, -1], leg: [52, 150, 1], ft: -70 }], q: [[1100, 300], [1600, 200]], m: ['delt', 'arm'], box: chair },
  press: { tall: 1, k: [front({ arm: [144, 64, -1], arm2: [98, 114, 1] }), front({ arm: [137, 25, -1], arm2: [98, 114, 1] })], q: [[1300, 300], [900, 300]], m: ['delt', 'arm'], kg: 'hand' },

  rdl: { tall: 1, k: [stand({ arm: [122, 116, -1] }), { hip: [92, 122], t: 10, arm: [134, 160, -1], leg: [114, 188, 1] }], q: [[1200, 300], [2000, 400]], m: ['low', 'glute', 'ham'], kg: 'hand' },
  hinge: { tall: 1, k: [stand({ arm: [122, 108, 1] }), { hip: [92, 122], t: 14, arm: [100, 124, 1], leg: [114, 188, 1] }], q: [[1200, 300], [1600, 400]], m: ['glute', 'ham'] },
  slrdl: { tall: 1, k: [stand({ arm: [122, 116, -1], leg: { u: -92, f: -94 }, leg2: [118, 188, 1], ft2: 0 }), { hip: [100, 122], t: 6, arm: [146, 162, -1], leg: { u: -176, f: -176 }, leg2: [118, 188, 1], ft: -84, ft2: 0 }], q: [[1300, 300], [1600, 300]], m: ['low', 'glute', 'ham'], kg: 'hand' },
  birdDog: { k: [quad(), quad({ arm2: { u: 4, f: 4 }, leg: { u: -181, f: 179 }, ft: 250 }), quad(), quad({ arm: { u: 4, f: 4 }, leg2: { u: -181, f: 179 }, ft2: 250 })], q: [[700, 100], [900, 1800], [700, 100], [900, 1800]], m: ['low', 'glute'] },
  catCow: { k: [quad({ c: 11, hd: -45 }), quad({ c: -7, hd: 25 })], q: [[1700, 300], [1700, 300]], m: ['low', 'upper'] },

  reverseCrunch: { k: [supine(180, [128, 189], { u: 0, f: 0 }, { u: 92, f: 5 }, { c: 0, hd: 0 }), supine(203, [125, 172], { u: 0, f: 0 }, { u: 132, f: 60 }, { c: 3, hd: -23 })], q: [[1200, 300], [800, 300]], m: ['abs'] },
  vup: { k: [supine(180, [112, 189], { u: 178, f: 178 }, { u: 3, f: 3 }), supine(128, [112, 186], { u: 22, f: 22 }, { u: 48, f: 48 }, { c: 4 })], q: [[1700, 300], [900, 300]], m: ['abs'] },
  bicycle: { k: [[118, 10, 8, 8], [8, 8, 118, 10]].map(([a, b, c, d], i) => supine(155, [118, 187], { u: i ? 62 : 95, f: 212 }, { u: a, f: b }, { arm2: { u: i ? 95 : 62, f: 212 }, leg2: { u: c, f: d }, c: 4 })), q: [[800, 500], [800, 500]], m: ['abs', 'side'] },
  tuckHollow: { k: [0, 1].map(i => supine(158 + i, [118, 188], { u: 4 + i, f: 6 + i }, { u: 108 + i, f: 8 }, { c: 4 })), q: [[1400, 100], [1400, 100]], m: ['abs'] },
  hollow: { k: [0, 1].map(i => supine(164 + i, [112, 189], { u: 160 + i, f: 160 + i }, { u: 13 + i, f: 13 + i }, { c: 4 })), q: [[1400, 100], [1400, 100]], m: ['abs'] },
  hollowRock: { k: [supine(152, [112, 189], { u: 148, f: 148 }, { u: 1, f: 1 }, { c: 4 }), supine(174, [112, 187], { u: 170, f: 170 }, { u: 24, f: 24 }, { c: 4 })], q: [[700, 0], [700, 0]], m: ['abs'] },

  sidePlank: { k: [sideOn(12.5), sideOn(13.3)], q: [[1500, 100], [1500, 100]], m: ['side'] },
  starPlank: { k: [0, 1].map(i => sideOn(12.5 + i, { arm2: { u: 96, f: 96 }, leg2: { u: 152, f: 152 } })), q: [[1500, 100], [1500, 100]], m: ['side', 'glute'] },
  suitcase: { tall: 1, k: [march(down, up), march(down, down), march(up, down), march(down, down)], q: [[450, 250], [450, 50], [450, 250], [450, 50]], m: ['side'], kg: 'hand' },
  plank: { k: [0, 1].map(i => body(42, 188, 9.6 + i * .5, { arm: { u: -90, f: 0 } })), q: [[1500, 100], [1500, 100]], m: ['abs'] },
  longPlank: { k: [0, 1].map(i => body(42, 188, 7 + i * .5, { arm: { u: -48, f: 0 } })), q: [[1500, 100], [1500, 100]], m: ['abs'] },
  armCircles: { tall: 1, k: [front({ arm: { u: -80, f: -80 } }), front({ arm: { u: 280, f: 280 } })], q: [[0, 0], [2600, 0]], m: ['delt'] },
};

const ease = f => (1 - Math.cos(Math.PI * f)) / 2;

function poseAt(fig, ms) {
  const { k, q } = fig, total = q.reduce((sum, [a, b]) => sum + a + b, 0);
  let t = ms % total;
  for (let i = 0; i < k.length; i++) {
    const [move, hold] = q[i];
    if (t < move) return lerp(k.at(i - 1), k[i], ease(t / move));
    if ((t -= move) < hold) return k[i];
    t -= hold;
  }
  return k[0];
}

/** The inside of an SVG for one moment of an exercise. Without ms, the most telling still pose. */
export function frame(id, ms) {
  const fig = FIG[id], o = ms === undefined ? fig.k[id === 'armCircles' ? 0 : 1] : poseAt(fig, ms);
  const props = `<path class="floor" d="M10 201H230" stroke-width="3"/>`
    + (fig.bar ? `<path class="bar" d="M56 ${BAR}H184" stroke-width="5"/>` : '')
    + (fig.box ? `<path class="box" d="M${fig.box[0]} ${fig.box[1] + 2}h${fig.box[2]}M${fig.box[0] + 4} ${fig.box[1]}V199M${fig.box[0] + fig.box[2] - 4} ${fig.box[1]}V199" stroke-width="5"/>` : '');
  return props + draw(id === 'armCircles' && ms === undefined ? { ...o, arm: { u: 20, f: 20 } } : o, fig);
}

export const svg = (id, live, flip) => `<svg class="fig${live ? ' live' : ''}${flip ? ' flip' : ''}" data-ex="${id}" viewBox="${FIG[id].bar || FIG[id].tall ? '0 0 240 210' : '10 92 220 118'}" aria-hidden="true">${frame(id)}</svg>`;

/** One loop drives every .live figure on the page. With reduced motion, poses switch without sweeping. */
export function run() {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const tick = now => {
    for (const el of document.querySelectorAll('svg.live')) {
      const fig = FIG[el.dataset.ex];
      if (calm.matches) { const i = Math.floor(now / 1800) % fig.k.length; if (el.dataset.i !== String(i)) { el.dataset.i = i; el.innerHTML = frame(el.dataset.ex, stopAt(fig, i)); } }
      else el.innerHTML = frame(el.dataset.ex, now - (el.t0 ??= now));
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
// The moment pose i has just been reached.
const stopAt = (fig, i) => fig.q.slice(0, i).reduce((s, [a, b]) => s + a + b, 0) + fig.q[i][0];
