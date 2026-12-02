/* KIRA TRAINING — Sesiones, Calendario, Estadísticas, Mi cuenta, Mi progreso, Ausencias */
'use strict';

/* =================== SESIONES =================== */
const sessUI = { seg: 'list', month: null };
SCREENS.sessions = {
  render() {
    const seg = sessUI.seg;
    return `<div class="top"><h1>Sesiones<small>${S.sessions.length} entrenamiento${S.sessions.length === 1 ? '' : 's'} registrados</small></h1><button class="iconbtn" data-a="go" data-to="photos">${ic('camera')}</button></div>
      <div class="seg"><button class="${seg === 'list' ? 'on' : ''}" data-a="sessSeg" data-s="list">Historial</button><button class="${seg === 'cal' ? 'on' : ''}" data-a="sessSeg" data-s="cal">Calendario</button><button class="${seg === 'tl' ? 'on' : ''}" data-a="sessSeg" data-s="tl">Cronología</button></div>
      ${seg === 'list' ? sessionList() : seg === 'cal' ? calendarView() : timelineView()}`;
  }
};
ACTIONS.sessSeg = (el) => { sessUI.seg = el.dataset.s; refresh(); };

function sessionList() {
  const list = sessionsDesc();
  if (!list.length) return emptyBox('welcome', 'Sin sesiones todavía', 'Tus entrenamientos completados aparecerán aquí en orden cronológico.', `<button class="btn primary" data-a="startToday">${ic('play')} Empezar ahora</button>`);
  let out = '', lastM = '';
  for (const s of list) {
    const d = new Date(s.start), m = MONTHS[d.getMonth()] + ' ' + d.getFullYear();
    if (m !== lastM) { out += `<div class="sec-title" style="text-transform:uppercase">${m}</div>`; lastM = m; }
    out += sessionCard(s);
  }
  return `<div class="stagger">${out}</div>`;
}

/* --------- calendario --------- */
function calendarView() {
  const base = sessUI.month ? new Date(sessUI.month) : new Date();
  const y = base.getFullYear(), m = base.getMonth();
  const first = new Date(y, m, 1), offs = (first.getDay() + 6) % 7, nd = new Date(y, m + 1, 0).getDate();
  const today = dkey();
  let cells = '';
  for (let i = 0; i < offs; i++) cells += '<div class="d o"></div>';
  let act = 0, rest = 0, abs = 0;
  for (let i = 1; i <= nd; i++) {
    const k = dkey(new Date(y, m, i)), st = dayState(k, today);
    const cls = st === 'active' ? 'act' : st === 'rest' ? 'rest' : st === 'absence' ? 'abs' : st === 'future' ? 'fut' : '';
    if (st === 'active') act++; if (st === 'rest' && k <= today) rest++; if (absenceOn(k)) abs++;
    cells += `<button class="d ${cls} ${k === today ? 'today' : ''}" data-a="calDay" data-k="${k}">${i}${absenceOn(k) && st === 'active' ? '<span class="dot"></span>' : ''}</button>`;
  }
  const st = streakInfo();
  return `<div class="card"><div class="row" style="margin-bottom:12px"><button class="iconbtn" data-a="calNav" data-d="-1">${ic('back')}</button><div class="grow center h" style="font-size:22px">${MONTHS[m]} ${y}</div><button class="iconbtn" data-a="calNav" data-d="1">${ic('chev')}</button></div>
    <div class="cal">${['L', 'M', 'X', 'J', 'V', 'S', 'D'].map(x => `<div class="dh">${x}</div>`).join('')}${cells}</div>
    <div class="legend"><span><i style="background:var(--acc)"></i>Entrenado</span><span><i style="border:1px dashed var(--mut)"></i>Descanso</span><span><i style="background:rgba(255,181,71,.5)"></i>Ausencia justificada</span><span><i style="background:var(--s2)"></i>Sin actividad</span></div></div>
    <div class="grid3"><div class="stat"><div class="v">${act}</div><div class="l">Días entrenados</div></div><div class="stat"><div class="v">${rest}</div><div class="l">Descansos</div></div><div class="stat"><div class="v">${abs}</div><div class="l">Ausencias</div></div></div>
    <div class="card row" style="margin-top:12px">${ic('flame', 'acc')}<div class="grow"><b>Racha actual: ${st.current}</b><div class="small mut">Mejor racha histórica: ${st.best} · los descansos programados no rompen la racha</div></div></div>`;
}
ACTIONS.calNav = (el) => { const b = sessUI.month ? new Date(sessUI.month) : new Date(); b.setDate(1); b.setMonth(b.getMonth() + +el.dataset.d); sessUI.month = b.getTime(); refresh(); };
ACTIONS.calDay = (el) => {
  const k = el.dataset.k, d = parseKey(k), ss = sessionsOn(k), ab = absenceOn(k), r = S.routine[d.getDay()], today = dkey();
  const reason = ab ? ABSENCE_REASONS.find(x => x.id === ab.reason) : null;
  openSheet(`<h2>${fmtDate(d.getTime())}</h2>
    ${ss.map(s => sessionCard(s)).join('')}
    ${ab ? `<div class="card" style="border-color:rgba(255,181,71,.4)"><div class="row">${ic(reason ? reason.icon : 'note', 'acc')}<div class="grow"><b>${esc(reason ? reason.label : 'Ausencia')}</b>${ab.note ? `<div class="small tx2">${esc(ab.note)}</div>` : ''}</div><button class="iconbtn" data-a="editAbsence" data-id="${ab.id}">${ic('edit')}</button></div></div>` : ''}
    ${!ss.length && !ab ? `<div class="small mut" style="margin-bottom:12px">${k > today ? `Previsto: <b class="tx2">${esc(r.title)}</b>` : r.rest ? 'Día de descanso programado.' : 'Sin actividad registrada.'}</div>` : ''}
    ${k <= today && !ab ? `<button class="btn block ghost" data-a="newAbsence" data-k="${k}">${ic('note')} Registrar ausencia</button>` : ''}`);
};

/* --------- cronología --------- */
function timelineView() {
  const items = [];
  for (const s of S.sessions) items.push({ t: s.start, kind: 'sess', s });
  for (const a of S.absences) items.push({ t: parseKey(a.date).getTime() + 1, kind: 'abs', a });
  for (const p of S.photos) if (!p.sessionId) items.push({ t: p.date ? parseKey(p.date).getTime() + 2 : p.created, kind: 'ph', p });
  items.sort((a, b) => b.t - a.t);
  if (!items.length) return emptyBox('stats', 'Cronología vacía', 'Entrenamientos, fotos y ausencias aparecerán aquí ordenados por fecha.');
  return `<div class="tl">${items.map(it => {
    if (it.kind === 'sess') return `<div class="tl-item">${sessionCard(it.s)}</div>`;
    if (it.kind === 'abs') { const r = ABSENCE_REASONS.find(x => x.id === it.a.reason); return `<div class="tl-item abs"><button class="list-item" data-a="editAbsence" data-id="${it.a.id}"><div class="thumb" style="color:var(--warn)">${ic(r ? r.icon : 'note')}</div><div class="grow"><b>${esc(r ? r.label : 'Ausencia')}</b><span class="small mut">${fmtDate(parseKey(it.a.date).getTime(), { weekday: 'short', day: 'numeric', month: 'short' })}${it.a.note ? ' · ' + esc(it.a.note) : ''}</span></div></button></div>`; }
    return `<div class="tl-item ph"><button class="list-item" data-a="viewPhoto" data-id="${it.p.id}"><div class="thumb"><img data-photo="${it.p.id}" alt=""></div><div class="grow"><b class="ellip">${esc(it.p.desc || it.p.category || 'Foto')}</b><span class="small mut">${it.p.date ? fmtDate(parseKey(it.p.date).getTime(), { day: 'numeric', month: 'short', year: 'numeric' }) : ''} · ${esc(it.p.category || '')}</span></div></button></div>`;
  }).join('')}</div>`;
}

