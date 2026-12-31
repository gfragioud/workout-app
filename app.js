import { EX, SLOTS, DAYS, WEEKS, TESTS, GOALS, exOf, range, backGoal, best, start, place, advance, buildSteps, testSteps, minutes, where, parseWeights, parseState } from './plan.js';
import { svg, run } from './figure.js';

const KEY = 'bar-and-floor';
const $ = s => document.querySelector(s);
const app = $('#app'), tabs = $('#tabs'), dlg = $('#dlg');
const today = () => new Date().toLocaleDateString('sv'); // local date as YYYY-MM-DD
const niceDate = d => new Date(d + 'T12:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const daysSince = d => Math.round((new Date(today() + 'T12:00') - new Date(d + 'T12:00')) / 864e5);

// ---- Saving

const blank = () => ({ at: 0, voice: true, weights: [], slots: null, tests: [], log: [], active: null });
let S = blank(), canSave = true, push = () => {}, tts = null, loading = !!window.claude?.use;
try { S = parseState(localStorage.getItem(KEY)) ?? S; } catch { canSave = false; }

function store() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); canSave = true; } catch { canSave = false; }
}
function save() { S.at = Date.now(); store(); push(); }

// Opened as a Claude artifact, the page also gets private storage that outlives the browser's. Elsewhere this does nothing.
async function connect() {
  const claude = window.claude;
  if (!claude?.use) return;
  const done = () => { if (loading) { loading = false; if (!P) render(); } };
  setTimeout(done, 10000);
  claude.use('tts').then(t => { tts = t; }).catch(() => {});
  try {
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
    if (!db || !user) return;
    const doc = db.doc(`data/users/${await user.id()}/state`);
    const snap = await doc.get();
    if (snap.metadata?.fromCache) return; // not a real answer, so never overwrite what may be there
    const saved = snap.exists ? parseState(snap.data().json) : null;
    if (snap.exists && !saved) return;
    // More sessions wins, so setting up again on a new phone cannot replace your history.
    if (saved && (saved.log.length - S.log.length || saved.at - S.at) > 0) { S = saved; P = null; store(); render(); }
    let busy = false, again = false;
    // shortcut: all state sits in one document, split the log out if it ever nears the size limit (years of sessions)
    push = async () => {
      if (busy) { again = true; return; }
      busy = true;
      try { await doc.set({ json: JSON.stringify(S) }); } catch { /* the browser copy still has it; the next save retries */ }
      busy = false;
      if (again) { again = false; push(); }
    };
    if (S.at > (saved?.at ?? 0)) push();
  } catch { /* stay on browser storage */ } finally { done(); }
}

// ---- Sound, voice, screen

let audio;
function beep(freq, secs = 0.12) {
  if (!S.voice || !audio) return;
  const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.25, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + secs);
  o.connect(g).connect(audio.destination);
  o.start(t); o.stop(t + secs);
}
function say(text) {
  if (!S.voice) return;
  if ('speechSynthesis' in window) {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    speechSynthesis.speak(u);
  } else tts?.speak(text, { language: 'en' }).catch(() => {});
}
let lock, sleepy = false;
async function stayAwake() {
  try { lock = await navigator.wakeLock.request('screen'); sleepy = false; } catch { sleepy = true; if (P?.i === 0) render(); }
}
document.addEventListener('visibilitychange', () => { if (P && document.visibilityState === 'visible') stayAwake(); });

// ---- Wording

const goalText = (id, goal, kg) => {
  const ex = EX[id];
  return `${goal} ${ex.hold ? 'seconds' : 'reps'}${ex.per || ex.both ? ' per side' : ''}${ex.kg && kg ? `, ${kg} kg` : ''}`;
};
const slotText = k => {
  const st = S.slots[k], text = goalText(exOf(k, st), st.goal, st.kg);
  return SLOTS[k].back ? `${text} or more, then sets of ${backGoal(k, st)}` : text;
};
const LONG = 'One long set. Stop with one or two clean reps left';
const kgOf = step => step.slot && S.slots[step.slot].kg;
const cap = s => s[0].toUpperCase() + s.slice(1);
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

