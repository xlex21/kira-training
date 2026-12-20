/* KIRA TRAINING — estado, persistencia y cálculos (rachas, récords, estadísticas) */
'use strict';

let S = null;

function defaultRoutine() {
  const r = {};
  for (let d = 0; d < 7; d++) {
    const src = DEFAULT_ROUTINE[d];
    r[d] = {
      title: src.title, rest: !!src.rest, elliptical: true,
      items: src.items.map(([exId, n, kg, reps]) => {
        const ex = exById(exId);
        const timed = ex && ex.type === 'time';
        return { exId, rest: timed ? 45 : 90, sets: Array.from({ length: n }, () => timed ? { sec: reps } : { kg, reps }) };
      })
    };
  }
  return r;
}

function defaultPlan() {
  return {
    notes: PLAN_NOTES.slice(),
    sessions: DEFAULT_PLAN.map(src => ({
      id: uid(), title: src.title, sub: src.sub || '', elliptical: !!src.elliptical, ellTarget: src.ellTarget || 20,
      items: src.items.map(([exId, n, kg, val, target, rest]) => {
        const ex = exById(exId); const t = ex ? ex.type : 'weight';
        return { exId, target: target || '', rest: rest ?? (t === 'weight' ? 75 : 45), sets: Array.from({ length: n }, () => t === 'time' ? { sec: val } : t === 'weight' ? { kg, reps: val } : { reps: val }) };
      })
    }))
  };
}

function defaultState() {
  return {
    v: 1,
    createdAt: Date.now(),
    profile: { name: '', age: '', photo: '', startDate: dkey() },
    equipment: { dumbbells: 2, minKg: 3, maxKg: 10, step: 0.5, elliptical: true, ellipticalTarget: 30, extra: [] },
    prefs: { rest: 90, sound: true, vibrate: true, keepAwake: true, theme: 'dark' },
    notif: {
      morning: { on: true, time: '08:30', restDays: false },
      reminder: { on: true, time: '18:30' },
      elliptical: { on: false, time: '20:00' },
      congrats: { on: true },
      weekly: { on: true, day: 0, time: '20:30' },
      goals: { on: true, day: 3, time: '13:00' }
    },
    routine: defaultRoutine(),
    plan: defaultPlan(),
    customExercises: [],
    goals: [
      { id: uid(), type: 'week_sessions', target: 6, text: '' },
      { id: uid(), type: 'week_elliptical', target: 150, text: '' }
    ],
    sessions: [],
    absences: [],
    photos: [],
    active: null,
    meta: { bestStreakSeen: 0, lastBackup: 0, lastOpen: Date.now() }
  };
}

function migrate() {
  const d = defaultState();
  const needPlan = !S.plan || !S.plan.sessions;
  for (const k of Object.keys(d)) if (S[k] === undefined) S[k] = d[k];
  for (const k of ['profile', 'equipment', 'prefs', 'notif', 'meta']) S[k] = Object.assign({}, d[k], S[k]);
  for (const k of Object.keys(d.notif)) S.notif[k] = Object.assign({}, d.notif[k], S.notif[k]);
  for (let i = 0; i < 7; i++) if (!S.routine[i]) S.routine[i] = d.routine[i];
  if (needPlan) {
    S.plan = d.plan;
    for (const g of S.goals) if (g.type === 'week_sessions' && g.target === 6) g.target = 4;
    for (const g of S.goals) if (g.type === 'week_elliptical' && g.target === 150) g.target = 60;
  }
}

async function loadState() {
  try { await DB.open(); S = await DB.get('kv', 'state'); } catch (e) { console.warn('IDB', e); }
  if (!S) { try { const b = localStorage.getItem('kira-state-bak'); if (b) S = JSON.parse(b); } catch (e) { } }
  if (!S) S = defaultState();
  migrate();
}

let _saveT = null, _syncT = null;
function save(immediate) {
  clearTimeout(_saveT);
  _saveT = setTimeout(persist, immediate ? 0 : 250);
}
async function persist() {
  try { await DB.put('kv', 'state', S); } catch (e) { console.warn('save idb', e); }
  try { localStorage.setItem('kira-state-bak', JSON.stringify(S)); } catch (e) { }
  clearTimeout(_syncT); _syncT = setTimeout(syncNative, 600);
}

/* ---------------- ejercicios ---------------- */
function allExercises() { return EXERCISES.concat((S && S.customExercises) || []); }
function exById(id) { return EXERCISES.find(e => e.id === id) || ((S && S.customExercises) || []).find(e => e.id === id) || null; }
function exName(id) { const e = exById(id); return e ? e.name : 'Ejercicio eliminado'; }