/* --------- detalle de sesión --------- */
SCREENS.session = {
  full: true,
  render(p) {
    const s = S.sessions.find(x => x.id === p.id); if (!s) return topbar('Sesión') + '<div class="empty">Sesión no encontrada</div>';
    const t = sessionTotals(s);
    return topbar(esc(s.title), `${fmtDate(s.start)} · ${fmtTime(s.start)}`, `<button class="iconbtn" data-a="sessMenu" data-id="${s.id}">${ic('dots')}</button>`) + `
      <div class="grid3" style="margin-bottom:12px">
        <div class="stat"><div class="v">${fmtDur(s.dur)}</div><div class="l">Duración</div></div>
        <div class="stat"><div class="v">${t.sets}</div><div class="l">Series</div></div>
        <div class="stat"><div class="v">${fmtNum(t.vol)}<small>kg</small></div><div class="l">Volumen</div></div></div>
      ${(s.prs || []).map(r => `<div class="pr">${ic('trophy')}<div class="small" style="font-weight:600">${esc(r.text)}</div></div>`).join('')}
      ${s.exercises.map(e => { const ex = exById(e.exId) || { name: 'Ejercicio', type: 'weight' }; return `<div class="ex-card"><div class="ex-head"><button class="thumb" data-a="openExercise" data-id="${e.exId}">${Figure.still(ex.anim)}</button><div class="grow"><div class="name">${esc(ex.name)}</div><div class="sub">${e.sets.length} series</div></div></div>
        ${e.sets.map((st, i) => `<div class="kv"><span>Serie ${i + 1}</span><b>${ex.type === 'time' ? st.sec + ' s' : ex.type === 'reps' ? st.reps + ' repeticiones' : fmtKg(st.kg) + ' kg | ' + st.reps + ' repeticiones'}</b></div>`).join('')}
        ${e.note ? `<div class="small tx2" style="margin-top:8px">📝 ${esc(e.note)}</div>` : ''}</div>`; }).join('')}
      ${s.elliptical ? `<div class="card"><h3>${ic('elliptical', 'acc').replace('<svg', '<svg style="width:18px;height:18px;display:inline;vertical-align:-3px"')} Elíptica</h3>
        <div class="kv"><span>Duración</span><b>${fmtDur(s.elliptical.sec)}</b></div>${s.elliptical.distance ? `<div class="kv"><span>Distancia</span><b>${esc(s.elliptical.distance)} km</b></div>` : ''}${s.elliptical.calories ? `<div class="kv"><span>Calorías (máquina)</span><b>${esc(s.elliptical.calories)}</b></div>` : ''}${s.elliptical.level ? `<div class="kv"><span>Resistencia</span><b>Nivel ${esc(s.elliptical.level)}</b></div>` : ''}${s.elliptical.note ? `<div class="small tx2" style="margin-top:6px">${esc(s.elliptical.note)}</div>` : ''}</div>` : ''}
      <div class="card"><h3>Fotografías</h3>${(s.photoIds || []).length ? `<div class="photo-grid" style="margin-bottom:10px">${s.photoIds.map(id => `<button data-a="viewPhoto" data-id="${id}"><img data-photo="${id}" alt=""></button>`).join('')}</div>` : '<div class="small mut" style="margin-bottom:10px">Sin fotos asociadas.</div>'}
        <button class="btn block sm ghost" data-a="go" data-to="photoAdd" data-session="${s.id}">${ic('camera')} Añadir foto</button></div>
      <div class="card"><h3>Comentarios</h3><textarea class="inp" data-i="sessNote" data-id="${s.id}" placeholder="Sin comentarios">${esc(s.note)}</textarea></div>
      <div class="wk-bottom"><button class="btn primary block" data-a="repeatSession" data-id="${s.id}">${ic('repeat')} Repetir sesión</button></div>`;
  }
};
ACTIONS.repeatSession = (el) => { const s = S.sessions.find(x => x.id === el.dataset.id); if (s) startWorkout({ fromSession: s }); };
ACTIONS.sessMenu = (el) => {
  const id = el.dataset.id;
  ACTIONS.__sessDel = () => { closeSheet(); confirmSheet('Eliminar sesión', 'Se borrará este entrenamiento y sus datos de estadísticas. Las fotos se conservan en Mi progreso.', 'Eliminar', () => { S.sessions = S.sessions.filter(x => x.id !== id); S.photos.forEach(p => { if (p.sessionId === id) p.sessionId = ''; }); save(); back(); toast('Sesión eliminada', 'trash'); }); };
  ACTIONS.__sessTitle = () => { const s = S.sessions.find(x => x.id === id); closeSheet(); openSheet(`<h2>Renombrar</h2><input class="inp" id="rn" value="${esc(s.title)}"><button class="btn primary block" style="margin-top:12px" data-a="__rnOk">Guardar</button>`); ACTIONS.__rnOk = () => { s.title = $('#rn').value.trim() || s.title; save(); closeSheet(); refresh(); }; };
  openSheet(`<h2>Sesión</h2><button class="opt" data-a="repeatSession" data-id="${id}" onclick="closeSheet()">${ic('repeat')} Repetir sesión</button><button class="opt" data-a="__sessTitle">${ic('edit')} Renombrar</button><button class="opt" data-a="__sessDel">${ic('trash')} Eliminar sesión</button>`);
};