// ---- Workout player

let P = null; // { steps, i, dur, end, left, paused, n }

function begin(active) {
  audio ??= window.AudioContext && new AudioContext();
  audio?.resume();
  stayAwake();
  S.active = active;
  P = { steps: active.test ? testSteps() : buildSteps(active.day, S.slots, active.light) };
  enter(Math.min(active.i, P.steps.length));
}

function enter(i) {
  if (i >= P.steps.length) return finish();
  const step = P.steps[i], ex = EX[step.ex];
  P.i = S.active.i = i;
  P.paused = false;
  P.dur = 1000 * (step.k === 'rest' ? step.secs : ex.hold ? step.goal : 0);
  P.end = Date.now() + P.dur;
  P.shown = null;
  P.n = S.active.sets[step.test ?? step.slot]?.[step.set ?? 0] ?? step.goal;
  save();
  render();
  if (step.k === 'rest') {
    const next = P.steps[i + 1];
    say(step.note ?? `${step.secs > 10 ? 'Rest. ' : ''}Next, ${EX[next.ex].n}${next.slot ? ', ' + goalText(next.ex, next.goal, kgOf(next)).replace(' kg', ' kilos') : ''}`);
  } else {
    beep(880, 0.4);
    if (step.test) say('As many clean reps as you can. Stop when your form breaks.');
    else if (step.long) say(LONG);
    else say(ex.hold && step.slot && step.side ? `${step.side} side. Go` : ex.do[(step.set ?? 0) % ex.do.length]);
  }
}

const left = () => P.paused ? P.left : P.end - Date.now();

function tick() {
  if (!P || P.paused || !P.dur) return;
  const ms = left(), secs = Math.max(0, Math.ceil(ms / 1000)), step = P.steps[P.i];
  if (ms <= 0) return step.k === 'rest' ? enter(P.i + 1) : complete();
  if (secs !== P.shown) {
    P.shown = secs;
    $('#clock').textContent = secs;
    if (secs <= 3) beep(560);
    if (step.k === 'work' && P.dur >= 30000 && secs === Math.round(P.dur / 2000)) say('Halfway');
  }
  $('#fill').style.transform = `scaleY(${1 - ms / P.dur})`;
}

function complete() {
  const step = P.steps[P.i], ex = EX[step.ex], key = step.test ?? step.slot;
  if (key) {
    const sets = S.active.sets[key] ??= {}, set = step.set ?? 0;
    const v = ex.hold ? Math.round((P.dur - Math.max(0, left())) / 1000) : P.n;
    sets[set] = step.side === 'Right' && sets[set] != null ? Math.min(sets[set], v) : v; // the weaker side counts
  }
  navigator.vibrate?.(80);
  enter(P.i + 1);
}

function changeText(slot, was, now) {
  const name = EX[exOf(slot, now)].n;
  if (now.v !== was.v) return [name, now.v > was.v ? 'New, harder version' : 'Easier version to rebuild'];
  if (now.kg !== was.kg) return [name, `${now.kg} kg next time, was ${was.kg} kg`];
  return [name, `${now.goal} ${EX[exOf(slot, now)].hold ? 'seconds' : 'reps'} next time, was ${was.goal}`];
}

