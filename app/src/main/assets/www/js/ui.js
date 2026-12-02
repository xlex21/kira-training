/* KIRA TRAINING — infraestructura de interfaz: router, hojas, avisos, gráficos */
'use strict';

const SCREENS = {};
const ACTIONS = {};
const INPUTS = {};
const TABS = [
  { id: 'home', label: 'INICIO', icon: 'home' },
  { id: 'train', label: 'ENTRENAR', icon: 'dumbbell' },
  { id: 'sessions', label: 'SESIONES', icon: 'list' },
  { id: 'stats', label: 'ESTADÍSTICAS', icon: 'chart' },
  { id: 'account', label: 'MI CUENTA', icon: 'user' }
];
const nav = { stack: [{ name: 'home', params: {} }] };
const ui = { charts: [], stops: [] };

function cur() { return nav.stack[nav.stack.length - 1]; }
function rootTab() { return nav.stack[0].name; }

function go(name, params = {}) {
  const c = cur(); const sc = $('.screen'); if (sc) c.scroll = sc.scrollTop;
  nav.stack.push({ name, params }); render('enter');
}
function replace(name, params = {}) { nav.stack[nav.stack.length - 1] = { name, params }; render('enter'); }
function back() {
  if ($('#sheet-wrap').classList.contains('on')) { closeSheet(); return true; }
  if (nav.stack.length > 1) { nav.stack.pop(); render('enter-back', true); return true; }
  if (rootTab() !== 'home') { switchTab('home'); return true; }
  return false;
}
function switchTab(id) {
  if (nav.stack.length === 1 && rootTab() === id) { const sc = $('.screen'); if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  nav.stack = [{ name: id, params: {} }]; render('enter-tab');
}
window.kiraBack = () => back();

function cleanup() {
  ui.charts.forEach(c => { try { c.destroy(); } catch (e) { } }); ui.charts = [];
  ui.stops.forEach(f => { try { f(); } catch (e) { } }); ui.stops = [];
}

function render(anim = '', restoreScroll = false) {
  cleanup();
  const c = cur();
  const def = SCREENS[c.name] || SCREENS.home;
  const view = $('#view');
  const el = document.createElement('div');
  el.className = 'screen ' + (def.full ? 'full ' : '') + (anim || '');
  try { el.innerHTML = def.render(c.params || {}); }
  catch (e) { console.error(e); el.innerHTML = `<div class="empty"><b>Error</b>${esc(e.message)}</div>`; }
  view.innerHTML = ''; view.appendChild(el);
  if (restoreScroll && c.scroll) el.scrollTop = c.scroll;
  const tabOn = TABS.some(t => t.id === rootTab());
  $$('.tab').forEach(t => t.classList.toggle('on', t.dataset.tab === rootTab()));
  $('#tabbar').classList.toggle('hide', !!def.full || !tabOn);
  updateMiniSession(def);
  try { def.mount && def.mount(el, c.params || {}); } catch (e) { console.error(e); }
  hydratePhotos(el);
}

/* Re-render sin animación, conservando el scroll */
function refresh() {
  const sc = $('.screen'); const top = sc ? sc.scrollTop : 0;
  const focusedKey = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.key : null;
  render('');
  const n = $('.screen'); if (n) n.scrollTop = top;
  if (focusedKey) { const f = $(`[data-key="${focusedKey}"]`); if (f) f.focus(); }
}

function updateMiniSession(def) {
  let m = $('#mini-session');
  const show = S.active && !def.full && cur().name !== 'workout';
  if (!show) { if (m) m.remove(); return; }
  if (!m) { m = document.createElement('button'); m.id = 'mini-session'; m.className = 'mini-session'; m.dataset.a = 'openWorkout'; document.body.appendChild(m); }
  m.innerHTML = `${ic('dumbbell')}<span class="grow ellip">${esc(S.active.title)}</span><span data-clock="session">${fmtDur((Date.now() - S.active.start) / 1000)}</span>${ic('chev')}`;
}

/* ---------------- hoja inferior ---------------- */
let _sheetOnClose = null;
function openSheet(html, onClose) {
  $('#sheet-body').innerHTML = html;
  $('#sheet-wrap').classList.add('on');
  _sheetOnClose = onClose || null;
  hydratePhotos($('#sheet'));
}
function closeSheet() {
  $('#sheet-wrap').classList.remove('on');
  const f = _sheetOnClose; _sheetOnClose = null; if (f) f();
}
function confirmSheet(title, text, okLabel, onOk, danger = true) {
  ACTIONS.__confirmOk = () => { closeSheet(); onOk(); };
  openSheet(`<h2>${esc(title)}</h2><p class="tx2" style="margin:0 0 18px">${text}</p>
    <div class="col"><button class="btn block ${danger ? 'danger' : 'primary'}" data-a="__confirmOk">${esc(okLabel)}</button>
    <button class="btn block" data-a="closeSheet">Cancelar</button></div>`);
}

/* ---------------- avisos ---------------- */
let _toastT;
function toast(msg, icon = 'check') {
  const t = $('#toast'); t.innerHTML = ic(icon) + `<span>${esc(msg)}</span>`;
  t.classList.add('show'); clearTimeout(_toastT); _toastT = setTimeout(() => t.classList.remove('show'), 2400);
}
function confetti() {
  const box = document.createElement('div'); box.className = 'confetti';
  const cols = ['#ff2a44', '#ff5a3c', '#ffffff', '#8e1426', '#ffb3be'];
  for (let i = 0; i < 70; i++) {
    const p = document.createElement('i');
    p.style.left = Math.random() * 100 + '%'; p.style.background = cols[i % cols.length];
    p.style.animationDuration = 1.8 + Math.random() * 1.6 + 's'; p.style.animationDelay = Math.random() * .5 + 's';
    p.style.transform = `rotate(${Math.random() * 360}deg)`; box.appendChild(p);
  }
  document.body.appendChild(box); setTimeout(() => box.remove(), 4200);
}

/* ---------------- gráficos ---------------- */
function chartTheme() {
  const light = S.prefs.theme === 'light';
  return { grid: light ? 'rgba(0,0,0,.06)' : 'rgba(255,255,255,.06)', tick: light ? '#6b6b77' : '#7d7d8a' };
}
function makeChart(canvas, cfg) {
  if (!window.Chart || !canvas) return null;
  const th = chartTheme();
  Chart.defaults.font.family = 'Inter, sans-serif'; Chart.defaults.font.size = 11; Chart.defaults.color = th.tick;
  const base = {
    responsive: true, maintainAspectRatio: false, animation: { duration: 700, easing: 'easeOutQuart' },
    interaction: { mode: 'index', intersect: false },
    plugins: { legend: { display: false }, tooltip: { backgroundColor: 'rgba(18,18,23,.95)', borderColor: 'rgba(255,42,68,.5)', borderWidth: 1, padding: 10, titleFont: { weight: '700' }, displayColors: false, cornerRadius: 10 } },
    scales: cfg.type === 'doughnut' ? {} : {
      x: { grid: { display: false }, ticks: { color: th.tick, maxRotation: 0, autoSkip: true, maxTicksLimit: 7 }, border: { display: false } },
      y: { grid: { color: th.grid }, ticks: { color: th.tick, maxTicksLimit: 5, precision: 0 }, border: { display: false }, beginAtZero: true }
    }
  };
  cfg.options = deepMerge(base, cfg.options || {});
  const ch = new Chart(canvas, cfg); ui.charts.push(ch); return ch;
}
function deepMerge(a, b) {
  for (const k in b) {
    if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object') deepMerge(a[k], b[k]);
    else a[k] = b[k];
  }
  return a;
}
function redGradient(canvas, alpha = .45) {
  const ctx = canvas.getContext('2d'); const g = ctx.createLinearGradient(0, 0, 0, canvas.clientHeight || 200);
  g.addColorStop(0, `rgba(255,42,68,${alpha})`); g.addColorStop(1, 'rgba(255,42,68,0)'); return g;
}

/* ---------------- eventos globales ---------------- */
function bindGlobal() {
  document.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-a]');
    if (!el) return;
    const fn = ACTIONS[el.dataset.a];
    if (fn) { ev.preventDefault(); fn(el, ev); }
  });
  const onInput = (ev) => {
    const el = ev.target.closest('[data-i]');
    if (!el) return;
    const fn = INPUTS[el.dataset.i];
    if (fn) fn(el, ev);
  };
  document.addEventListener('input', onInput);
  document.addEventListener('change', onInput);
  $('#sheet-bg').addEventListener('click', closeSheet);
  ACTIONS.closeSheet = closeSheet;
  ACTIONS.back = () => back();
  ACTIONS.tab = (el) => switchTab(el.dataset.tab);
  ACTIONS.go = (el) => go(el.dataset.to, Object.assign({}, el.dataset));
}

/* helpers de plantilla */
const toggle = (checked, attrs) => `<label class="switch"><input type="checkbox" ${checked ? 'checked' : ''} ${attrs}><span></span></label>`;
const topbar = (title, sub = '', right = '') => `<div class="top"><button class="iconbtn" data-a="back">${ic('back')}</button><h1>${title}${sub ? `<small>${sub}</small>` : ''}</h1>${right}</div>`;
const emptyBox = (mood, title, text, btn = '') => `<div class="empty">${Kira.svg(mood, 110)}<b>${title}</b><div class="small">${text}</div>${btn ? `<div style="margin-top:14px">${btn}</div>` : ''}</div>`;