/* =================== ESTADÍSTICAS =================== */
const statUI = { range: '30', ex: '' };
SCREENS.stats = {
  render() {
    const r = statUI.range, t = statsFor(r), st = streakInfo();
    const seg = `<div class="seg">${[['7', '7 días'], ['30', '30 días'], ['90', '90 días'], ['all', 'Todo']].map(([k, l]) => `<button class="${r === k ? 'on' : ''}" data-a="statRange" data-r="${k}">${l}</button>`).join('')}</div>`;
    const head = `<div class="top"><h1>Estadísticas<small>Datos reales de tus registros</small></h1>${Kira.svg('stats', 52)}</div>`;
    if (!S.sessions.length) return head + seg + emptyBox('stats', 'Aún no hay datos', 'Completa tu primer entrenamiento y Kira empezará a dibujar tu progreso. No se muestran datos inventados.', `<button class="btn primary" data-a="startToday">${ic('play')} Entrenar</button>`);
    const exWithData = allExercises().filter(e => e.type === 'weight' && S.sessions.some(s => s.exercises.some(x => x.exId === e.id)));
    if (!statUI.ex || !exWithData.some(e => e.id === statUI.ex)) statUI.ex = exWithData[0] ? exWithData[0].id : '';
    const prs = allExercises().map(e => ({ e, b: historicBest(e.id) })).filter(x => x.b);
    return head + seg + `<div class="stagger">
      <div class="grid3">
        <div class="stat"><div class="v">${t.count}</div><div class="l">Entrenamientos</div></div>
        <div class="stat"><div class="v">${Math.round(t.secs / 60)}<small>min</small></div><div class="l">Tiempo total</div></div>
        <div class="stat"><div class="v">${Math.round(t.ell / 60)}<small>min</small></div><div class="l">Elíptica</div></div>
        <div class="stat"><div class="v">${t.sets}</div><div class="l">Series</div></div>
        <div class="stat"><div class="v">${fmtNum(t.reps)}</div><div class="l">Repeticiones</div></div>
        <div class="stat"><div class="v">${t.vol >= 10000 ? (t.vol / 1000).toFixed(1) + '<small>t</small>' : fmtNum(t.vol) + '<small>kg</small>'}</div><div class="l">Volumen</div></div>
      </div>
      <div class="card" style="margin-top:12px"><h3>Entrenamientos por semana</h3><div class="chart-box sm"><canvas id="c-week"></canvas></div></div>
      <div class="card"><h3>Entrenamientos por mes</h3><div class="chart-box sm"><canvas id="c-month"></canvas></div></div>
      <div class="card"><h3>Tiempo entrenado (min)</h3><div class="chart-box sm"><canvas id="c-time"></canvas></div><div class="legend"><span><i style="background:#ff2a44"></i>Fuerza</span><span><i style="background:#ffb3be"></i>Elíptica</span></div></div>
      <div class="card"><h3>Evolución del volumen</h3><div class="chart-box sm"><canvas id="c-vol"></canvas></div></div>
      <div class="card"><h3>Evolución de pesos</h3>${exWithData.length ? `<select class="inp" style="margin-bottom:10px" data-i="statEx">${exWithData.map(e => `<option value="${e.id}" ${e.id === statUI.ex ? 'selected' : ''}>${esc(e.name)}</option>`).join('')}</select><div class="chart-box sm"><canvas id="c-ex"></canvas></div>` : '<div class="small mut">Sin ejercicios con peso registrados.</div>'}</div>
      <div class="card"><h3>Grupos musculares (series)</h3>${Object.keys(t.groups).length ? `<div class="chart-box"><canvas id="c-groups"></canvas></div>` : '<div class="small mut">Sin datos en este periodo.</div>'}</div>
      <div class="card"><h3>Rachas</h3><div class="grid3"><div><div class="h" style="font-size:30px">${st.current}</div><div class="tiny mut">Racha actual</div></div><div><div class="h" style="font-size:30px">${st.best}</div><div class="tiny mut">Mejor racha</div></div><div><div class="h" style="font-size:30px">${st.activeDays}</div><div class="tiny mut">Días activos</div></div></div>
        <button class="btn sm block" style="margin-top:12px" data-a="openCalendar">${ic('calendar')} Ver calendario</button></div>
      <div class="card"><h3>Récords personales</h3>${prs.length ? prs.map(({ e, b }) => `<button class="kv" style="width:100%" data-a="openExercise" data-id="${e.id}"><span class="ellip" style="max-width:55%">${esc(e.name)}</span><b>${e.type === 'time' ? b.sec + ' s' : e.type === 'reps' ? b.reps + ' reps' : fmtKg(b.kg) + ' kg' + (b.rm ? ` <span class="mut tiny">· 1RM ${fmtKg(Math.round(b.rm * 10) / 10)}</span>` : '')}</b></button>`).join('') : '<div class="small mut">Sin récords aún.</div>'}</div>
    </div>`;
  },
  mount(el) {
    if (!S.sessions.length) return;
    const r = statUI.range, t = statsFor(r), from = rangeStart(r) || (t.list[0] ? t.list[0].start : Date.now());
    // semanas
    const wkStart = startOfWeek(new Date(from)), weeks = [];
    for (let d = new Date(wkStart); d <= new Date(); d = addDays(d, 7)) weeks.push({ d: new Date(d), n: 0, str: 0, ell: 0 });
    const days = new Set();
    for (const s of t.list) {
      const i = Math.floor((startOfWeek(new Date(s.start)) - wkStart) / (7 * 864e5)); const w = weeks[i]; if (!w) continue;
      if (!days.has(s.day)) { w.n++; days.add(s.day); }
      const x = sessionTotals(s); w.ell += x.ell / 60; w.str += Math.max(0, x.dur - x.ell) / 60;
    }
    const wl = weeks.map(w => w.d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }));
    makeChart($('#c-week', el), { type: 'bar', data: { labels: wl, datasets: [{ data: weeks.map(w => w.n), backgroundColor: '#ff2a44', borderRadius: 8, maxBarThickness: 28 }] }, options: { plugins: { tooltip: { callbacks: { title: c => 'Semana del ' + c[0].label, label: c => `${c.parsed.y} día(s) entrenados` } } } } });
    makeChart($('#c-time', el), { type: 'bar', data: { labels: wl, datasets: [{ data: weeks.map(w => Math.round(w.str)), backgroundColor: '#ff2a44', borderRadius: 6, maxBarThickness: 28, label: 'Fuerza' }, { data: weeks.map(w => Math.round(w.ell)), backgroundColor: '#ffb3be', borderRadius: 6, maxBarThickness: 28, label: 'Elíptica' }] }, options: { scales: { x: { stacked: true }, y: { stacked: true } }, plugins: { tooltip: { displayColors: true, callbacks: { label: c => ` ${c.dataset.label}: ${c.parsed.y} min` } } } } });
    // meses
    const months = [], m0 = new Date(from); m0.setDate(1);
    for (let d = new Date(m0.getFullYear(), m0.getMonth(), 1); d <= new Date(); d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) months.push({ d, n: new Set() });
    for (const s of t.list) { const d = new Date(s.start); const i = (d.getFullYear() - m0.getFullYear()) * 12 + d.getMonth() - m0.getMonth(); if (months[i]) months[i].n.add(s.day); }
    makeChart($('#c-month', el), { type: 'bar', data: { labels: months.map(m => MONTHS[m.d.getMonth()].slice(0, 3) + (months.length > 12 ? ' ' + String(m.d.getFullYear()).slice(2) : '')), datasets: [{ data: months.map(m => m.n.size), backgroundColor: '#ff2a44', borderRadius: 8, maxBarThickness: 36 }] }, options: { plugins: { tooltip: { callbacks: { label: c => `${c.parsed.y} día(s) entrenados` } } } } });
    // volumen
    const vs = t.list.filter(s => sessionTotals(s).vol > 0);
    const cv = $('#c-vol', el);
    makeChart(cv, { type: 'line', data: { labels: vs.map(s => fmtDate(s.start, { day: 'numeric', month: 'short' })), datasets: [{ data: vs.map(s => Math.round(sessionTotals(s).vol)), borderColor: '#ff2a44', backgroundColor: redGradient(cv), fill: true, tension: .35, pointRadius: 3, pointBackgroundColor: '#ff2a44' }] }, options: { plugins: { tooltip: { callbacks: { title: c => vs[c[0].dataIndex].title + ' · ' + c[0].label, label: c => `${fmtNum(c.parsed.y)} kg de volumen` } } } } });
    // pesos por ejercicio
    const ce = $('#c-ex', el);
    if (ce && statUI.ex) {
      const pts = t.list.map(s => { const x = s.exercises.find(q => q.exId === statUI.ex); if (!x) return null; const b = bestOf(x.sets); return { l: fmtDate(s.start, { day: 'numeric', month: 'short' }), kg: b.kg, rm: Math.round(b.rm * 10) / 10 }; }).filter(Boolean);
      makeChart(ce, { type: 'line', data: { labels: pts.map(p => p.l), datasets: [{ label: 'Peso máx.', data: pts.map(p => p.kg), borderColor: '#ff2a44', backgroundColor: redGradient(ce), fill: true, tension: .3, pointRadius: 4, pointBackgroundColor: '#ff2a44' }, { label: '1RM est.', data: pts.map(p => p.rm), borderColor: '#ffb3be', borderDash: [5, 4], tension: .3, pointRadius: 0 }] }, options: { scales: { y: { beginAtZero: false } }, plugins: { tooltip: { displayColors: true, callbacks: { label: c => ` ${c.dataset.label}: ${fmtKg(c.parsed.y)} kg` } } } } });
    }
    // grupos
    const cg = $('#c-groups', el);
    if (cg) {
      const ent = Object.entries(t.groups).sort((a, b) => b[1] - a[1]);
      const pal = ['#ff2a44', '#ff5a3c', '#ff8a9a', '#c2142f', '#ffb3be', '#8e1426', '#ff6f81', '#5e0d19', '#ffd2d8', '#e01e3c', '#b0b0bb'];
      makeChart(cg, { type: 'doughnut', data: { labels: ent.map(e => e[0]), datasets: [{ data: ent.map(e => e[1]), backgroundColor: pal, borderColor: getComputedStyle(document.documentElement).getPropertyValue('--s1').trim() || '#121217', borderWidth: 3, hoverOffset: 8 }] }, options: { cutout: '62%', plugins: { legend: { display: true, position: 'right', labels: { boxWidth: 10, boxHeight: 10, usePointStyle: true, color: chartTheme().tick, font: { size: 11 } } }, tooltip: { displayColors: true, callbacks: { label: c => ` ${c.label}: ${c.parsed} ${c.label === 'Cardio' ? 'sesión(es)' : 'series'}` } } } } });
    }
  }
};
ACTIONS.statRange = (el) => { statUI.range = el.dataset.r; refresh(); };
INPUTS.statEx = (el) => { statUI.ex = el.value; refresh(); };
ACTIONS.openCalendar = () => { sessUI.seg = 'cal'; switchTab('sessions'); };
SCREENS.calendar = { render() { sessUI.seg = 'cal'; return topbar('Calendario') + calendarView(); } };