function finish() {
  const a = S.active;
  lock?.release().catch(() => {});
  if (a.test) { a.i = P.steps.length; P = null; save(); view = 'setup'; return render(); }
  const planned = Object.fromEntries(P.steps.filter(s => s.slot).map(s => [s.slot, s.sets]));
  const done = {}, changes = [];
  for (const slot in planned) {
    const r = Object.values(a.sets[slot] ?? {}), st = S.slots[slot];
    if (!r.length) continue;
    done[slot] = { ex: exOf(slot, st), ...(st.kg && { kg: st.kg }), r };
    if (a.light) continue;
    const next = advance(slot, st, r, planned[slot], S.weights);
    if (next !== st) changes.push(changeText(slot, st, next));
    S.slots[slot] = next;
  }
  P = null;
  S.active = null;
  // Capped, because a session resumed the next day would otherwise count the night.
  const mins = Math.min(90, Math.max(1, Math.round((Date.now() - a.t0) / 60000)));
  if (Object.keys(done).length) {
    S.log.push({ d: today(), day: a.day, mins, light: a.light, sets: done });
    say('Session done. Good work.');
    view = 'done';
    summary = { mins, changes, sets: Object.values(done).reduce((n, s) => n + s.r.length, 0), light: a.light };
  } else view = 'today';
  pick = null;
  save();
  render();
}

// ---- Screens

let view = 'today', pick = null, summary = null, message = '';

function playerView() {
  const step = P.steps[P.i], resting = step.k === 'rest', show = resting ? P.steps[P.i + 1] : step, ex = EX[show.ex], kg = kgOf(show);
  const timed = P.dur > 0, big = timed ? Math.max(0, Math.ceil(left() / 1000)) : '';
  const first = !resting && show.slot && ex.kg && !S.log.some(e => e.sets[show.slot]);
  const heading = resting ? (step.note ?? (step.secs > 10 ? 'Rest' : 'Get ready')) : ex.n;
  const line = resting ? `Next: ${ex.n}${show.side ? `, ${show.side.toLowerCase()} side` : ''}`
    : show.note ?? `Set ${show.set + 1} of ${show.sets}${show.side ? `, ${show.side.toLowerCase()} side` : ''}`;
  const target = show.test ? 'As many clean reps as you can' : show.slot || !ex.hold ? cap(goalText(show.ex, show.goal, kg)) + (show.long ? ' or more' : '') : `${show.goal} seconds`;
  return `<section class="player ${resting ? 'rest' : 'work'}">
    <div id="fill"></div>
    <header>
      <button data-act="quit" class="plain">End</button>
      <progress max="${P.steps.length}" value="${P.i}" aria-label="Session progress"></progress>
      <button data-act="voice" class="plain" aria-pressed="${S.voice}">Sound ${S.voice ? 'on' : 'off'}</button>
    </header>
    <div class="stage">${svg(show.ex, true, show.side === 'Right')}</div>
    <div class="info">
      ${resting ? `<h1>${heading}</h1><p>${line}</p>` : `<p>${line}</p><h1>${heading}</h1>`}
      <p class="cue">${resting ? target : step.test ? 'Stop when your form breaks.' : step.long ? LONG + '.' : ex.do[(show.set ?? 0) % ex.do.length] + '.'}</p>
      ${sleepy && P.i === 0 ? '<p class="cue">This phone may dim the screen during sets. Raise its screen timeout in Settings.</p>' : ''}
      ${timed ? `<div class="clock" id="clock" role="timer">${big}</div>` : `
        <div class="count">
          <button data-act="less" aria-label="One rep fewer">−</button>
          <input id="reps" type="number" inputmode="numeric" min="0" max="999" value="${P.n}" aria-label="Reps done">
          <button data-act="more" aria-label="One rep more">+</button>
        </div>
        <p class="cue">${step.test ? 'Enter the reps you managed.' : `Goal: ${goalText(show.ex, show.goal)}${show.long ? ' or more' : ''}. Change it if you did more or fewer.`}</p>`}
      ${ex.kg && show.slot ? `<label class="kgs">Weight <select id="kg" data-slot="${show.slot}">${S.weights.map(w => `<option${w === kg ? ' selected' : ''} value="${w}">${w} kg</option>`).join('')}</select></label>` : ''}
      ${first ? `<p class="cue">First time: pick a weight you could lift about ${show.goal + 4} times.</p>` : ''}
    </div>
    <footer>
      <button data-act="back"${P.i ? '' : ' disabled'}>Back</button>
      <button data-act="how" data-ex="${show.ex}" data-slot="${show.slot ?? ''}">How to</button>
      ${timed ? `<button data-act="pause">${P.paused ? 'Resume' : 'Pause'}</button>` : '<button data-act="skip">Skip</button>'}
      ${resting ? '<button data-act="add">+15 s</button><button data-act="next" class="main">Start now</button>'
        : timed ? '<button data-act="skip">Skip</button><button data-act="complete" class="main">Stop here</button>'
        : '<button data-act="complete" class="main">Done</button>'}
    </footer>
  </section>`;
}