/* ---------------- sesiones ---------------- */
function sessionsDesc() { return S.sessions.slice().sort((a, b) => b.start - a.start); }
function sessionsOn(key) { return S.sessions.filter(s => s.day === key); }
function absenceOn(key) { return S.absences.find(a => a.date === key) || null; }
function setDone(st) { return st.done; }
function sessionTotals(s) {
  let sets = 0, reps = 0, vol = 0, exDone = 0;
  for (const e of s.exercises) {
    let any = false;
    for (const st of e.sets) if (st.done) { any = true; sets++; reps += +st.reps || 0; vol += (+st.kg || 0) * (+st.reps || 0); }
    if (any) exDone++;
  }
  const ell = s.elliptical && s.elliptical.done ? s.elliptical.sec : 0;
  return { sets, reps, vol, exDone, ell, dur: s.dur || 0 };
}

function lastPerformance(exId, beforeStart = Infinity) {
  const list = S.sessions.filter(s => s.start < beforeStart).sort((a, b) => b.start - a.start);
  for (const s of list) {
    const e = s.exercises.find(x => x.exId === exId && x.sets.some(st => st.done));
    if (e) return { sets: e.sets.filter(st => st.done), session: s };
  }
  return null;
}

function bestOf(sets) {
  const b = { kg: 0, reps: 0, rm: 0, vol: 0, sec: 0 };
  for (const st of sets) {
    const kg = +st.kg || 0, r = +st.reps || 0, sec = +st.sec || 0;
    b.kg = Math.max(b.kg, r > 0 ? kg : 0);
    b.reps = Math.max(b.reps, r);
    b.rm = Math.max(b.rm, kg > 0 && r > 0 ? kg * (1 + r / 30) : 0);
    b.vol = Math.max(b.vol, kg * r);
    b.sec = Math.max(b.sec, sec);
  }
  return b;
}

function historicBest(exId, beforeStart = Infinity) {
  const sets = [];
  for (const s of S.sessions) if (s.start < beforeStart) for (const e of s.exercises) if (e.exId === exId) for (const st of e.sets) if (st.done) sets.push(st);
  return sets.length ? bestOf(sets) : null;
}

function computePRs(session) {
  const prs = [];
  for (const e of session.exercises) {
    const done = e.sets.filter(s => s.done);
    if (!done.length) continue;
    const prev = historicBest(e.exId, session.start);
    if (!prev) continue; // primera vez: no es récord, es marca inicial
    const cur = bestOf(done), ex = exById(e.exId), name = ex ? ex.name : e.exId;
    if (cur.kg > prev.kg) prs.push({ exId: e.exId, kind: 'kg', text: `${name}: peso máximo ${fmtKg(cur.kg)} kg`, prev: prev.kg });
    else if (cur.rm > prev.rm + 0.01) prs.push({ exId: e.exId, kind: 'rm', text: `${name}: 1RM estimado ${fmtKg(Math.round(cur.rm * 10) / 10)} kg`, prev: prev.rm });
    if (ex && ex.type === 'reps' && cur.reps > prev.reps) prs.push({ exId: e.exId, kind: 'reps', text: `${name}: ${cur.reps} repeticiones`, prev: prev.reps });
    if (ex && ex.type === 'time' && cur.sec > prev.sec) prs.push({ exId: e.exId, kind: 'sec', text: `${name}: ${cur.sec} s`, prev: prev.sec });
  }
  return prs;
}

/* ---------------- rachas ----------------
   Un día cuenta como activo si hay al menos una sesión registrada.
   Los días de descanso programados y las ausencias de "descanso planificado" son neutros:
   no suman ni rompen la racha. El día de hoy sin entrenar tampoco rompe. */
/* Plan por orden: la siguiente sesión es la que sigue a la última realizada del plan. */
function planNextIndex() {
  const n = S.plan.sessions.length; if (!n) return -1;
  const last = sessionsDesc().find(s => s.planIdx !== undefined && s.planIdx !== null && s.planIdx < n);
  return last ? (last.planIdx + 1) % n : 0;
}
function planEllTarget(i) { const p = S.plan.sessions[i]; return (p && p.ellTarget) || S.equipment.ellipticalTarget; }

/* Hasta 2 días seguidos de recuperación no rompen la racha (el plan no obliga a días fijos). */
const RECOVERY_DAYS = 2;
function dayState(key, todayKey = dkey()) {
  if (S.sessions.some(s => s.day === key)) return 'active';
  const ab = absenceOn(key);
  if (ab && ab.reason === 'planned') return 'rest';
  if (key > todayKey) return 'future';
  if (key === todayKey) return 'pending';
  return ab ? 'absence' : 'idle';
}