/* =================== MI CUENTA =================== */
SCREENS.account = {
  render() {
    const p = S.profile;
    const item = (to, icon, title, sub) => `<button class="list-item" data-a="go" data-to="${to}"><div class="thumb" style="width:40px;height:40px;color:var(--acc)">${ic(icon)}</div><div class="grow"><b>${title}</b><span class="small mut">${sub}</span></div>${ic('chev', 'chev')}</button>`;
    return `<div class="top"><h1>Mi cuenta</h1></div>
      <div class="card hero row" style="gap:14px" data-a="go" data-to="profile">
        <div class="avatar">${p.photo ? `<img src="${p.photo}" alt="">` : Kira.svg('welcome', 76)}</div>
        <div class="grow"><div class="h" style="font-size:26px;line-height:1">${esc(p.name || 'Tu nombre')}</div>
          <div class="small mut">${p.age ? esc(p.age) + ' años · ' : ''}Desde ${fmtDate(parseKey(p.startDate).getTime(), { day: 'numeric', month: 'long', year: 'numeric' })}</div>
          <div class="chips" style="margin-top:8px"><span class="badge">${S.sessions.length} sesiones</span><span class="badge mut">${ic('flame')} ${streakInfo().best} mejor racha</span></div></div>${ic('edit', 'chev')}</div>
      <div class="sec-title">Progreso</div>
      ${item('photos', 'camera', 'Mi progreso', 'Fotografías y cronología privada')}
      ${item('absences', 'note', 'Justificaciones', 'Registro de días sin entrenar')}
      ${item('goals', 'target', 'Objetivos personales', `${pendingGoals().length} pendiente(s)`)}
      <div class="sec-title">Configuración</div>
      ${item('equipment', 'dumbbell', 'Equipamiento', `Mancuernas ${fmtKg(S.equipment.minKg)}–${fmtKg(S.equipment.maxKg)} kg${S.equipment.elliptical ? ' · elíptica' : ''}`)}
      ${item('notifications', 'bell', 'Notificaciones', S.notif.morning.on ? `Buenos días a las ${S.notif.morning.time}` : 'Desactivadas')}
      ${item('prefs', 'settings', 'Preferencias', 'Descansos, sonido, vibración, pantalla')}
      ${item('theme', 'palette', 'Tema visual', { dark: 'Oscuro', amoled: 'Negro AMOLED', light: 'Claro' }[S.prefs.theme])}
      <div class="sec-title">Datos</div>
      ${item('backup', 'shield', 'Copias de seguridad y exportación', S.meta.lastBackup ? 'Última: ' + fmtDate(S.meta.lastBackup, { day: 'numeric', month: 'short', year: 'numeric' }) : 'Sin copias todavía')}
      ${item('wipe', 'trash', 'Eliminación de datos', 'Borrar toda la información')}
      ${item('about', 'info', 'Acerca de KIRA TRAINING', 'Privacidad y versión')}`;
  }
};

/* --------- perfil --------- */
SCREENS.profile = {
  full: true,
  render() {
    const p = S.profile;
    return topbar('Perfil') + `<div class="card"><div class="row" style="gap:16px;margin-bottom:16px">
        <label class="avatar">${p.photo ? `<img src="${p.photo}" alt="">` : Kira.svg('welcome', 76)}<input type="file" accept="image/*" data-i="avatar"></label>
        <div class="grow small mut">Toca la imagen para elegir tu foto de perfil.${p.photo ? `<br><button class="acc" style="margin-top:6px;font-weight:600" data-a="avatarDel">Quitar foto</button>` : ''}</div></div>
      <div class="field"><label>Nombre de usuario</label><input class="inp" value="${esc(p.name)}" data-i="prof" data-f="name" data-key="pn"></div>
      <div class="grid2"><div class="field"><label>Edad</label><input class="inp" inputmode="numeric" value="${esc(p.age)}" data-i="prof" data-f="age" data-key="pa"></div>
      <div class="field"><label>Inicio en la app</label><input class="inp" type="date" value="${esc(p.startDate)}" data-i="prof" data-f="startDate"></div></div></div>`;
  }
};
INPUTS.prof = (el) => { S.profile[el.dataset.f] = el.value; save(); };
INPUTS.avatar = async (el) => { const f = el.files && el.files[0]; if (!f) return; const im = await fileToImages(f); S.profile.photo = im.thumb; save(); refresh(); };
ACTIONS.avatarDel = () => { S.profile.photo = ''; save(); refresh(); };

/* --------- equipamiento --------- */
SCREENS.equipment = {
  full: true,
  render() {
    const e = S.equipment;
    return topbar('Equipamiento', 'Se usa para pesos sugeridos y ajustes') + `<div class="card"><h3>Mancuernas ajustables</h3>
      <div class="grid2"><div class="field"><label>Cantidad</label><input class="inp" inputmode="numeric" value="${e.dumbbells}" data-i="eq" data-f="dumbbells"></div>
      <div class="field"><label>Incremento (kg)</label><select class="inp" data-i="eq" data-f="step">${[0.25, 0.5, 1, 1.25, 2.5].map(v => `<option value="${v}" ${v === e.step ? 'selected' : ''}>${fmtKg(v)} kg</option>`).join('')}</select></div>
      <div class="field"><label>Peso mínimo / mancuerna</label><input class="inp" inputmode="decimal" value="${e.minKg}" data-i="eq" data-f="minKg"></div>
      <div class="field"><label>Peso máximo / mancuerna</label><input class="inp" inputmode="decimal" value="${e.maxKg}" data-i="eq" data-f="maxKg"></div></div></div>
      <div class="card"><div class="setting"><div class="ic">${ic('elliptical')}</div><div class="grow"><b>Máquina elíptica</b><span>Muestra la elíptica como actividad opcional</span></div>${toggle(e.elliptical, 'data-i="eqEll"')}</div>
      ${e.elliptical ? `<div class="field" style="margin-top:10px"><label>Objetivo habitual de elíptica (min)</label><input class="inp" inputmode="numeric" value="${e.ellipticalTarget}" data-i="eq" data-f="ellipticalTarget"></div>` : ''}</div>
      <div class="card"><h3>Otro material</h3><div class="chips" style="margin-bottom:10px">${e.extra.map((x, i) => `<button class="chip on" data-a="eqDel" data-i2="${i}">${esc(x)} ${ic('x')}</button>`).join('') || '<span class="small mut">Esterilla, banco, bandas…</span>'}</div>
      <div class="row"><input class="inp" id="eq-new" placeholder="Añadir material"><button class="btn sm primary" data-a="eqAdd">${ic('plus')}</button></div></div>`;
  }
};
INPUTS.eq = (el) => { if (el.type === 'input' || el.tagName === 'SELECT' || true) { S.equipment[el.dataset.f] = num(el.value); save(); } };
INPUTS.eqEll = (el) => { S.equipment.elliptical = el.checked; save(); refresh(); };
ACTIONS.eqAdd = () => { const v = $('#eq-new').value.trim(); if (v) { S.equipment.extra.push(v); save(); refresh(); } };
ACTIONS.eqDel = (el) => { S.equipment.extra.splice(+el.dataset.i2, 1); save(); refresh(); };