const row = (id, slot, text) => `<button class="move" data-act="how" data-ex="${id}" data-slot="${slot ?? ''}">${svg(id)}<span><b>${EX[id].n}</b><small>${text}</small></span></button>`;

function todayView() {
  const w = where(S.log), day = pick ?? w.day, d = DAYS[day], last = S.log.at(-1), test = S.tests.at(-1);
  const steps = buildSteps(day, S.slots, w.light), hero = exOf(d.blocks[0][2][0], S.slots[d.blocks[0][2][0]]);
  const trained = last?.d === today(), gap = last ? daysSince(last.d) : 0, inWeek = S.log.length % DAYS.length;
  const retest = last && test?.d < last.d && (S.log.length % (DAYS.length * WEEKS) === 0 || gap >= 21);
  return `<section class="hero">
    <div class="stage">${svg(hero, true)}</div>
    <div class="info">
      <p>Week ${w.week + 1} of ${WEEKS}${w.light ? ', light week' : ''}</p>
      <h1>${d.n}</h1>
      <p>${d.f} session, about ${minutes(steps)} minutes</p>
      <div class="dots" role="img" aria-label="${inWeek} of ${DAYS.length} sessions done this week">${DAYS.map((_, i) => `<i${i < inWeek ? ' class="on"' : ''}></i>`).join('')}</div>
      ${S.active ? `<button class="main" data-act="resume">Resume ${S.active.test ? 'max test' : 'session'}</button>
        <button class="plain" data-act="discard">Discard it and start fresh</button>`
      : `<button class="main" data-act="start" data-day="${day}">Start</button>`}
    </div>
  </section>
  ${canSave ? '' : '<p class="note">This browser is not saving your progress. Turn off private browsing, or copy a backup from Progress.</p>'}
  ${trained && !S.active ? '<p class="note">You have trained today. Rest now and this session will be ready tomorrow.</p>' : ''}
  ${retest && !S.active ? `<p class="note">${gap >= 21 ? `It has been ${gap} days. Test your max reps again so your targets fit.` : 'Six weeks done. Test your max reps to see what you gained.'}
    <button data-act="test">Start the max test</button></p>` : ''}
  ${w.light ? '<p class="note">Light week: one set fewer per exercise, same targets, and no long push-up set. Your joints and tendons catch up before the next block.</p>' : ''}
  <section class="page">
    <div class="days" role="group" aria-label="Choose a session">${DAYS.map((x, i) => `<button data-act="pick" data-day="${i}" aria-pressed="${i === day}">${x.n.split(' ')[0]} ${x.f.toLowerCase()}</button>`).join('')}</div>
    ${d.blocks.map(([rounds, , pair]) => `<h2>${plural(w.light ? rounds - 1 : rounds, 'round')}, alternating</h2><div class="moves">${pair.map(k =>
      row(exOf(k, S.slots[k]), k, w.light && SLOTS[k].back ? goalText(exOf(k, S.slots[k]), backGoal(k, S.slots[k])) : slotText(k))).join('')}</div>`).join('')}
    <p class="hint">Train four days a week, such as Monday, Tuesday, Thursday and Friday. Pull and push days alternate, so no muscle works two days running.</p>
  </section>`;
}