function streakInfo() {
  const todayKey = dkey();
  if (!S.sessions.length) return { current: 0, best: 0, activeDays: 0, brokenRecently: false };
  const first = S.sessions.reduce((m, s) => s.day < m ? s.day : m, todayKey);
  let cur = 0, best = 0, activeDays = 0, lastBreak = null, gap = 0;
  for (let d = parseKey(first); dkey(d) <= todayKey; d = addDays(d, 1)) {
    const k = dkey(d), st = dayState(k, todayKey);
    if (st === 'active') { cur++; activeDays++; best = Math.max(best, cur); gap = 0; }
    else if (st === 'idle' || st === 'absence') { gap++; if (gap > RECOVERY_DAYS && cur > 0) { lastBreak = k; cur = 0; } }
  }
  const yesterday = dkey(addDays(new Date(), -1));
  return { current: cur, best, activeDays, brokenRecently: cur === 0 && lastBreak !== null && lastBreak >= dkey(addDays(new Date(), -3)), lastBreak, yesterdayMissed: dayState(yesterday) === 'idle' };
}

function daysSinceLastActivity(beforeKey) {
  const prev = S.sessions.filter(s => s.day < beforeKey).sort((a, b) => b.start - a.start)[0];
  if (!prev) return null;
  return Math.round((parseKey(beforeKey) - parseKey(prev.day)) / 864e5);
}

/* ---------------- semana ---------------- */
function weekInfo(ref = new Date()) {
  const start = startOfWeek(ref);
  const todayKey = dkey();
  const days = [];
  let planned = 0, done = 0, secs = 0, ellSecs = 0;
  for (let i = 0; i < 7; i++) {
    const d = addDays(start, i), k = dkey(d), wd = d.getDay();
    const st = dayState(k, todayKey);
    const rest = st === 'rest';
    const ss = sessionsOn(k);
    if (ss.length) done++;
    for (const s of ss) { secs += s.dur || 0; if (s.elliptical && s.elliptical.done) ellSecs += s.elliptical.sec || 0; }
    days.push({ d, k, wd, st, rest, active: ss.length > 0, today: k === todayKey, absence: absenceOn(k) });
  }
  const activeDays = days.filter(x => x.active).length;
  planned = S.plan.sessions.length;
  return { start, days, planned, done, activeDays, secs, ellSecs, complete: planned > 0 && done >= planned };
}

/* ---------------- objetivos ---------------- */
function goalProgress(g) {
  const w = weekInfo();
  if (g.type === 'week_sessions') { const v = w.activeDays; return { v, target: g.target, pct: Math.min(1, v / (g.target || 1)), label: `${g.target} entrenamientos esta semana`, unit: '', done: v >= g.target }; }
  if (g.type === 'week_elliptical') { const v = Math.round(w.ellSecs / 60); return { v, target: g.target, pct: Math.min(1, v / (g.target || 1)), label: `${g.target} min de elíptica esta semana`, unit: ' min', done: v >= g.target }; }
  if (g.type === 'exercise_kg') { const b = historicBest(g.exId); const v = b ? b.kg : 0; return { v, target: g.target, pct: Math.min(1, v / (g.target || 1)), label: `${exName(g.exId)} con ${fmtKg(g.target)} kg`, unit: ' kg', done: v >= g.target }; }
  return { v: g.done ? 1 : 0, target: 1, pct: g.done ? 1 : 0, label: g.text || 'Objetivo personal', unit: '', done: !!g.done, manual: true };
}
function pendingGoals() { return S.goals.map(g => ({ g, p: goalProgress(g) })).filter(x => !x.p.done); }

/* ---------------- estadísticas ---------------- */
function rangeStart(range) {
  if (range === 'all') return 0;
  const days = { '7': 7, '30': 30, '90': 90 }[range] || 30;
  return addDays(new Date(new Date().setHours(0, 0, 0, 0)), -(days - 1)).getTime();
}
function statsFor(range) {
  const from = rangeStart(range);
  const list = S.sessions.filter(s => s.start >= from).sort((a, b) => a.start - b.start);
  const t = { count: list.length, secs: 0, ell: 0, sets: 0, reps: 0, vol: 0, groups: {}, list };
  for (const s of list) {
    const x = sessionTotals(s);
    t.secs += x.dur; t.ell += x.ell; t.sets += x.sets; t.reps += x.reps; t.vol += x.vol;
    for (const e of s.exercises) {
      const n = e.sets.filter(st => st.done).length; if (!n) continue;
      const ex = exById(e.exId); const g = ex ? ex.group : 'Otros';
      t.groups[g] = (t.groups[g] || 0) + n;
    }
    if (s.elliptical && s.elliptical.done) t.groups['Cardio'] = (t.groups['Cardio'] || 0) + 1;
  }
  return t;
}