/* --------- objetivos --------- */
SCREENS.goals = {
  full: true,
  render() {
    return topbar('Objetivos', 'Se calculan con tus registros reales') + `
      <div class="card">${S.goals.length ? S.goals.map(g => { const p = goalProgress(g); return `<div class="row">${goalRow(g, p).replace('<div class="goal">', '<div class="goal grow">')}<button class="iconbtn" style="width:34px;height:34px" data-a="goalDel" data-id="${g.id}">${ic('trash')}</button></div>`; }).join('') : '<div class="small mut">Sin objetivos. Añade uno abajo.</div>'}</div>
      <div class="card"><h3>Nuevo objetivo</h3>
        <div class="field"><label>Tipo</label><select class="inp" id="g-type" data-i="gType"><option value="week_sessions">Días de entrenamiento por semana</option><option value="week_elliptical">Minutos de elíptica por semana</option><option value="exercise_kg">Peso en un ejercicio</option><option value="custom">Objetivo personal (manual)</option></select></div>
        <div class="field" id="g-ex-f" style="display:none"><label>Ejercicio</label><select class="inp" id="g-ex">${allExercises().filter(e => e.type === 'weight').map(e => `<option value="${e.id}">${esc(e.name)}</option>`).join('')}</select></div>
        <div class="field" id="g-target-f"><label>Meta</label><input class="inp" id="g-target" inputmode="decimal" placeholder="Ej.: 5"></div>
        <div class="field" id="g-text-f" style="display:none"><label>Descripción</label><input class="inp" id="g-text" placeholder="Ej.: Hacer 20 flexiones seguidas"></div>
        <button class="btn primary block" data-a="goalAdd">${ic('plus')} Añadir objetivo</button></div>`;
  }
};
INPUTS.gType = (el) => { const v = el.value; $('#g-ex-f').style.display = v === 'exercise_kg' ? '' : 'none'; $('#g-target-f').style.display = v === 'custom' ? 'none' : ''; $('#g-text-f').style.display = v === 'custom' ? '' : 'none'; };
ACTIONS.goalAdd = () => {
  const type = $('#g-type').value, target = num($('#g-target').value), text = $('#g-text').value.trim();
  if (type === 'custom' ? !text : !(target > 0)) return toast('Completa la meta', 'info');
  S.goals.push({ id: uid(), type, target, text, exId: type === 'exercise_kg' ? $('#g-ex').value : '' }); save(); refresh(); toast('Objetivo añadido', 'target');
};
ACTIONS.goalDel = (el) => { S.goals = S.goals.filter(g => g.id !== el.dataset.id); save(); refresh(); };

/* --------- preferencias / tema --------- */
SCREENS.prefs = {
  full: true,
  render() {
    const p = S.prefs;
    return topbar('Preferencias') + `<div class="card">
      <div class="setting"><div class="ic">${ic('timer')}</div><div class="grow"><b>Descanso por defecto</b><span>Para ejercicios nuevos</span></div><select class="inp" style="width:110px" data-i="pref" data-f="rest">${[30, 45, 60, 75, 90, 120, 150, 180].map(v => `<option value="${v}" ${v === p.rest ? 'selected' : ''}>${v}s</option>`).join('')}</select></div>
      <div class="setting"><div class="ic">${ic('bell')}</div><div class="grow"><b>Sonido al terminar descanso</b><span>Pitido corto</span></div>${toggle(p.sound, 'data-i="prefB" data-f="sound"')}</div>
      <div class="setting"><div class="ic">${ic('zap')}</div><div class="grow"><b>Vibración</b><span>Al completar series y descansos</span></div>${toggle(p.vibrate, 'data-i="prefB" data-f="vibrate"')}</div>
      <div class="setting"><div class="ic">${ic('bolt')}</div><div class="grow"><b>Pantalla siempre encendida</b><span>Durante la sesión activa</span></div>${toggle(p.keepAwake, 'data-i="prefB" data-f="keepAwake"')}</div></div>`;
  }
};
INPUTS.pref = (el) => { S.prefs[el.dataset.f] = +el.value; save(); };
INPUTS.prefB = (el) => { S.prefs[el.dataset.f] = el.checked; save(); };
SCREENS.theme = {
  full: true,
  render() {
    return topbar('Tema visual') + `<div class="card">${[['dark', 'Oscuro', 'Predeterminado. Grafito con acentos rojo neón'], ['amoled', 'Negro AMOLED', 'Negro puro, ahorra batería en pantallas OLED'], ['light', 'Claro', 'Fondo claro con acentos rojos']].map(([k, t, d]) => `<button class="opt ${S.prefs.theme === k ? 'on' : ''}" data-a="setTheme" data-t="${k}">${ic(S.prefs.theme === k ? 'check' : 'palette')}<div class="grow"><b>${t}</b><div class="small mut">${d}</div></div></button>`).join('')}</div>`;
  }
};
ACTIONS.setTheme = (el) => { S.prefs.theme = el.dataset.t; applyTheme(); save(); refresh(); };
function applyTheme() { document.documentElement.dataset.theme = S.prefs.theme === 'dark' ? '' : S.prefs.theme; }

/* --------- notificaciones --------- */
SCREENS.notifications = {
  full: true,
  render() {
    const n = S.notif, perm = Native.notificationsEnabled(), exact = Native.exactAlarmsAllowed();
    const row = (k, icon, title, sub, extra = '') => `<div class="card"><div class="setting" style="border:0;padding-top:0"><div class="ic">${ic(icon)}</div><div class="grow"><b>${title}</b><span>${sub}</span></div>${toggle(n[k].on, `data-i="nOn" data-k="${k}"`)}</div>
      ${n[k].on && n[k].time !== undefined ? `<div class="row" style="gap:8px">${extra}<input type="time" class="inp" style="width:140px;margin-left:auto" value="${n[k].time}" data-i="nTime" data-k="${k}"></div>` : ''}</div>`;
    const daySel = (k) => `<select class="inp" style="width:auto;flex:1" data-i="nDay" data-k="${k}">${WEEK_ORDER.map(d => `<option value="${d}" ${+n[k].day === d ? 'selected' : ''}>${DAY_NAMES[d]}</option>`).join('')}</select>`;
    return topbar('Notificaciones', 'Locales · respetan tus días de descanso') + `
      ${!perm ? `<div class="card glow"><b>Permiso desactivado</b><div class="small tx2" style="margin:4px 0 10px">Android no permite a KIRA mostrar notificaciones.</div><button class="btn sm primary" data-a="nPerm">Activar notificaciones</button></div>` : ''}
      ${perm && !exact ? `<div class="card"><b>Alarmas exactas</b><div class="small tx2" style="margin:4px 0 10px">Sin este permiso, Android puede retrasar los avisos unos minutos.</div><button class="btn sm" data-a="nExact">Permitir alarmas exactas</button></div>` : ''}
      ${row('morning', 'bell', 'Buenos días', 'Qué toca hoy. Ej.: «Hoy toca espalda y bíceps»')}
      ${n.morning.on ? `<div class="card" style="margin-top:-6px"><div class="setting" style="border:0;padding:0"><div class="grow"><b class="small">Avisar también en días de descanso</b></div>${toggle(n.morning.restDays, 'data-i="nRest"')}</div></div>` : ''}
      ${row('reminder', 'dumbbell', 'Recordatorio de entrenamiento', 'Solo si aún no has entrenado ese día')}
      ${S.equipment.elliptical ? row('elliptical', 'elliptical', 'Recordatorio de elíptica', 'Días con elíptica activada, si aún no la has hecho') : ''}
      ${row('weekly', 'chart', 'Resumen semanal', 'Tus datos reales de la semana', daySel('weekly'))}
      ${row('goals', 'target', 'Objetivos pendientes', 'Solo si hay objetivos sin cumplir', daySel('goals'))}
      <div class="card"><div class="setting" style="border:0;padding:0"><div class="ic">${ic('trophy')}</div><div class="grow"><b>Felicitación al completar</b><span>Al guardar una sesión</span></div>${toggle(n.congrats.on, 'data-i="nOn" data-k="congrats"')}</div></div>
      <button class="btn block" data-a="nTest">${ic('bell')} Enviar notificación de prueba</button>`;
  }
};
INPUTS.nOn = (el) => { S.notif[el.dataset.k].on = el.checked; save(true); refresh(); if (el.checked && !Native.notificationsEnabled()) Native.requestNotifications(); };
INPUTS.nTime = (el) => { if (el.value) { S.notif[el.dataset.k].time = el.value; save(true); } };
INPUTS.nDay = (el) => { S.notif[el.dataset.k].day = +el.value; save(true); };
INPUTS.nRest = (el) => { S.notif.morning.restDays = el.checked; save(true); };
ACTIONS.nPerm = () => { Native.requestNotifications(); setTimeout(refresh, 1500); };
ACTIONS.nExact = () => Native.openExactAlarmSettings();
ACTIONS.nTest = () => {
  const r = S.routine[new Date().getDay()];
  Native.notifyNow('KIRA TRAINING', r.rest ? 'Prueba: hoy es día de descanso. Kira también descansa.' : `Prueba: ¡Buenos días${S.profile.name ? ', ' + S.profile.name : ''}! Kira te espera. Hoy toca ${r.title.toLowerCase()}.`);
  toast(Native.isApp ? 'Notificación enviada' : 'En el navegador solo se muestra si das permiso', 'bell');
};