const WHY = [
  ['Each muscle works twice a week', 'Strength rises with the number of hard sets you do in a week. Two sessions per muscle fit enough of them in without a marathon.', 'Weekly volume review', 'https://pubmed.ncbi.nlm.nih.gov/28755103/'],
  ['Exercises come in pairs', 'Alternating moves that do not compete saves time without costing strength or size.', 'Superset meta-analysis', 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12011898/'],
  ['Rest is long enough', 'Pairing leaves two minutes or more between sets for the same muscle. Resting over a minute gives a small muscle-growth benefit.', 'Rest interval meta-analysis', 'https://pubmed.ncbi.nlm.nih.gov/39205815/'],
  ['Stop one or two reps early', 'Training to failure is probably no better for muscle growth than stopping just short of it, and it costs you more recovery.', 'Proximity to failure review', 'https://pubmed.ncbi.nlm.nih.gov/36334240/'],
  ['Volume days chase reps', 'You get better at what you practise, so these days use regular push-ups and pull-ups. High reps are the usual way to build endurance, though studies are less clear-cut than the advice.', 'Repetition continuum review', 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7927075/'],
  ['Reps first, then weight', 'Adding reps and adding weight both work, so limited dumbbells are no barrier.', 'Load versus reps trial', 'https://pubmed.ncbi.nlm.nih.gov/36199287/'],
];

const movesView = () => `<section class="page">
  <h1>Moves</h1>
  <p>Each job in the plan has versions from easier to harder. The app moves you up when you reach the top of a range. Tap one to see how to do it or to switch.</p>
  ${Object.entries(SLOTS).map(([k, s]) => `<h2>${s.n}</h2><div class="moves">${s.list.map((id, v) =>
    row(id, k, v === S.slots[k].v ? `Current: ${slotText(k)}` : `${range(k, v)[0]} to ${goalText(id, range(k, v)[1])}`)).join('')}</div>`).join('')}
  <h2>Why the plan looks like this</h2>
  <dl>${WHY.map(([t, text, source, url]) => `<dt>${t}</dt><dd>${text} <a href="${url}" target="_blank" rel="noopener">${source}</a></dd>`).join('')}</dl>
  <p>The pairings, rep ranges and light sixth week are coaching judgement built on that evidence, not something a study tested as one program. Full supermans, sit-ups and deep dips are left out because gentler moves train the same muscles.</p>
</section>`;

const restoreForm = '<form id="restore"><label>Paste a backup <textarea id="paste" rows="3"></textarea></label><button>Restore it</button></form>';

function progressView() {
  const n = S.log.length % (DAYS.length * WEEKS), first = S.tests[0];
  const diff = (t, k) => t[k] - first[k];
  return `<section class="page">
    <h1>Progress</h1>
    <h2>Your goals, best set so far</h2>
    ${Object.entries(GOALS).map(([k, goal]) => { const n = best(S, k); return `<label class="goal"><span>${EX[TESTS[k]].n}s</span> <b>${n} of ${goal}</b><progress max="${goal}" value="${Math.min(n, goal)}"></progress></label>`; }).join('')}
    <h2>Max reps in one set</h2>
    <div class="scroll"><table><thead><tr><th>Date</th><th>Pull-ups</th><th>Push-ups</th><th>Leg raises</th></tr></thead><tbody>
      ${S.tests.map(t => `<tr><td>${niceDate(t.d)}</td>${Object.keys(TESTS).map(k => `<td>${t[k]}${diff(t, k) ? ` <small>(${diff(t, k) > 0 ? '+' : '−'}${Math.abs(diff(t, k))})</small>` : ''}</td>`).join('')}</tr>`).join('')}
    </tbody></table></div>
    <button data-act="test">Run the max test</button>
    <h2>This six-week block</h2>
    <div class="grid" role="img" aria-label="${n} of ${DAYS.length * WEEKS} sessions done">${Array.from({ length: WEEKS }, (_, w) => `<span>${w === WEEKS - 1 ? 'Light' : `Week ${w + 1}`}</span>${DAYS.map((_, d) => `<i${w * DAYS.length + d < n ? ' class="on"' : ''}></i>`).join('')}`).join('')}</div>
    <h2>Sessions</h2>
    ${S.log.length ? `<ul class="log">${S.log.slice(-30).reverse().map(e => `<li><details><summary><b>${DAYS[e.day].n}, ${DAYS[e.day].f.toLowerCase()}</b><br> <span>${niceDate(e.d)}, ${e.mins} min${e.light ? ', light' : ''}</span></summary>
      ${Object.values(e.sets).map(s => `<p>${EX[s.ex].n}${s.kg ? `, ${s.kg} kg` : ''}: ${s.r.join(', ')}${EX[s.ex].hold ? ' s' : ''}</p>`).join('')}</details></li>`).join('')}</ul>`
      : '<p>Your sessions will appear here with every set you log.</p>'}
    <h2>Your weights</h2>
    <form id="weights"><label>Dumbbells and kettlebells you own, in kg <input id="own" value="${S.weights.join(', ')}" autocomplete="off"></label><button>Save weights</button></form>
    <h2>Backup</h2>
    <p>Copy this text somewhere safe, or paste it on another phone to continue there.</p>
    <button data-act="copy">Copy backup</button>
    ${restoreForm}
    <p class="note" role="status" id="msg">${message}</p>
  </section>`;
}

function setupView() {
  const got = S.active?.test ? S.active.sets : {}, last = S.tests.at(-1);
  const val = k => got[k]?.[0] ?? '';
  const field = (k, label) => `<label>${label} <input id="max-${k}" type="number" inputmode="numeric" min="0" max="200" required value="${val(k)}"></label>`;
  return `<section class="hero">
    <div class="stage">${svg('pullup', true)}</div>
    <div class="info"><h1>${last ? 'Your new numbers' : 'Set your starting point'}</h1>
      <p>Four sessions a week, about 30 minutes each, for your abs, back, push-ups and pull-ups.</p></div>
  </section>
  <section class="page"><form id="setup">
    <label>Dumbbells and kettlebells you own, in kg <input id="own" placeholder="8, 12, 16" value="${S.weights.join(', ')}" autocomplete="off" required></label>
    <p class="hint">You also need a sturdy chair, and a pull-up bar you trust with your full weight.</p>
    <h2>Your most clean reps in one set</h2>
    ${field('pull', 'Pull-ups')}${field('push', 'Push-ups')}${field('legs', 'Hanging leg raises')}
    <button class="main">Set my plan</button>
    ${S.active?.test ? '' : `<button type="button" data-act="test">I am not sure, test me (${minutes(testSteps())} min)</button>`}
    ${last ? '<button type="button" class="plain" data-act="cancel">Cancel</button>' : ''}
    <p class="note" role="status" id="msg">${message}</p>
    <p class="hint">End each set while you could still do one or two clean reps. Stop the session if you feel sharp pain, dizziness or chest pain.</p>
  </form>${last ? '' : `<h2>Already have a backup?</h2>${restoreForm}`}</section>`;
}

const doneView = () => `<section class="hero"><div class="info">
    <h1>${summary.light ? 'Light session done' : 'Session done'}</h1>
    <p>${plural(summary.sets, 'set')} in ${plural(summary.mins, 'minute')}</p>
    <button class="main" data-act="tab" data-v="today">Finish</button></div></section>
  <section class="page"><h2>What changes next time</h2>
    ${summary.changes.length ? `<dl>${summary.changes.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>` : `<p>${summary.light ? 'Targets stay the same through the light week.' : 'Same targets again. Repeat them and they will move.'}</p>`}
  </section>`;

function render() {
  tabs.hidden = !!P || !S.slots || view === 'setup' || (loading && !S.slots);
  document.body.className = P ? (P.steps[P.i].k === 'rest' ? 'resting' : 'working') : '';
  app.innerHTML = P ? playerView()
    : loading && !S.slots ? '<section class="page"><p role="status">Loading your plan…</p></section>'
    : !S.slots || view === 'setup' ? setupView()
    : { today: todayView, moves: movesView, progress: progressView, done: doneView }[view]();
  message = '';
  for (const b of tabs.children) b.toggleAttribute('aria-current', b.dataset.v === view);
  if (P) { app.querySelector('.main').focus({ preventScroll: true }); P.shown = null; if (P.paused) $('#clock').textContent = Math.ceil(P.left / 1000); }
}
const go = v => { view = v; render(); scrollTo(0, 0); };

function openHow(id, slot) {
  const ex = EX[id], v = slot ? SLOTS[slot].list.indexOf(id) : -1, current = slot && S.slots?.[slot].v === v;
  const others = P && slot ? SLOTS[slot].list.filter(x => x !== id) : [];
  dlg.innerHTML = `<div class="stage">${svg(id, true)}</div><div class="page">
    <h2>${ex.n}</h2><p>${ex.m}</p>
    <ol>${ex.do.map(t => `<li>${t}</li>`).join('')}</ol>
    ${ex.no.length ? `<h3>Avoid</h3><ul>${ex.no.map(t => `<li>${t}</li>`).join('')}</ul>` : ''}
    ${v >= 0 && S.slots && !current ? `<button data-act="switch" data-slot="${slot}" data-i="${v}">Use this version</button>` : ''}
    ${others.map(x => `<button data-act="how" data-ex="${x}" data-slot="${slot}">${SLOTS[slot].list.indexOf(x) < v ? 'Easier' : 'Harder'}: ${EX[x].n}</button>`).join('')}
    <button class="main" data-act="close">Close</button></div>`;
  if (!dlg.open) { if (P && !P.paused && P.dur) { act.pause(); P.auto = true; } dlg.showModal(); }
}
dlg.addEventListener('close', () => { if (P?.auto) { P.auto = false; if (P.paused) act.pause(); } });

function ask(title, text, buttons) {
  if (P && !P.paused && P.dur) { act.pause(); P.auto = true; }
  dlg.innerHTML = `<div class="page"><h2>${title}</h2><p>${text}</p>${buttons.map(([label, a, cls = '']) => `<button data-act="${a}" class="${cls}">${label}</button>`).join('')}</div>`;
  if (!dlg.open) dlg.showModal();
}

let incoming = null; // a pasted backup waiting for a yes
const setN = n => { P.n = Math.min(999, Math.max(0, Math.round(n) || 0)); };

const act = {
  tab: d => go(d.v),
  pick: d => { pick = +d.day; render(); },
  start: d => begin({ day: +d.day, test: false, light: where(S.log).light, i: 0, t0: Date.now(), sets: {} }),
  resume: () => begin(S.active),
  discard: () => ask('Discard this session?', 'The sets you logged in it will be lost.', [['Discard it', 'discardYes'], ['Keep it', 'close', 'main']]),
  discardYes: () => { S.active = null; P = null; lock?.release().catch(() => {}); dlg.close(); save(); go(S.slots ? 'today' : 'setup'); },
  test: () => {
    const own = parseWeights($('#setup #own')?.value ?? '');
    if (own.length) S.weights = own;
    if (S.active && !S.active.test) return ask('Finish your session first', 'You have a session in progress.', [['Close', 'close', 'main']]);
    begin({ day: 0, test: true, light: false, i: 0, t0: Date.now(), sets: {} });
  },
  cancel: () => { if (S.active?.test) S.active = null; save(); go('progress'); },
  complete: () => complete(),
  next: () => enter(P.i + 1),
  skip: () => {
    const s = P.steps[P.i], sets = S.active.sets[s.test ?? s.slot];
    if (sets && s.side !== 'Right') delete sets[s.set ?? 0];
    enter(P.i + 1);
  },
  back: () => enter(Math.max(0, P.steps.findLastIndex((s, i) => i < P.i && s.k === 'work'))),
  add: () => { P.dur += 15000; P.end += 15000; if (P.paused) { P.left += 15000; $('#clock').textContent = Math.ceil(P.left / 1000); } },
  pause: () => {
    if (P.paused) P.end = Date.now() + P.left; else P.left = P.end - Date.now();
    P.paused = !P.paused;
    app.querySelector('[data-act=pause]').textContent = P.paused ? 'Resume' : 'Pause';
  },
  less: () => { setN(P.n - 1); $('#reps').value = P.n; },
  more: () => { setN(P.n + 1); $('#reps').value = P.n; },
  voice: () => { S.voice = !S.voice; if (!S.voice) { window.speechSynthesis?.cancel(); tts?.stop?.(); } save(); const b = app.querySelector('[data-act=voice]'); b.textContent = `Sound ${S.voice ? 'on' : 'off'}`; b.setAttribute('aria-pressed', S.voice); },
  quit: () => ask('End this session?', S.active.test ? 'Your test so far will be lost.' : 'You can save the sets you have done, or close the app and resume later.',
    [['Keep going', 'close', 'main'], ...(S.active.test ? [] : [['Save and end', 'saveEnd']]), ['Discard it', 'discardYes']]),
  saveEnd: () => { dlg.close(); finish(); },
  how: d => openHow(d.ex, d.slot),
  close: () => dlg.close(),
  switch: d => {
    S.slots[d.slot] = start(d.slot, +d.i, S.weights);
    if (P) {
      // Reps logged for the other version do not count toward this one.
      delete S.active.sets[d.slot];
      const id = P.steps[P.i].id, steps = buildSteps(S.active.day, S.slots, S.active.light), i = steps.findIndex(s => s.id === id);
      P.steps = steps;
      P.auto = false;
      dlg.close();
      return enter(i < 0 ? steps.findIndex(s => s.slot === d.slot) : i);
    }
    if (S.active) delete S.active.sets[d.slot];
    save(); dlg.close(); render();
  },
  copy: () => navigator.clipboard.writeText(JSON.stringify(S)).then(() => note('Backup copied.'), () => note('Could not copy. Allow clipboard access and try again.')),
  restoreYes: () => { S = incoming; incoming = null; dlg.close(); save(); message = 'Backup restored.'; render(); },
};
const note = text => { const m = $('#msg'); if (m) m.textContent = text; };

document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (b) act[b.dataset.act](b.dataset);
});
document.addEventListener('change', e => {
  if (e.target.id === 'reps') { setN(e.target.value); e.target.value = P.n; }
  if (e.target.id === 'kg') { S.slots[e.target.dataset.slot].kg = +e.target.value; save(); render(); }
});
document.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'restore') {
    incoming = parseState($('#paste').value);
    if (!incoming?.slots || !incoming.tests.length) return note('That is not a complete backup. Copy the whole text and try again.');
    return ask('Replace your progress?', `This phone has ${plural(S.log.length, 'session')}. The backup has ${plural(incoming.log.length, 'session')}.`, [['Replace it', 'restoreYes'], ['Keep mine', 'close', 'main']]);
  }
  const own = parseWeights(e.target.querySelector('#own').value);
  if (!own.length) return note('Enter at least one weight, for example 8, 12, 16.');
  S.weights = own;
  if (e.target.id === 'weights') {
    for (const st of Object.values(S.slots)) if (st.kg) st.kg = own.findLast(w => w <= st.kg) ?? own[0];
    save();
    message = 'Weights saved.';
    return render();
  }
  const t = { d: today(), ...Object.fromEntries(Object.keys(TESTS).map(k => [k, +$(`#max-${k}`).value])) };
  // A routine retest only records your gains. After a long break it also resets the targets.
  if (!S.slots || (S.log.length && daysSince(S.log.at(-1).d) >= 21)) S.slots = place(t, own);
  S.tests.push(t);
  S.active = null;
  save();
  go(S.tests.length > 1 ? 'progress' : 'today');
});

setInterval(tick, 200);
run();
render();
connect();
navigator.storage?.persist?.().catch(() => {});
try { navigator.serviceWorker?.register('sw.js').catch(() => {}); } catch { /* not allowed inside an artifact frame */ }