/* ---------------- notificaciones (sincronización nativa) ---------------- */
function weeklyText() {
  const w = weekInfo();
  const st = streakInfo();
  if (!w.activeDays) return 'Resumen semanal: esta semana no hay entrenamientos registrados. Kira te espera el lunes para empezar con fuerza.';
  return `Resumen semanal: ${w.activeDays} día${w.activeDays > 1 ? 's' : ''} entrenados, ${fmtMin(w.secs)} en total${w.ellSecs ? `, ${Math.round(w.ellSecs / 60)} min de elíptica` : ''}. Racha actual: ${st.current} día${st.current === 1 ? '' : 's'}. ¡Buen trabajo!`;
}
function goalsText() {
  const p = pendingGoals();
  if (!p.length) return '';
  return `Tienes ${p.length} objetivo${p.length > 1 ? 's' : ''} pendiente${p.length > 1 ? 's' : ''}: ${p.slice(0, 3).map(x => x.p.label).join(' · ')}.`;
}

function buildNotifConfig() {
  const n = S.notif, name = (S.profile.name || '').trim();
  const per = (fn) => { const o = {}; for (let d = 0; d < 7; d++) o[d] = fn(d) || ''; return o; };
  const greetName = name ? `, ${name}` : '';
  const alarms = [];
  const ni = planNextIndex(), ps = S.plan.sessions[ni];
  const nextTxt = ps ? `sesión ${ni + 1}: ${ps.title.toLowerCase()}` : '';
  if (n.morning.on && ps) alarms.push({
    id: 1, time: n.morning.time, title: 'KIRA TRAINING', skipFlag: n.morning.restDays ? '' : 'trained',
    bodies: per(() => `¡Buenos días${greetName}! Kira te espera. Toca la ${nextTxt}. Si necesitas recuperar, hoy también puedes descansar.`)
  });
  if (n.reminder.on && ps) alarms.push({
    id: 2, time: n.reminder.time, title: 'Recordatorio de entrenamiento', skipFlag: 'trained',
    bodies: per(() => `Aún no has entrenado hoy. Siguiente: ${nextTxt}. Kira está lista. 💪`)
  });
  if (n.elliptical.on && S.equipment.elliptical) alarms.push({
    id: 3, time: n.elliptical.time, title: 'Elíptica', skipFlag: 'elliptical',
    bodies: per(() => `¿Elíptica hoy? ${ps ? planEllTarget(ni) : S.equipment.ellipticalTarget} minutos a ritmo moderado. Opcional, pero suma.`)
  });
  if (n.weekly.on) alarms.push({ id: 4, time: n.weekly.time, title: 'Resumen semanal', bodies: per(d => d === +n.weekly.day ? weeklyText() : '') });
  if (n.goals.on) { const gt = goalsText(); alarms.push({ id: 5, time: n.goals.time, title: 'Objetivos pendientes', bodies: per(d => d === +n.goals.day ? gt : '') }); }
  return { alarms };
}

function syncNative() {
  if (!S) return;
  Native.schedule(buildNotifConfig());
  const today = dkey();
  Native.setFlag('trained', sessionsOn(today).some(s => s.exercises.some(e => e.sets.some(st => st.done))) ? today : '');
  Native.setFlag('elliptical', sessionsOn(today).some(s => s.elliptical && s.elliptical.done) ? today : '');
}

/* ---------------- fotos ---------------- */
async function fileToImages(file) {
  let bmp;
  try { bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
  catch (e) {
    bmp = await new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = URL.createObjectURL(file); });
  }
  const draw = (max, q) => {
    const w = bmp.width, h = bmp.height, k = Math.min(1, max / Math.max(w, h));
    const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', q);
  };
  return { full: draw(1800, 0.86), thumb: draw(420, 0.78) };
}
const _photoCache = new Map();
async function photoData(id, kind = 'thumb') {
  const k = id + ':' + kind;
  if (_photoCache.has(k)) return _photoCache.get(k);
  try { const rec = await DB.get('photos', id); if (rec) { _photoCache.set(id + ':thumb', rec.thumb); _photoCache.set(id + ':full', rec.full); return rec[kind]; } } catch (e) { }
  return '';
}
async function hydratePhotos(root = document) {
  for (const img of $$('img[data-photo]', root)) {
    if (img.dataset.loaded) continue;
    img.dataset.loaded = '1';
    const src = await photoData(img.dataset.photo, img.dataset.kind || 'thumb');
    if (src) img.src = src;
  }
}