/* --------- copias de seguridad --------- */
SCREENS.backup = {
  full: true,
  render() {
    return topbar('Copias de seguridad', 'Tus datos solo están en este teléfono') + `
      <div class="card"><h3>Exportar</h3><div class="small tx2" style="margin-bottom:12px">Guarda un archivo con todos tus datos. Puedes elegir la carpeta (Descargas, Google Drive…).</div>
        <div class="col"><button class="btn primary block" data-a="exportFull">${ic('download')} Copia completa (con fotos)</button>
        <button class="btn block" data-a="exportLite">${ic('download')} Copia sin fotos (ligera)</button>
        <button class="btn block" data-a="exportCsv">${ic('list')} Exportar series a CSV (Excel)</button></div></div>
      <div class="card"><h3>Restaurar</h3><div class="small tx2" style="margin-bottom:12px">Carga un archivo de copia de KIRA. Sustituye los datos actuales.</div>
        <label class="btn block ghost" style="position:relative;overflow:hidden">${ic('upload')} Elegir archivo de copia<input type="file" accept="application/json,.json,*/*" style="position:absolute;inset:0;opacity:0" data-i="importFile"></label></div>
      <div class="card small mut">${S.sessions.length} sesiones · ${S.photos.length} fotos · ${S.absences.length} justificaciones${S.meta.lastBackup ? '<br>Última copia: ' + fmtDate(S.meta.lastBackup, { day: 'numeric', month: 'long', year: 'numeric' }) + ' ' + fmtTime(S.meta.lastBackup) : ''}</div>`;
  }
};
async function buildBackup(withPhotos) {
  const out = { app: 'KIRA TRAINING', format: 1, exportedAt: new Date().toISOString(), state: Object.assign({}, S, { active: null }), photos: {} };
  if (withPhotos) for (const p of S.photos) { try { const rec = await DB.get('photos', p.id); if (rec) out.photos[p.id] = rec; } catch (e) { } }
  return JSON.stringify(out);
}
window.onNativeSaved = (ok) => { if (ok) { S.meta.lastBackup = Date.now(); save(); toast('Archivo guardado', 'download'); if (cur().name === 'backup') refresh(); } else toast('No se guardó el archivo', 'info'); };
ACTIONS.exportFull = async () => { toast('Preparando copia…', 'shield'); Native.saveText(`kira-training-${dkey()}.json`, 'application/json', await buildBackup(true)); };
ACTIONS.exportLite = async () => { Native.saveText(`kira-training-${dkey()}-sin-fotos.json`, 'application/json', await buildBackup(false)); };
ACTIONS.exportCsv = () => {
  const rows = [['fecha', 'hora', 'sesion', 'ejercicio', 'serie', 'kg', 'repeticiones', 'segundos', 'volumen_kg', 'eliptica_min', 'comentario']];
  for (const s of S.sessions.slice().sort((a, b) => a.start - b.start)) {
    const d = dkey(new Date(s.start)), h = fmtTime(s.start);
    for (const e of s.exercises) e.sets.forEach((st, i) => rows.push([d, h, s.title, exName(e.exId), i + 1, st.kg ?? '', st.reps ?? '', st.sec ?? '', (st.kg || 0) * (st.reps || 0), '', e.note || '']));
    if (s.elliptical) rows.push([d, h, s.title, 'Elíptica', '', '', '', s.elliptical.sec, '', Math.round(s.elliptical.sec / 6) / 10, s.elliptical.note || '']);
  }
  const csv = '﻿' + rows.map(r => r.map(v => { v = String(v); return /[;"\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(';')).join('\n');
  Native.saveText(`kira-training-series-${dkey()}.csv`, 'text/csv', csv);
};
INPUTS.importFile = async (el) => {
  const f = el.files && el.files[0]; if (!f) return;
  let data; try { data = JSON.parse(await f.text()); } catch (e) { return toast('Archivo no válido', 'info'); }
  if (!data || data.app !== 'KIRA TRAINING' || !data.state) return toast('No es una copia de KIRA TRAINING', 'info');
  confirmSheet('Restaurar copia', `Copia del ${esc(new Date(data.exportedAt).toLocaleString('es-ES'))} con ${data.state.sessions ? data.state.sessions.length : 0} sesiones. Se reemplazarán los datos actuales.`, 'Restaurar', async () => {
    S = data.state; migrate(); S.active = null;
    try { await DB.clear('photos'); for (const [id, rec] of Object.entries(data.photos || {})) await DB.put('photos', id, rec); } catch (e) { }
    _photoCache.clear(); await persist(); applyTheme(); nav.stack = [{ name: 'home', params: {} }]; render('enter-tab'); toast('Copia restaurada', 'shield');
  }, false);
};

/* --------- eliminar datos --------- */
SCREENS.wipe = {
  full: true,
  render() {
    return topbar('Eliminación de datos') + `<div class="card glow">${Kira.svg('encourage', 80)}<p class="tx2">Se borrarán <b>todas</b> tus sesiones, fotos, justificaciones, objetivos y configuración de este teléfono. No se puede deshacer.</p>
      <p class="small mut">Recomendación: haz antes una copia de seguridad.</p>
      <div class="field"><label>Escribe BORRAR para confirmar</label><input class="inp" id="wipe-c" autocomplete="off"></div>
      <button class="btn danger block" data-a="wipeAll">${ic('trash')} Eliminar todos los datos</button></div>
      <div class="card"><h3>Borrado parcial</h3><div class="col"><button class="btn block sm" data-a="wipePart" data-w="sessions">Borrar solo sesiones</button><button class="btn block sm" data-a="wipePart" data-w="photos">Borrar solo fotos</button><button class="btn block sm" data-a="wipePart" data-w="absences">Borrar solo justificaciones</button></div></div>`;
  }
};
ACTIONS.wipeAll = async () => {
  if ($('#wipe-c').value.trim().toUpperCase() !== 'BORRAR') return toast('Escribe BORRAR para confirmar', 'info');
  try { await DB.clear('photos'); await DB.clear('kv'); } catch (e) { }
  try { localStorage.removeItem('kira-state-bak'); } catch (e) { }
  S = defaultState(); _photoCache.clear(); await persist(); applyTheme(); nav.stack = [{ name: 'onboarding', params: {} }]; render('enter');
};
ACTIONS.wipePart = (el) => {
  const w = el.dataset.w, lbl = { sessions: 'sesiones', photos: 'fotos', absences: 'justificaciones' }[w];
  confirmSheet('Borrar ' + lbl, `Se eliminarán todas las ${lbl}. No se puede deshacer.`, 'Borrar', async () => {
    if (w === 'photos') { try { await DB.clear('photos'); } catch (e) { } S.photos = []; S.sessions.forEach(s => s.photoIds = []); _photoCache.clear(); }
    else S[w] = [];
    save(true); toast(`${lbl[0].toUpperCase() + lbl.slice(1)} borradas`, 'trash');
  });
};

SCREENS.about = {
  full: true,
  render() {
    return topbar('Acerca de') + `<div class="center">${Kira.svg('welcome', 140)}<div class="h" style="font-size:36px;margin-top:8px">KIRA <span class="acc">TRAINING</span></div><p class="tx2">«Disciplina, constancia y progreso. Kira te acompaña».</p></div>
      <div class="card"><h3>Privacidad</h3><ul class="bul"><li>Uso exclusivamente personal: sin cuentas, perfiles públicos, seguidores ni chat.</li><li>Todos los datos y fotos se guardan solo en el almacenamiento privado de la app en este teléfono.</li><li>Funciona sin conexión a Internet.</li><li>Las copias de seguridad solo se crean cuando tú lo pides.</li></ul></div>
      <div class="card small mut">Versión 1.0 · ${Native.isApp ? 'Android' : 'Navegador'}<br>Las estadísticas se calculan únicamente con tus registros.</div>`;
  }
};

/* =================== MI PROGRESO (fotos) =================== */
const phUI = { seg: 'photos', filter: '' };
SCREENS.photos = {
  full: true,
  render() {
    const list = S.photos.slice().sort((a, b) => (b.date || '').localeCompare(a.date || '') || b.created - a.created).filter(p => !phUI.filter || p.category === phUI.filter || (p.tags || []).includes(phUI.filter));
    const cats = Array.from(new Set(S.photos.map(p => p.category).filter(Boolean)));
    return topbar('Mi progreso', 'Fotos privadas y cronología') + `
      <div class="seg"><button class="${phUI.seg === 'photos' ? 'on' : ''}" data-a="phSeg" data-s="photos">Fotografías</button><button class="${phUI.seg === 'tl' ? 'on' : ''}" data-a="phSeg" data-s="tl">Cronología</button></div>
      ${phUI.seg === 'tl' ? timelineView() : `
      <div class="pick-row" style="margin-bottom:14px">
        <label class="pick">${ic('camera')}Hacer foto<input type="file" accept="image/*" capture="environment" data-i="photoPick"></label>
        <label class="pick">${ic('image')}Galería<input type="file" accept="image/*" data-i="photoPick"></label></div>
      ${cats.length ? `<div class="chips scroll" style="margin-bottom:12px"><button class="chip ${!phUI.filter ? 'on' : ''}" data-a="phFilter" data-f="">Todas</button>${cats.map(c => `<button class="chip ${phUI.filter === c ? 'on' : ''}" data-a="phFilter" data-f="${esc(c)}">${esc(c)}</button>`).join('')}</div>` : ''}
      ${list.length ? `<div class="photo-grid">${list.map(p => `<button data-a="viewPhoto" data-id="${p.id}"><img data-photo="${p.id}" alt=""></button>`).join('')}</div>`
        : emptyBox('welcome', 'Sin fotos todavía', 'Guarda tu progreso físico, tu material, tu espacio o momentos especiales. Son privadas y solo están en tu teléfono.')}`}`;
  }
};
ACTIONS.phSeg = (el) => { phUI.seg = el.dataset.s; refresh(); };
ACTIONS.phFilter = (el) => { phUI.filter = el.dataset.f; refresh(); };
let _pendingPhoto = null;
INPUTS.photoPick = async (el) => {
  const f = el.files && el.files[0]; if (!f) return;
  toast('Procesando foto…', 'image');
  try { _pendingPhoto = await fileToImages(f); } catch (e) { return toast('No se pudo leer la imagen', 'info'); }
  const sid = cur().params && cur().params.session;
  go('photoAdd', { session: sid || '', ready: '1' });
};
SCREENS.photoAdd = {
  full: true,
  render(p) {
    const edit = p.edit ? S.photos.find(x => x.id === p.edit) : null;
    const sid = edit ? edit.sessionId : (p.session || '');
    const meta = edit || { date: sid ? (S.sessions.find(s => s.id === sid) || {}).day || dkey() : dkey(), desc: '', tags: [], category: sid ? 'Ejercicio realizado' : 'Progreso físico' };
    if (!edit && !_pendingPhoto) return topbar('Añadir foto') + `<div class="pick-row"><label class="pick">${ic('camera')}Hacer foto<input type="file" accept="image/*" capture="environment" data-i="photoPick"></label><label class="pick">${ic('image')}Galería<input type="file" accept="image/*" data-i="photoPick"></label></div>`;
    const sessOpts = sessionsDesc().slice(0, 60);
    return topbar(edit ? 'Editar foto' : 'Nueva foto') + `
      ${edit ? `<img class="preview-img" data-photo="${edit.id}" data-kind="full" alt="">` : `<img class="preview-img" src="${_pendingPhoto.full}" alt="">`}
      <div class="card">
        <div class="grid2"><div class="field"><label>Fecha</label><input class="inp" type="date" id="ph-date" value="${esc(meta.date)}"></div>
        <div class="field"><label>Categoría</label><select class="inp" id="ph-cat">${PHOTO_CATEGORIES.map(c => `<option ${c === meta.category ? 'selected' : ''}>${c}</option>`).join('')}</select></div></div>
        <div class="field"><label>Descripción</label><textarea class="inp" id="ph-desc" placeholder="Ej.: Semana 4, me noto más fuerte">${esc(meta.desc)}</textarea></div>
        <div class="field"><label>Etiquetas</label><div class="chips" id="ph-tags">${Array.from(new Set(PHOTO_TAGS.concat(meta.tags || []))).map(t => `<button class="chip ${(meta.tags || []).includes(t) ? 'on' : ''}" data-a="phTag" data-t="${esc(t)}">#${esc(t)}</button>`).join('')}</div>
          <div class="row" style="margin-top:8px"><input class="inp" id="ph-newtag" placeholder="Nueva etiqueta"><button class="btn sm" data-a="phTagAdd">${ic('plus')}</button></div></div>
        <div class="field"><label>Asociar a una sesión</label><select class="inp" id="ph-sess"><option value="">Ninguna</option>${sessOpts.map(s => `<option value="${s.id}" ${s.id === sid ? 'selected' : ''}>${fmtDate(s.start, { day: 'numeric', month: 'short' })} · ${esc(s.title)}</option>`).join('')}</select></div>
      </div>
      <div class="wk-bottom"><button class="btn primary block" data-a="phSave" data-edit="${edit ? edit.id : ''}">${ic('check')} Guardar foto</button></div>`;
  }
};
ACTIONS.phTag = (el) => el.classList.toggle('on');
ACTIONS.phTagAdd = () => { const v = $('#ph-newtag').value.trim().replace(/^#/, ''); if (!v) return; $('#ph-tags').insertAdjacentHTML('beforeend', `<button class="chip on" data-a="phTag" data-t="${esc(v)}">#${esc(v)}</button>`); $('#ph-newtag').value = ''; };
ACTIONS.phSave = async (el) => {
  const tags = $$('#ph-tags .chip.on').map(c => c.dataset.t);
  const meta = { date: $('#ph-date').value || dkey(), category: $('#ph-cat').value, desc: $('#ph-desc').value.trim(), tags, sessionId: $('#ph-sess').value };
  let p;
  if (el.dataset.edit) {
    p = S.photos.find(x => x.id === el.dataset.edit);
    const oldS = p.sessionId; Object.assign(p, meta);
    if (oldS !== p.sessionId) { const o = S.sessions.find(s => s.id === oldS); if (o) o.photoIds = o.photoIds.filter(x => x !== p.id); }
  } else {
    if (!_pendingPhoto) return;
    p = Object.assign({ id: 'p_' + uid(), created: Date.now() }, meta);
    try { await DB.put('photos', p.id, _pendingPhoto); } catch (e) { return toast('No se pudo guardar la foto', 'info'); }
    _photoCache.set(p.id + ':thumb', _pendingPhoto.thumb); _photoCache.set(p.id + ':full', _pendingPhoto.full);
    S.photos.push(p); _pendingPhoto = null;
  }
  if (p.sessionId) { const s = S.sessions.find(x => x.id === p.sessionId); if (s) { s.photoIds = s.photoIds || []; if (!s.photoIds.includes(p.id)) s.photoIds.push(p.id); } }
  save(true); toast('Foto guardada', 'camera');
  nav.stack.pop(); if (cur().name === 'photoAdd') nav.stack.pop(); render('enter-back', true);
};
ACTIONS.viewPhoto = (el) => { closeSheet(); go('photoView', { id: el.dataset.id }); };
SCREENS.photoView = {
  full: true,
  render(p) {
    const ph = S.photos.find(x => x.id === p.id); if (!ph) return topbar('Foto') + '<div class="empty">Foto no encontrada</div>';
    const s = ph.sessionId ? S.sessions.find(x => x.id === ph.sessionId) : null;
    return topbar(esc(ph.category || 'Foto'), ph.date ? fmtDate(parseKey(ph.date).getTime(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '', `<button class="iconbtn" data-a="go" data-to="photoAdd" data-edit="${ph.id}">${ic('edit')}</button>`) + `
      <img class="photo-full" data-photo="${ph.id}" data-kind="full" alt="">
      <div class="card" style="margin-top:12px">${ph.desc ? `<p style="margin:0 0 10px">${esc(ph.desc)}</p>` : ''}<div class="chips">${(ph.tags || []).map(t => `<span class="chip">#${esc(t)}</span>`).join('') || '<span class="small mut">Sin etiquetas</span>'}</div></div>
      ${s ? `<div class="sec-title">Sesión asociada</div>${sessionCard(s)}` : ''}
      <button class="btn block danger" data-a="phDel" data-id="${ph.id}">${ic('trash')} Eliminar foto</button>`;
  }
};
ACTIONS.phDel = (el) => confirmSheet('Eliminar foto', 'La foto se borrará definitivamente de la app.', 'Eliminar', async () => {
  const id = el.dataset.id; S.photos = S.photos.filter(x => x.id !== id); S.sessions.forEach(s => { if (s.photoIds) s.photoIds = s.photoIds.filter(x => x !== id); });
  try { await DB.del('photos', id); } catch (e) { } _photoCache.delete(id + ':thumb'); _photoCache.delete(id + ':full'); save(true); back(); toast('Foto eliminada', 'trash');
});

/* =================== JUSTIFICACIONES =================== */
SCREENS.absence = {
  full: true,
  render(p) {
    const edit = p.id ? S.absences.find(a => a.id === p.id) : null;
    const a = edit || { date: p.k || dkey(), reason: '', note: '' };
    const has = sessionsOn(a.date).length;
    return topbar(edit ? 'Editar justificación' : 'Registrar ausencia', 'No cuenta como sesión realizada', edit ? `<button class="iconbtn" data-a="absDel" data-id="${edit.id}">${ic('trash')}</button>` : '') + `
      <div class="card banner" style="margin-bottom:14px">${Kira.svg('encourage', 64)}<div class="small tx2">Kira lo entiende. Registrar el motivo te ayuda a entender tus periodos sin actividad. El «descanso planificado» no rompe la racha.</div></div>
      <div class="card"><div class="field"><label>Fecha</label><input class="inp" type="date" id="ab-date" max="${dkey()}" value="${a.date}"></div>
      ${has ? `<div class="badge warn" style="margin-bottom:10px">Ese día ya tiene un entrenamiento registrado</div>` : ''}
      <label style="display:block;font-size:12px;color:var(--mut);margin:0 0 8px 2px;font-weight:600">Motivo</label>
      <div class="col" id="ab-reasons">${ABSENCE_REASONS.map(r => `<button class="opt ${a.reason === r.id ? 'on' : ''}" style="border:1px solid var(--line)" data-a="absReason" data-r="${r.id}">${ic(r.icon)} ${r.label}</button>`).join('')}</div>
      <div class="field" style="margin-top:12px"><label>Explicación (opcional)</label><textarea class="inp" id="ab-note" placeholder="Cuéntalo con tus palabras…">${esc(a.note)}</textarea></div></div>
      <div class="wk-bottom"><button class="btn primary block" data-a="absSave" data-id="${edit ? edit.id : ''}">${ic('check')} Guardar</button></div>`;
  }
};
ACTIONS.absReason = (el) => { $$('#ab-reasons .opt').forEach(b => b.classList.toggle('on', b === el)); };
ACTIONS.absSave = (el) => {
  const r = $('#ab-reasons .opt.on'); if (!r) return toast('Elige un motivo', 'info');
  const date = $('#ab-date').value || dkey();
  if (date > dkey()) return toast('Solo para hoy o días pasados', 'info');
  const data = { date, reason: r.dataset.r, note: $('#ab-note').value.trim() };
  if (el.dataset.id) Object.assign(S.absences.find(a => a.id === el.dataset.id), data);
  else { const ex = absenceOn(date); if (ex) Object.assign(ex, data); else S.absences.push(Object.assign({ id: uid(), created: Date.now() }, data)); }
  save(true); toast('Justificación guardada', 'note'); back();
};
ACTIONS.absDel = (el) => confirmSheet('Eliminar justificación', 'Se quitará del calendario.', 'Eliminar', () => { S.absences = S.absences.filter(a => a.id !== el.dataset.id); save(true); back(); });
ACTIONS.newAbsence = (el) => { closeSheet(); go('absence', { k: el.dataset.k }); };
ACTIONS.editAbsence = (el) => { closeSheet(); go('absence', { id: el.dataset.id }); };
SCREENS.absences = {
  full: true,
  render() {
    const list = S.absences.slice().sort((a, b) => b.date.localeCompare(a.date));
    const counts = {}; list.forEach(a => counts[a.reason] = (counts[a.reason] || 0) + 1);
    return topbar('Justificaciones', `${list.length} registradas`, `<button class="iconbtn" data-a="go" data-to="absence">${ic('plus')}</button>`) + (list.length ? `
      <div class="chips" style="margin-bottom:12px">${ABSENCE_REASONS.filter(r => counts[r.id]).map(r => `<span class="chip">${ic(r.icon)} ${r.label}: ${counts[r.id]}</span>`).join('')}</div>
      ${list.map(a => { const r = ABSENCE_REASONS.find(x => x.id === a.reason); return `<button class="list-item" data-a="editAbsence" data-id="${a.id}"><div class="thumb" style="color:var(--warn);width:44px;height:44px">${ic(r ? r.icon : 'note')}</div><div class="grow"><b>${esc(r ? r.label : 'Ausencia')}</b><span class="small mut">${fmtDate(parseKey(a.date).getTime(), { weekday: 'long', day: 'numeric', month: 'long' })}${a.note ? ' · ' + esc(a.note) : ''}</span></div>${ic('chev', 'chev')}</button>`; }).join('')}`
      : emptyBox('rest', 'Sin justificaciones', 'Cuando no puedas entrenar, registra el motivo. Aparecerá en el calendario.', `<button class="btn primary" data-a="go" data-to="absence">${ic('plus')} Registrar ausencia</button>`));
  }
};

/* =================== BIENVENIDA =================== */
SCREENS.onboarding = {
  full: true,
  render() {
    return `<div class="onb">${Kira.svg('welcome', 170)}
      <h1>KIRA <span>TRAINING</span></h1><p class="lema">Disciplina, constancia y progreso.<br>Kira te acompaña.</p>
      <div class="card">
        <div class="field"><label>¿Cómo te llamas?</label><input class="inp" id="ob-name" placeholder="Tu nombre" autocomplete="off"></div>
        <div class="grid2"><div class="field"><label>Edad (opcional)</label><input class="inp" id="ob-age" inputmode="numeric"></div>
        <div class="field"><label>Aviso de buenos días</label><input class="inp" type="time" id="ob-time" value="${S.notif.morning.time}"></div></div>
        <div class="small mut" style="margin-bottom:12px">Tu rutina semanal ya está cargada (lunes a sábado, domingo descanso) y equipamiento: 2 mancuernas de 3 a 10 kg + elíptica. Todo es editable.</div>
        <button class="btn primary block" data-a="obStart">${ic('play')} Empezar</button></div></div>`;
  }
};
ACTIONS.obStart = () => {
  const name = $('#ob-name').value.trim(); if (!name) return toast('Escribe tu nombre', 'info');
  S.profile.name = name; S.profile.age = $('#ob-age').value.trim(); S.profile.startDate = dkey();
  if ($('#ob-time').value) S.notif.morning.time = $('#ob-time').value;
  save(true); Native.requestNotifications();
  nav.stack = [{ name: 'home', params: {} }]; render('enter');
  toast(`¡Bienvenido, ${name}! Kira está lista`, 'heart');
};
