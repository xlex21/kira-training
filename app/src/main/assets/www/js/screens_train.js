/* KIRA TRAINING — Inicio, Entrenar, Rutina, Biblioteca, Sesión activa, Resumen */
'use strict';

/* =================== INICIO =================== */
function greeting() { const h = new Date().getHours(); return h < 6 ? 'Buenas noches' : h < 14 ? 'Buenos días' : h < 21 ? 'Buenas tardes' : 'Buenas noches'; }

SCREENS.home = {
  render() {
    const now = new Date(), wd = now.getDay(), ni = planNextIndex(), r = S.plan.sessions[ni] || { title: 'Sin plan', items: [] }, today = dkey();
    const todaySess = sessionsOn(today);
    const trainedToday = todaySess.some(s => s.exercises.length);
    const ellToday = todaySess.reduce((a, s) => a + (s.elliptical && s.elliptical.done ? s.elliptical.sec : 0), 0);
    const st = streakInfo(), w = weekInfo();
    const name = S.profile.name ? esc(S.profile.name.split(' ')[0]) : '';
    let mood = 'welcome';
    if (trainedToday) mood = 'congrats';
    else if (st.brokenRecently) mood = 'encourage';
    else if (st.current >= 3) mood = 'streak';
    const phrase = PHRASES[dayOfYear(now) % PHRASES.length];
    const last = sessionsDesc()[0];
    const all = S.sessions.reduce((a, s) => a + (s.dur || 0), 0);
    const pct = w.planned ? Math.min(1, w.done / w.planned) : 0;
    const C = 2 * Math.PI * 33;
    const last7 = statsFor('7');
    const goals = pendingGoals();

    let banner = '';
    if (st.brokenRecently && !trainedToday) banner = `<div class="card glow banner">${Kira.svg('encourage', 64)}<div class="grow"><b class="h" style="font-size:18px">La racha se ha cortado</b><div class="small tx2">No pasa nada. Lo importante es volver. Hoy puede ser el día 1 de una racha nueva.</div></div></div>`;
    else if (!S.sessions.length) banner = `<div class="card glow banner">${Kira.svg('motivate', 64)}<div class="grow"><b class="h" style="font-size:18px">¡Primer entrenamiento!</b><div class="small tx2">Cuando completes tu primera sesión, aquí aparecerá tu progreso real.</div></div></div>`;

    const exNames = r.items.filter(i => { const e = exById(i.exId); return e && !['Estiramientos', 'Movilidad'].includes(e.group) && i.exId !== 'warmup_ell'; }).map(i => esc(exName(i.exId)));
    const todayCard = `
      <div class="card hero glow">
        <span class="badge">SIGUIENTE · SESIÓN ${ni + 1} DE ${S.plan.sessions.length}</span>
        <div class="today-title">${esc(r.title)}</div>
        <div class="today-ex">${exNames.join(' · ') || 'Sin ejercicios'}${r.elliptical && S.equipment.elliptical ? ` · elíptica ${r.ellTarget} min` : ''}</div>
        ${trainedToday ? `<div class="badge ok" style="margin-bottom:12px">${ic('check')} Hoy ya has entrenado</div>` : `<div class="small mut" style="margin:-4px 0 12px">¿Cansado? Descansar también cuenta: 1–2 días de recuperación no rompen la racha.</div>`}
        ${S.active
          ? `<button class="btn primary block pulse" data-a="openWorkout">${ic('play')} Continuar entrenamiento</button>`
          : `<button class="btn primary block ${trainedToday ? '' : 'pulse'}" data-a="startToday">${ic('play')} ${trainedToday ? 'Entrenar de nuevo' : 'Empezar entrenamiento'}</button>`}
      </div>`;

    return `<div class="stagger">
      <div class="hello">${Kira.svg(mood, 78)}<div class="grow"><h1>${greeting()}${name ? ',<br>' + name : ''}</h1><div class="date">${fmtDate(now)}</div></div>
        <button class="iconbtn" data-a="go" data-to="photos" aria-label="Mi progreso">${ic('camera')}</button></div>
      <p class="quote">${esc(phrase)}</p>
      ${banner}
      ${todayCard}
      ${S.equipment.elliptical ? `<div class="card row tap" data-a="startElliptical">
        <div class="stat" style="padding:0;border:0;background:none"><div class="ic" style="margin:0">${ic('elliptical')}</div></div>
        <div class="grow"><b>Elíptica <span class="mut small">· opcional</span></b><div class="small mut">${ellToday ? `Hoy: ${Math.round(ellToday / 60)} min registrados` : `Objetivo: ${planEllTarget(ni)} min a ritmo moderado`}</div></div>
        <span class="btn sm ${ellToday ? '' : 'ghost'}">${ellToday ? ic('plus') : ic('play')}</span></div>` : ''}

      <div class="card">
        <div class="row"><div class="grow"><h3 style="margin:0">Progreso semanal</h3>
          <div class="small mut">${w.done} de ${w.planned} sesiones esta semana</div>
          <div class="flame" style="margin-top:10px">${ic('flame')}<span class="h" style="font-size:26px">${st.current}</span><span class="small mut">día${st.current === 1 ? '' : 's'} de racha · mejor ${st.best}</span></div></div>
          <div class="ring"><svg viewBox="0 0 78 78"><circle cx="39" cy="39" r="33" fill="none" stroke="var(--s3)" stroke-width="8"/><circle cx="39" cy="39" r="33" fill="none" stroke="var(--acc)" stroke-width="8" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct)}" style="filter:drop-shadow(0 0 4px rgba(255,42,68,.8))"/></svg><div class="rv">${Math.round(pct * 100)}%</div></div></div>
        <div class="week">${w.days.map(d => `<div class="wd ${d.active ? 'done' : d.rest ? 'rest' : d.absence ? 'abs' : ''} ${d.today ? 'today' : ''}">${DAY_SHORT[d.wd]}<i>${d.active ? ic('check') : d.rest ? ic('moon') : d.absence ? ic('note') : ''}</i></div>`).join('')}</div>
      </div>

      <div class="grid3">
        <div class="stat"><div class="ic">${ic('clock')}</div><div class="v">${Math.round(w.secs / 60)}<small>min</small></div><div class="l">Esta semana</div></div>
        <div class="stat"><div class="ic">${ic('timer')}</div><div class="v">${Math.round(all / 60)}<small>min</small></div><div class="l">Acumulados</div></div>
        <div class="stat"><div class="ic">${ic('dumbbell')}</div><div class="v">${S.sessions.length}</div><div class="l">Sesiones</div></div>
      </div>

      <div class="sec-title">Último entrenamiento ${last ? `<button data-a="tab" data-tab="sessions">Ver todo</button>` : ''}</div>
      ${last ? sessionCard(last) : `<div class="card small mut">Todavía no hay entrenamientos registrados.</div>`}

      <div class="sec-title">Actividad · 7 días</div>
      <div class="card"><div class="grid2">
        <div class="kv" style="border:0"><span>Sesiones</span><b>${last7.count}</b></div>
        <div class="kv" style="border:0"><span>Series</span><b>${last7.sets}</b></div>
        <div class="kv" style="border:0"><span>Volumen</span><b>${fmtNum(last7.vol)} kg</b></div>
        <div class="kv" style="border:0"><span>Elíptica</span><b>${Math.round(last7.ell / 60)} min</b></div>
      </div></div>

      <div class="sec-title">Objetivos pendientes <button data-a="go" data-to="goals">Gestionar</button></div>
      <div class="card">${goals.length ? goals.map(({ g, p }) => goalRow(g, p)).join('') : `<div class="row">${ic('check', 'acc')}<span class="small tx2">No tienes objetivos pendientes. ¡Todo al día!</span></div>`}</div>

      <button class="list-item" data-a="go" data-to="absence">${'<div class="thumb">' + ic('note') + '</div>'}<div class="grow"><b>¿Hoy no puedes entrenar?</b><span class="small mut">Registra el motivo para entender tus pausas</span></div>${ic('chev', 'chev')}</button>
    </div>`;
  }
};

function goalRow(g, p) {
  return `<div class="goal">${p.manual ? `<button class="check ${p.done ? 'on' : ''}" data-a="goalCheck" data-id="${g.id}">${ic('check')}</button>` : `<div class="check" style="border-color:var(--acc);color:var(--acc)">${ic('target')}</div>`}
    <div class="grow"><div class="small" style="font-weight:600">${esc(p.label)}</div>${p.manual ? '' : `<div class="bar" style="margin-top:6px"><i style="width:${Math.round(p.pct * 100)}%"></i></div>`}</div>
    ${p.manual ? '' : `<span class="small mut">${p.unit === ' kg' ? fmtKg(p.v) : p.v}/${p.target}${p.unit}</span>`}</div>`;
}

function sessionCard(s) {
  const t = sessionTotals(s);
  return `<button class="list-item" data-a="openSession" data-id="${s.id}" style="align-items:flex-start">
    <div class="thumb" style="background:var(--accs);color:var(--acc)">${s.exercises.length ? Figure.still(s.exercises[0] && exById(s.exercises[0].exId) ? exById(s.exercises[0].exId).anim : '') : ic('elliptical')}</div>
    <div class="grow"><b class="ellip">${esc(s.title)}</b>
      <div class="small mut">${fmtDate(s.start, { weekday: 'short', day: 'numeric', month: 'short' })} · ${fmtTime(s.start)} · ${fmtMin(s.dur)}</div>
      <div class="chips" style="margin-top:6px;gap:5px">${t.sets ? `<span class="badge mut">${t.sets} series</span>` : ''}${t.vol ? `<span class="badge mut">${fmtNum(t.vol)} kg</span>` : ''}${t.ell ? `<span class="badge">${ic('elliptical')} ${Math.round(t.ell / 60)} min</span>` : ''}${(s.prs || []).length ? `<span class="badge">${ic('trophy')} ${s.prs.length}</span>` : ''}${(s.photoIds || []).length ? `<span class="badge mut">${ic('camera')} ${s.photoIds.length}</span>` : ''}</div></div>
    ${ic('chev', 'chev')}</button>`;
}

ACTIONS.goalCheck = (el) => { const g = S.goals.find(x => x.id === el.dataset.id); if (g) { g.done = !g.done; save(); refresh(); if (g.done) toast('¡Objetivo cumplido!', 'trophy'); } };
ACTIONS.openSession = (el) => go('session', { id: el.dataset.id });
ACTIONS.openWorkout = () => { if (S.active) go('workout'); };
ACTIONS.startToday = () => startWorkout({ plan: planNextIndex() });
ACTIONS.startElliptical = () => startWorkout({ ellipticalOnly: true });

/* =================== ENTRENAR =================== */
SCREENS.train = {
  render() {
    const wd = new Date().getDay();
    return `<div class="top"><h1>Entrenar<small>Plan de 4 sesiones · fuerza, movilidad y fútbol</small></h1><button class="iconbtn" data-a="trainMenu">${ic('dots')}</button></div>
    <div class="stagger">
      ${S.active ? `<div class="card glow row tap" data-a="openWorkout">${Kira.svg('train', 56)}<div class="grow"><b class="h" style="font-size:18px">Sesión en curso</b><div class="small mut">${esc(S.active.title)} · <span data-clock="session">${fmtDur((Date.now() - S.active.start) / 1000)}</span></div></div><span class="btn sm primary">${ic('play')}</span></div>` : ''}
      <div class="grid2">
        <button class="card tap" style="margin:0;text-align:left" data-a="startEmpty"><div class="stat" style="padding:0;border:0;background:none"><div class="ic">${ic('plus')}</div></div><b>Entreno libre</b><div class="small mut">Elige ejercicios sobre la marcha</div></button>
        <button class="card tap" style="margin:0;text-align:left" data-a="startElliptical"><div class="stat" style="padding:0;border:0;background:none"><div class="ic">${ic('elliptical')}</div></div><b>Solo elíptica</b><div class="small mut">Cronómetro · ${S.equipment.ellipticalTarget} min</div></button>
        <button class="card tap" style="margin:0;text-align:left" data-a="go" data-to="library"><div class="stat" style="padding:0;border:0;background:none"><div class="ic">${ic('book')}</div></div><b>Biblioteca</b><div class="small mut">Técnica y animaciones</div></button>
        <button class="card tap" style="margin:0;text-align:left" data-a="go" data-to="absence"><div class="stat" style="padding:0;border:0;background:none"><div class="ic">${ic('note')}</div></div><b>Ausencia</b><div class="small mut">Registrar por qué no entrenas</div></button>
      </div>
      <div class="sec-title">Mi plan · ${S.plan.sessions.length} sesiones en orden <button data-a="planAdd">+ Sesión</button></div>
      ${S.plan.sessions.map((r, i) => { const nx = i === planNextIndex(); return `
        <div class="day-row ${nx ? 'today' : ''}">
          <div class="dn">${i + 1}</div>
          <div class="grow" data-a="go" data-to="routine" data-day="${i}"><b class="ellip" style="display:block">${esc(r.title)}</b>
            <span class="small mut">${nx ? '<b class="acc">Siguiente</b> · ' : ''}${r.items.length} ejercicios · ${r.items.reduce((a, it) => a + it.sets.length, 0)} series${r.elliptical && S.equipment.elliptical ? ' · elíptica ' + r.ellTarget + ' min' : ''}</span></div>
          <button class="iconbtn" data-a="go" data-to="routine" data-day="${i}" aria-label="Editar">${ic('edit')}</button>
          <button class="iconbtn" style="background:var(--acc);border-color:var(--acc);color:#fff" data-a="startDay" data-day="${i}" aria-label="Empezar">${ic('play')}</button>
        </div>`; }).join('')}
      <details class="card" style="margin-top:6px"><summary class="h" style="font-size:17px;cursor:pointer">Indicaciones generales</summary>
        <ul class="bul" style="margin-top:10px">${(S.plan.notes || []).map(n => `<li>${esc(n)}</li>`).join('')}</ul></details>
    </div>`;
  }
};
ACTIONS.startDay = (el) => startWorkout({ plan: +el.dataset.day });
ACTIONS.planAdd = () => { S.plan.sessions.push({ id: uid(), title: 'Nueva sesión', sub: '', elliptical: false, ellTarget: 20, items: [] }); save(); go('routine', { day: S.plan.sessions.length - 1 }); };
ACTIONS.startEmpty = () => startWorkout({ empty: true });
ACTIONS.trainMenu = () => openSheet(`<h2>Plan</h2>
  <button class="opt" data-a="resetRoutine">${ic('repeat')} Restaurar plan de 4 sesiones</button>
  <button class="opt" data-a="go" data-to="library" onclick="closeSheet()">${ic('book')} Biblioteca de ejercicios</button>
  <button class="opt" data-a="go" data-to="calendar" onclick="closeSheet()">${ic('calendar')} Calendario de actividad</button>`);
ACTIONS.resetRoutine = () => confirmSheet('Restaurar plan', 'Se sustituirá tu plan actual por el plan original de 4 sesiones. Tus sesiones guardadas no se modifican.', 'Restaurar', () => { S.plan = defaultPlan(); save(); refresh(); toast('Plan restaurado'); });

/* =================== EDITOR DE RUTINA =================== */
SCREENS.routine = {
  full: true,
  render(p) {
    const d = +p.day, r = S.plan.sessions[d];
    if (!r) return topbar('Sesión') + '<div class="empty">No encontrada</div>';
    return topbar('Sesión ' + (d + 1), 'Edita esta sesión del plan', `<button class="iconbtn" data-a="planDel" data-day="${d}">${ic('trash')}</button>`) + `
      <div class="card">
        <div class="field"><label>Nombre de la sesión</label><input class="inp" value="${esc(r.title)}" data-i="rtTitle" data-day="${d}" data-key="rt-title"></div>
        ${S.equipment.elliptical ? `<div class="setting"><div class="ic">${ic('elliptical')}</div><div class="grow"><b>Cardio en elíptica</b><span>Aparece en la sesión con cronómetro</span></div>${toggle(r.elliptical, `data-i="rtEll" data-day="${d}"`)}</div>
        ${r.elliptical ? `<div class="field" style="margin-top:10px"><label>Minutos de elíptica</label><input class="inp" inputmode="numeric" value="${r.ellTarget}" data-i="rtEllT" data-day="${d}" data-key="rt-ellt"></div>` : ''}` : ''}
        <div class="row" style="margin-top:8px"><button class="btn xs" data-a="planMove" data-day="${d}" data-dir="-1" ${d === 0 ? 'disabled' : ''}>${ic('up')} Antes</button><button class="btn xs" data-a="planMove" data-day="${d}" data-dir="1" ${d === S.plan.sessions.length - 1 ? 'disabled' : ''}>${ic('down')} Después</button></div>
      </div>
      ${r.items.map((it, ii) => routineItem(d, it, ii, r.items.length)).join('')}
      <button class="btn block ghost" data-a="go" data-to="library" data-pick="routine" data-day="${d}">${ic('plus')} Añadir ejercicio</button>
      <div class="wk-bottom"><button class="btn primary block" data-a="back">${ic('check')} Guardar</button></div>`;
  }
};
function routineItem(d, it, ii, n) {
  const ex = exById(it.exId) || { name: 'Eliminado', type: 'weight' };
  const timed = ex.type === 'time', bw = ex.type === 'reps';
  return `<div class="ex-card">
    <div class="ex-head"><div class="thumb">${Figure.still(ex.anim)}</div><div class="grow"><div class="name">${esc(ex.name)}</div><div class="sub">${it.target ? esc(it.target) + ' · ' : ''}descanso ${it.rest}s</div></div>
      <div class="reorder"><button data-a="rtMove" data-day="${d}" data-ii="${ii}" data-dir="-1" ${ii === 0 ? 'disabled' : ''}>${ic('up')}</button><button data-a="rtMove" data-day="${d}" data-ii="${ii}" data-dir="1" ${ii === n - 1 ? 'disabled' : ''}>${ic('down')}</button></div>
      <button class="iconbtn" data-a="rtDel" data-day="${d}" data-ii="${ii}">${ic('trash')}</button></div>
    <table class="sets"><tr><th>SERIE</th>${timed ? '<th>SEGUNDOS</th>' : bw ? '<th>REPS</th>' : '<th>KG</th><th>REPS</th>'}<th></th></tr>
    ${it.sets.map((s, si) => `<tr class="set"><td class="n">${si + 1}</td>
      ${timed ? `<td><input inputmode="numeric" value="${s.sec ?? ''}" data-i="rtSet" data-day="${d}" data-ii="${ii}" data-si="${si}" data-f="sec" data-key="rt${ii}-${si}-sec"></td>`
        : bw ? `<td><input inputmode="numeric" value="${s.reps ?? ''}" data-i="rtSet" data-day="${d}" data-ii="${ii}" data-si="${si}" data-f="reps" data-key="rt${ii}-${si}-reps"></td>`
        : `<td><input inputmode="decimal" value="${s.kg ?? ''}" data-i="rtSet" data-day="${d}" data-ii="${ii}" data-si="${si}" data-f="kg" data-key="rt${ii}-${si}-kg"></td><td><input inputmode="numeric" value="${s.reps ?? ''}" data-i="rtSet" data-day="${d}" data-ii="${ii}" data-si="${si}" data-f="reps" data-key="rt${ii}-${si}-reps"></td>`}
      <td class="ck"><button data-a="rtDelSet" data-day="${d}" data-ii="${ii}" data-si="${si}">${ic('minus')}</button></td></tr>`).join('')}
    </table>
    <div class="ex-actions"><button class="btn xs" data-a="rtAddSet" data-day="${d}" data-ii="${ii}">${ic('plus')} Serie</button>
      <select class="inp" style="height:32px;width:auto;font-size:13px;border-radius:10px" data-i="rtRest" data-day="${d}" data-ii="${ii}">${[10, 20, 30, 45, 60, 75, 90, 120, 150, 180].map(v => `<option value="${v}" ${v === it.rest ? 'selected' : ''}>Descanso ${v}s</option>`).join('')}</select></div>
  </div>`;
}
INPUTS.rtTitle = (el) => { S.plan.sessions[el.dataset.day].title = el.value; save(); };
INPUTS.rtEllT = (el) => { S.plan.sessions[el.dataset.day].ellTarget = Math.max(1, num(el.value)); save(); };
ACTIONS.planMove = (el) => { const a = S.plan.sessions, i = +el.dataset.day, j = i + +el.dataset.dir; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; save(); replace('routine', { day: j }); };
ACTIONS.planDel = (el) => confirmSheet('Eliminar sesión', 'Se quitará del plan. Tus entrenamientos guardados no se modifican.', 'Eliminar', () => { S.plan.sessions.splice(+el.dataset.day, 1); save(); back(); });
INPUTS.rtEll = (el) => { S.plan.sessions[el.dataset.day].elliptical = el.checked; save(); refresh(); };
INPUTS.rtSet = (el) => { const it = S.plan.sessions[el.dataset.day].items[el.dataset.ii]; it.sets[el.dataset.si][el.dataset.f] = num(el.value); save(); };
INPUTS.rtRest = (el) => { S.plan.sessions[el.dataset.day].items[el.dataset.ii].rest = +el.value; save(); refresh(); };
ACTIONS.rtAddSet = (el) => { const it = S.plan.sessions[el.dataset.day].items[el.dataset.ii]; const last = it.sets[it.sets.length - 1] || { kg: S.equipment.minKg, reps: 12 }; it.sets.push(Object.assign({}, last)); save(); refresh(); };
ACTIONS.rtDelSet = (el) => { const it = S.plan.sessions[el.dataset.day].items[el.dataset.ii]; if (it.sets.length > 1) { it.sets.splice(el.dataset.si, 1); save(); refresh(); } else toast('Mínimo una serie', 'info'); };
ACTIONS.rtMove = (el) => { const a = S.plan.sessions[el.dataset.day].items, i = +el.dataset.ii, j = i + +el.dataset.dir; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; save(); refresh(); };
ACTIONS.rtDel = (el) => { const a = S.plan.sessions[el.dataset.day].items; const n = exName(a[el.dataset.ii].exId); a.splice(el.dataset.ii, 1); save(); refresh(); toast(`${n} eliminado de la rutina`, 'trash'); };

/* =================== BIBLIOTECA =================== */
const lib = { q: '', g: '' };
SCREENS.library = {
  render(p) {
    const pick = p.pick;
    const list = allExercises().filter(e => (!lib.g || e.group === lib.g) && (!lib.q || (e.name + ' ' + e.group + ' ' + (e.muscles || []).join(' ')).toLowerCase().includes(lib.q.toLowerCase())));
    return topbar(pick ? 'Añadir ejercicio' : 'Biblioteca', `${allExercises().length} ejercicios con técnica`, pick ? '' : `<button class="iconbtn" data-a="go" data-to="exerciseNew">${ic('plus')}</button>`) + `
      <div class="search">${ic('search')}<input class="inp" placeholder="Buscar ejercicio o músculo" value="${esc(lib.q)}" data-i="libQ" data-key="libq"></div>
      <div class="chips scroll" style="margin-bottom:14px"><button class="chip ${!lib.g ? 'on' : ''}" data-a="libG" data-g="">Todos</button>${GROUPS.map(g => `<button class="chip ${lib.g === g ? 'on' : ''}" data-a="libG" data-g="${g}">${g}</button>`).join('')}</div>
      <div id="lib-list">${libList(list, p)}</div>`;
  }
};
function libList(list, p) {
  if (!list.length) return `<div class="empty"><b>Sin resultados</b>Prueba con otra búsqueda.</div>`;
  return list.map(e => `<button class="list-item" data-a="${p.pick ? 'libPick' : 'openExercise'}" data-id="${e.id}" data-pick="${p.pick || ''}" data-day="${p.day ?? ''}">
    <div class="thumb">${Figure.still(e.anim)}</div><div class="grow"><b class="ellip">${esc(e.name)}</b><span class="small mut">${esc(e.group)} · ${e.type === 'time' ? 'por tiempo' : e.type === 'reps' ? 'peso corporal' : e.type === 'cardio' ? 'cardio' : 'mancuernas'}${e.custom ? ' · personalizado' : ''}</span></div>
    ${p.pick ? `<span class="iconbtn" style="width:34px;height:34px;color:var(--acc)">${ic('plus')}</span>` : ic('chev', 'chev')}</button>`).join('');
}
INPUTS.libQ = (el) => { lib.q = el.value; const c = cur(); $('#lib-list').innerHTML = libList(allExercises().filter(e => (!lib.g || e.group === lib.g) && (!lib.q || (e.name + ' ' + e.group + ' ' + (e.muscles || []).join(' ')).toLowerCase().includes(lib.q.toLowerCase()))), c.params); };
ACTIONS.libG = (el) => { lib.g = el.dataset.g; refresh(); };
ACTIONS.openExercise = (el) => go('exercise', { id: el.dataset.id });
ACTIONS.libPick = (el) => {
  const ex = exById(el.dataset.id); if (!ex) return;
  if (el.dataset.pick === 'routine') {
    const d = +el.dataset.day;
    S.plan.sessions[d].items.push({ exId: ex.id, target: '', rest: ex.type === 'time' ? 45 : S.prefs.rest, sets: Array.from({ length: 3 }, () => ex.type === 'time' ? { sec: 30 } : ex.type === 'reps' ? { reps: 12 } : { kg: S.equipment.minKg, reps: 12 }) });
  } else if (el.dataset.pick === 'workout' && S.active) {
    if (ex.type === 'cardio') { S.active.elliptical.enabled = true; }
    else S.active.exercises.push({ exId: ex.id, rest: ex.type === 'time' ? 45 : S.prefs.rest, note: '', sets: planSets(ex, Array.from({ length: 3 }, () => ex.type === 'time' ? { sec: 30 } : ex.type === 'reps' ? { reps: 12 } : { kg: S.equipment.minKg, reps: 12 })) });
  }
  save(); toast(`${ex.name} añadido`); back();
};

/* --------- nuevo ejercicio personalizado --------- */
SCREENS.exerciseNew = {
  full: true,
  render() {
    return topbar('Nuevo ejercicio', 'Se añadirá a tu biblioteca') + `<div class="card">
      <div class="field"><label>Nombre</label><input class="inp" id="nx-name" placeholder="Ej.: Press Arnold"></div>
      <div class="grid2"><div class="field"><label>Grupo muscular</label><select class="inp" id="nx-group">${GROUPS.map(g => `<option>${g}</option>`).join('')}</select></div>
      <div class="field"><label>Registro</label><select class="inp" id="nx-type"><option value="weight">Peso + reps</option><option value="reps">Solo reps</option><option value="time">Tiempo</option></select></div></div>
      <div class="field"><label>Músculos implicados (separados por comas)</label><input class="inp" id="nx-mus"></div>
      <div class="field"><label>Material</label><input class="inp" id="nx-eq" value="2 mancuernas"></div>
      <div class="field"><label>Explicación paso a paso (una línea por paso)</label><textarea class="inp" id="nx-steps"></textarea></div>
      <div class="field"><label>Errores frecuentes (una línea por error)</label><textarea class="inp" id="nx-err"></textarea></div>
      <div class="field"><label>Seguridad</label><textarea class="inp" id="nx-safe"></textarea></div></div>
      <div class="wk-bottom"><button class="btn primary block" data-a="saveExercise">${ic('check')} Guardar ejercicio</button></div>`;
  }
};
ACTIONS.saveExercise = () => {
  const name = $('#nx-name').value.trim(); if (!name) return toast('Escribe un nombre', 'info');
  const lines = (id) => $(id).value.split('\n').map(s => s.trim()).filter(Boolean);
  S.customExercises.push({ id: 'c_' + uid(), custom: true, name, group: $('#nx-group').value, type: $('#nx-type').value, anim: '', muscles: $('#nx-mus').value.split(',').map(s => s.trim()).filter(Boolean), equipment: [$('#nx-eq').value.trim()].filter(Boolean), start: '', steps: lines('#nx-steps'), execution: '', errors: lines('#nx-err'), safety: lines('#nx-safe') });
  save(); toast('Ejercicio creado'); back();
};

/* --------- detalle de ejercicio --------- */
const figState = { speed: 1, paused: false };
SCREENS.exercise = {
  full: true,
  render(p) {
    const e = exById(p.id); if (!e) return topbar('Ejercicio') + '<div class="empty">No encontrado</div>';
    const hb = historicBest(e.id), lp = lastPerformance(e.id);
    const sec = (t, body) => body ? `<div class="card"><h3>${t}</h3>${body}</div>` : '';
    const ul = (a, cls = '') => a && a.length ? `<ul class="bul ${cls}">${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
    return topbar(esc(e.name), esc(e.group), e.custom ? `<button class="iconbtn" data-a="delExercise" data-id="${e.id}">${ic('trash')}</button>` : '') + `
      <div class="fig-box" id="fig">${Figure.still(e.anim)}<div class="fig-ctrl"><button data-a="figPause">${ic(figState.paused ? 'play' : 'pause')}</button><button class="${figState.speed === .5 ? 'on' : ''}" data-a="figSpeed" data-s=".5">0.5×</button><button class="${figState.speed === 1 ? 'on' : ''}" data-a="figSpeed" data-s="1">1×</button></div></div>
      ${!e.anim ? `<div class="small mut center" style="margin:-6px 0 12px">Ilustración explicativa (ejercicio personalizado sin animación).</div>` : ''}
      <div class="chips" style="margin-bottom:14px">${(e.muscles || []).map(m => `<span class="chip">${esc(m)}</span>`).join('')}</div>
      ${hb || lp ? `<div class="card glow"><h3>Tu historial</h3><div class="grid3">
        <div><div class="h" style="font-size:24px">${lp ? (e.type === 'time' ? lp.sets.map(s => s.sec + 's')[0] : e.type === 'reps' ? lp.sets[0].reps : fmtKg(lp.sets[0].kg) + ' kg') : '—'}</div><div class="tiny mut">Último</div></div>
        <div><div class="h" style="font-size:24px">${hb ? (e.type === 'time' ? hb.sec + 's' : e.type === 'reps' ? hb.reps : fmtKg(hb.kg) + ' kg') : '—'}</div><div class="tiny mut">Mejor</div></div>
        <div><div class="h" style="font-size:24px">${hb && hb.rm ? fmtKg(Math.round(hb.rm * 10) / 10) : '—'}</div><div class="tiny mut">1RM est.</div></div></div>
        ${e.type === 'weight' ? `<div class="chart-box sm" style="margin-top:12px"><canvas id="exchart"></canvas></div>` : ''}</div>` : ''}
      ${sec('Material necesario', ul(e.equipment))}
      ${sec('Posición inicial', e.start ? `<p class="tx2" style="margin:0">${esc(e.start)}</p>` : '')}
      ${sec('Paso a paso', e.steps && e.steps.length ? `<ol class="steps">${e.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>` : '')}
      ${sec('Ejecución correcta', e.execution ? `<p class="tx2" style="margin:0">${esc(e.execution)}</p>` : '')}
      ${sec('Errores frecuentes', ul(e.errors, 'err'))}
      ${sec('Recomendaciones de seguridad', ul(e.safety))}`;
  },
  mount(el, p) {
    const e = exById(p.id); if (!e) return;
    if (e.anim && !figState.paused) {
      const box = $('#fig', el); const ctrl = box.querySelector('.fig-ctrl');
      const holder = document.createElement('div'); holder.style.cssText = 'position:absolute;inset:0';
      box.innerHTML = ''; box.appendChild(holder); box.appendChild(ctrl);
      ui.stops.push(Figure.play(holder, e.anim, { speed: figState.speed }));
    }
    const cv = $('#exchart', el);
    if (cv) {
      const pts = S.sessions.slice().sort((a, b) => a.start - b.start).map(s => { const x = s.exercises.find(q => q.exId === e.id); if (!x) return null; const b = bestOf(x.sets.filter(t => t.done)); return b.kg ? { x: fmtDate(s.start, { day: 'numeric', month: 'short' }), y: b.kg } : null; }).filter(Boolean);
      makeChart(cv, { type: 'line', data: { labels: pts.map(p => p.x), datasets: [{ data: pts.map(p => p.y), borderColor: '#ff2a44', backgroundColor: redGradient(cv), fill: true, tension: .35, pointRadius: 3, pointBackgroundColor: '#ff2a44' }] }, options: { scales: { y: { beginAtZero: false, ticks: { callback: v => v + ' kg' } } }, plugins: { tooltip: { callbacks: { label: c => `${fmtKg(c.parsed.y)} kg` } } } } });
    }
  }
};
ACTIONS.figPause = () => { figState.paused = !figState.paused; refresh(); };
ACTIONS.figSpeed = (el) => { figState.speed = +el.dataset.s; figState.paused = false; refresh(); };
ACTIONS.delExercise = (el) => confirmSheet('Eliminar ejercicio', 'Se quitará de tu biblioteca. Las sesiones guardadas conservan sus datos.', 'Eliminar', () => { S.customExercises = S.customExercises.filter(x => x.id !== el.dataset.id); save(); back(); });

/* =================== SESIÓN ACTIVA =================== */
function planSets(ex, plan) {
  const prev = lastPerformance(ex.id);
  return plan.map((p, i) => {
    const pv = prev && (prev.sets[i] || prev.sets[prev.sets.length - 1]);
    if (ex.type === 'time') return { sec: pv ? pv.sec : p.sec, done: false };
    if (ex.type === 'reps') return { reps: pv ? pv.reps : p.reps, done: false };
    return { kg: pv ? pv.kg : p.kg, reps: pv ? pv.reps : p.reps, done: false };
  });
}
function newElliptical(enabled) { return { enabled: !!enabled, done: false, sec: 0, running: false, startedAt: 0, distance: '', calories: '', level: '', note: '' }; }

function startWorkout(opts = {}) {
  if (S.active) {
    return confirmSheet('Ya hay una sesión en curso', `«${esc(S.active.title)}» sigue abierta. ¿Quieres continuarla o descartarla y empezar otra?`, 'Descartar y empezar nueva', () => { S.active = null; startWorkout(opts); }, true);
  }
  const wd = new Date().getDay();
  let title = 'Entreno libre', exercises = [], ell = newElliptical(false), planIdx = null, ellTarget = S.equipment.ellipticalTarget;
  if (opts.ellipticalOnly) { title = 'Elíptica'; ell = newElliptical(true); }
  else if (opts.fromSession) {
    const s = opts.fromSession; title = s.title;
    exercises = s.exercises.map(e => ({ exId: e.exId, rest: e.rest || S.prefs.rest, note: '', sets: e.sets.map(st => ({ kg: st.kg, reps: st.reps, sec: st.sec, done: false })) }));
    ell = newElliptical(!!s.elliptical);
    planIdx = s.planIdx ?? null; if (planIdx !== null) ellTarget = planEllTarget(planIdx);
  } else if (!opts.empty && opts.plan !== undefined && S.plan.sessions[opts.plan]) {
    const r = S.plan.sessions[opts.plan]; planIdx = opts.plan; title = r.title; ellTarget = planEllTarget(opts.plan);
    exercises = r.items.map(it => { const ex = exById(it.exId); return ex ? { exId: it.exId, rest: it.rest, note: '', target: it.target || '', plan: it.sets.map(x => Object.assign({}, x)), sets: planSets(ex, it.sets) } : null; }).filter(Boolean);
    ell = newElliptical(r.elliptical && S.equipment.elliptical);
  }
  S.active = { id: uid(), start: Date.now(), title, planIdx, ellTarget, exercises, elliptical: ell, note: '', restEnd: 0, restTotal: 0, setTimer: null };
  save(true);
  go('workout');
}

function wkTotals() {
  const a = S.active; let sets = 0, vol = 0, reps = 0;
  for (const e of a.exercises) for (const s of e.sets) if (s.done) { sets++; reps += +s.reps || 0; vol += (+s.kg || 0) * (+s.reps || 0); }
  return { sets, vol, reps };
}
function ellElapsed(e) { return (e.sec || 0) + (e.running ? (Date.now() - e.startedAt) / 1000 : 0); }

SCREENS.workout = {
  full: true,
  render() {
    const a = S.active;
    if (!a) return topbar('Sesión') + emptyBox('welcome', 'No hay sesión activa', 'Empieza un entrenamiento desde Inicio o Entrenar.');
    const t = wkTotals();
    return `<div class="wk-head"><button class="iconbtn" data-a="back">${ic('down')}</button>
        <div class="grow"><div class="small mut ellip">${esc(a.title)}</div><div class="clock" data-clock="session">${fmtDur((Date.now() - a.start) / 1000)}</div></div>
        <button class="btn sm primary" data-a="finishWorkout">Terminar</button></div>
      <div class="wk-stats" style="margin-bottom:14px"><div><b id="wk-vol">${fmtNum(t.vol)} kg</b>Volumen</div><div><b id="wk-sets">${t.sets}</b>Series</div><div><b id="wk-reps">${t.reps}</b>Reps</div></div>
      ${a.exercises.map((e, ei) => exerciseBlock(e, ei)).join('')}
      <button class="btn block ghost" style="margin-bottom:12px" data-a="go" data-to="library" data-pick="workout">${ic('plus')} Añadir ejercicio</button>
      ${ellipticalBlock(a.elliptical)}
      <div class="card"><h3>Comentarios de la sesión</h3><textarea class="inp" placeholder="¿Cómo te has sentido? Energía, molestias, sensaciones..." data-i="wkNote" data-key="wknote">${esc(a.note)}</textarea></div>
      <button class="btn block danger" data-a="discardWorkout">${ic('trash')} Descartar sesión</button>`;
  },
  mount() { if (S.active && S.prefs.keepAwake) Native.keepAwake(true); }
};

function exerciseBlock(e, ei) {
  const ex = exById(e.exId) || { name: 'Ejercicio', type: 'weight', group: '' };
  const prev = lastPerformance(e.exId);
  const timed = ex.type === 'time', bw = ex.type === 'reps';
  const doneAll = e.sets.length && e.sets.every(s => s.done);
  const plan = e.target ? e.target : e.plan && e.plan.length ? (timed ? `${e.plan.length} × ${e.plan[0].sec}s` : bw ? `${e.plan.length} × ${e.plan[0].reps}` : `${e.plan.length} × ${e.plan[0].reps} · ${fmtKg(e.plan[0].kg)} kg`) : '';
  const st = S.active.setTimer;
  const prevTxt = (i) => { const p = prev && prev.sets[i]; if (!p) return '—'; return timed ? `${p.sec}s` : bw ? `${p.reps}` : `${fmtKg(p.kg)}×${p.reps}`; };
  return `<div class="ex-card ${doneAll ? 'done' : ''}">
    <div class="ex-head"><button class="thumb" data-a="openExercise" data-id="${e.exId}">${Figure.still(ex.anim)}</button>
      <div class="grow" data-a="openExercise" data-id="${e.exId}"><div class="name">${esc(ex.name)}</div><div class="sub">${plan ? 'Previsto: ' + plan + ' · ' : ''}<span class="rest-pill" data-a="restMenu" data-ei="${ei}">${ic('timer')} ${e.rest}s</span></div></div>
      <button class="iconbtn" data-a="exMenu" data-ei="${ei}">${ic('dots')}</button></div>
    <table class="sets"><tr><th>SERIE</th><th>ANTERIOR</th>${timed ? '<th>SEG</th>' : bw ? '<th>REPS</th>' : '<th>KG</th><th>REPS</th>'}<th>${ic('check')}</th></tr>
    ${e.sets.map((s, si) => {
      const running = st && st.ei === ei && st.si === si;
      return `<tr class="set ${s.done ? 'ok' : ''}"><td class="n" data-a="setMenu" data-ei="${ei}" data-si="${si}">${si + 1}</td>
      <td class="prev" data-a="copyPrev" data-ei="${ei}" data-si="${si}">${prevTxt(si)}</td>
      ${timed ? `<td><input inputmode="numeric" value="${s.sec ?? ''}" data-i="setField" data-ei="${ei}" data-si="${si}" data-f="sec" data-key="s${ei}-${si}-sec"></td>`
        : bw ? `<td><input inputmode="numeric" value="${s.reps ?? ''}" data-i="setField" data-ei="${ei}" data-si="${si}" data-f="reps" data-key="s${ei}-${si}-reps"></td>`
        : `<td><input inputmode="decimal" value="${s.kg ?? ''}" data-i="setField" data-ei="${ei}" data-si="${si}" data-f="kg" data-key="s${ei}-${si}-kg"></td><td><input inputmode="numeric" value="${s.reps ?? ''}" data-i="setField" data-ei="${ei}" data-si="${si}" data-f="reps" data-key="s${ei}-${si}-reps"></td>`}
      <td class="ck">${timed && !s.done ? `<button data-a="setTimer" data-ei="${ei}" data-si="${si}" ${running ? 'style="background:var(--acc);color:#fff"' : ''}>${running ? `<span class="h" data-clock="settimer" style="font-size:15px">${Math.max(0, Math.ceil((st.end - Date.now()) / 1000))}</span>` : ic('play')}</button>` : `<button data-a="toggleSet" data-ei="${ei}" data-si="${si}">${ic('check')}</button>`}</td></tr>`;
    }).join('')}
    </table>
    <div class="ex-actions"><button class="btn xs" data-a="addSet" data-ei="${ei}">${ic('plus')} Añadir serie</button>${timed ? `<button class="btn xs" data-a="toggleLastTimed" data-ei="${ei}">${ic('check')} Marcar serie</button>` : ''}${!timed && !bw ? `<button class="btn xs" data-a="kgAll" data-ei="${ei}" data-d="-1">− ${S.equipment.step} kg</button><button class="btn xs" data-a="kgAll" data-ei="${ei}" data-d="1">+ ${S.equipment.step} kg</button>` : ''}</div>
    <textarea class="note-inp" rows="1" placeholder="Añadir nota del ejercicio…" data-i="exNote" data-ei="${ei}" data-key="exn${ei}">${esc(e.note || '')}</textarea>
  </div>`;
}

function ellipticalBlock(e) {
  if (!S.equipment.elliptical) return '';
  const tgtMin = S.active.ellTarget || S.equipment.ellipticalTarget, el = ellElapsed(e), target = tgtMin * 60;
  if (!e.enabled) return `<div class="card row tap" data-a="ellToggle"><div class="stat" style="padding:0;border:0;background:none"><div class="ic" style="margin:0">${ic('elliptical')}</div></div><div class="grow"><b>Elíptica (opcional)</b><div class="small mut">Toca para añadirla a esta sesión</div></div>${ic('plus', 'acc')}</div>`;
  const C = 2 * Math.PI * 88, pct = Math.min(1, el / target);
  return `<div class="card glow"><div class="row"><h3 class="grow" style="margin:0">Elíptica</h3>${e.done ? `<span class="badge ok">${ic('check')} Registrada</span>` : '<span class="badge mut">Opcional</span>'}<button class="iconbtn" data-a="ellToggle" aria-label="Quitar">${ic('x')}</button></div>
    <div class="target-ring"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="88" fill="none" stroke="var(--s3)" stroke-width="10"/><circle id="ell-ring" cx="100" cy="100" r="88" fill="none" stroke="var(--acc)" stroke-width="10" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct)}" style="filter:drop-shadow(0 0 6px rgba(255,42,68,.8))"/></svg>
      <div class="in"><div class="stopwatch ${e.running ? 'run' : ''}" data-clock="ell" style="font-size:46px">${fmtDur(el)}</div><div class="small mut">Objetivo ${tgtMin} min</div></div></div>
    <div class="row" style="justify-content:center;margin-bottom:14px"><button class="btn sm" data-a="ellReset">${ic('repeat')}</button><button class="btn ${e.running ? '' : 'primary'}" style="min-width:150px" data-a="ellStartStop">${e.running ? ic('pause') + ' Pausar' : ic('play') + (el ? ' Reanudar' : ' Iniciar')}</button></div>
    <div class="grid2"><div class="field"><label>Duración (min)</label><input class="inp" inputmode="decimal" value="${el ? Math.round(el / 6) / 10 : ''}" data-i="ellMin" data-key="ellmin" placeholder="0"></div>
      <div class="field"><label>Nivel resistencia</label><input class="inp" inputmode="numeric" value="${esc(e.level)}" data-i="ellField" data-f="level" data-key="elllv" placeholder="—"></div>
      <div class="field"><label>Distancia (km)</label><input class="inp" inputmode="decimal" value="${esc(e.distance)}" data-i="ellField" data-f="distance" data-key="elldist" placeholder="Opcional"></div>
      <div class="field"><label>Calorías (máquina)</label><input class="inp" inputmode="numeric" value="${esc(e.calories)}" data-i="ellField" data-f="calories" data-key="ellcal" placeholder="Opcional"></div></div>
    <div class="field" style="margin:0"><label>Comentarios</label><input class="inp" value="${esc(e.note)}" data-i="ellField" data-f="note" data-key="ellnote" placeholder="Sensaciones, ritmo…"></div>
    ${!e.done ? `<button class="btn block ghost" style="margin-top:12px" data-a="ellComplete" ${el < 1 ? 'disabled' : ''}>${ic('check')} Marcar elíptica completada</button>` : ''}
  </div>`;
}

function updateWkStats() { const t = wkTotals(); const v = $('#wk-vol'); if (v) { v.textContent = fmtNum(t.vol) + ' kg'; $('#wk-sets').textContent = t.sets; $('#wk-reps').textContent = t.reps; } }
INPUTS.setField = (el) => { const s = S.active.exercises[el.dataset.ei].sets[el.dataset.si]; s[el.dataset.f] = el.value === '' ? '' : num(el.value); save(); updateWkStats(); };
INPUTS.exNote = (el) => { S.active.exercises[el.dataset.ei].note = el.value; save(); };
INPUTS.wkNote = (el) => { S.active.note = el.value; save(); };
INPUTS.ellField = (el) => { S.active.elliptical[el.dataset.f] = el.value; save(); };
INPUTS.ellMin = (el) => { if (el.type === 'change' || true) { const e = S.active.elliptical; if (e.running) return; e.sec = Math.round(num(el.value) * 60); save(); } };

ACTIONS.toggleSet = (el) => {
  const ei = +el.dataset.ei, si = +el.dataset.si, e = S.active.exercises[ei], s = e.sets[si];
  const ex = exById(e.exId);
  if (!s.done && ex && ex.type === 'weight' && (!(+s.reps > 0) || s.kg === '' || s.kg === undefined)) return toast('Introduce kg y repeticiones', 'info');
  if (!s.done && ex && ex.type === 'reps' && !(+s.reps > 0)) return toast('Introduce las repeticiones', 'info');
  s.done = !s.done;
  if (s.done) { Native.vibrate(30); startRest(e.rest, ex ? ex.name : ''); }
  save(); refresh();
};
ACTIONS.copyPrev = (el) => {
  const ei = +el.dataset.ei, si = +el.dataset.si, e = S.active.exercises[ei];
  const p = lastPerformance(e.exId); const ps = p && p.sets[si]; if (!ps) return;
  Object.assign(e.sets[si], { kg: ps.kg, reps: ps.reps, sec: ps.sec }); save(); refresh();
};
ACTIONS.addSet = (el) => { const e = S.active.exercises[el.dataset.ei]; const last = e.sets[e.sets.length - 1] || {}; e.sets.push({ kg: last.kg ?? S.equipment.minKg, reps: last.reps ?? 10, sec: last.sec ?? 30, done: false }); save(); refresh(); };
ACTIONS.kgAll = (el) => {
  const e = S.active.exercises[el.dataset.ei], d = +el.dataset.d * S.equipment.step;
  for (const s of e.sets) if (!s.done) s.kg = clamp(Math.round(((+s.kg || 0) + d) * 100) / 100, 0, 200);
  save(); refresh();
};
ACTIONS.setMenu = (el) => {
  const ei = +el.dataset.ei, si = +el.dataset.si;
  ACTIONS.__delSet = () => { const e = S.active.exercises[ei]; e.sets.splice(si, 1); closeSheet(); save(); refresh(); };
  ACTIONS.__dupSet = () => { const e = S.active.exercises[ei]; e.sets.splice(si + 1, 0, Object.assign({}, e.sets[si], { done: false })); closeSheet(); save(); refresh(); };
  openSheet(`<h2>Serie ${si + 1}</h2><button class="opt" data-a="__dupSet">${ic('copy')} Duplicar serie</button><button class="opt" data-a="__delSet">${ic('trash')} Eliminar serie</button>`);
};
ACTIONS.exMenu = (el) => {
  const ei = +el.dataset.ei, a = S.active.exercises;
  ACTIONS.__exUp = () => { if (ei > 0) [a[ei - 1], a[ei]] = [a[ei], a[ei - 1]]; closeSheet(); save(); refresh(); };
  ACTIONS.__exDown = () => { if (ei < a.length - 1) [a[ei + 1], a[ei]] = [a[ei], a[ei + 1]]; closeSheet(); save(); refresh(); };
  ACTIONS.__exDel = () => { a.splice(ei, 1); closeSheet(); save(); refresh(); };
  openSheet(`<h2>${esc(exName(a[ei].exId))}</h2>
    <button class="opt" data-a="openExercise" data-id="${a[ei].exId}" onclick="closeSheet()">${ic('info')} Ver técnica y animación</button>
    <button class="opt" data-a="restMenu" data-ei="${ei}">${ic('timer')} Cambiar descanso</button>
    <button class="opt" data-a="__exUp">${ic('up')} Mover arriba</button><button class="opt" data-a="__exDown">${ic('down')} Mover abajo</button>
    <button class="opt" data-a="__exDel">${ic('trash')} Quitar de la sesión</button>`);
};
ACTIONS.restMenu = (el) => {
  const ei = +el.dataset.ei;
  ACTIONS.__setRest = (b) => { S.active.exercises[ei].rest = +b.dataset.v; closeSheet(); save(); refresh(); };
  openSheet(`<h2>Descanso entre series</h2><div class="grid3">${[30, 45, 60, 75, 90, 105, 120, 150, 180].map(v => `<button class="btn sm ${S.active.exercises[ei].rest === v ? 'primary' : ''}" data-a="__setRest" data-v="${v}">${v}s</button>`).join('')}</div>`);
};
ACTIONS.setTimer = (el) => {
  const ei = +el.dataset.ei, si = +el.dataset.si, a = S.active;
  if (a.setTimer && a.setTimer.ei === ei && a.setTimer.si === si) { a.setTimer = null; save(); return refresh(); }
  const s = a.exercises[ei].sets[si]; const sec = +s.sec || 30;
  a.setTimer = { ei, si, end: Date.now() + sec * 1000 }; save(); refresh();
};
ACTIONS.toggleLastTimed = (el) => { const e = S.active.exercises[el.dataset.ei]; const s = e.sets.find(x => !x.done); if (s) { s.done = true; startRest(e.rest, exName(e.exId)); save(); refresh(); } };

/* elíptica */
ACTIONS.ellToggle = () => {
  const e = S.active.elliptical;
  if (e.enabled && (ellElapsed(e) > 0)) return confirmSheet('Quitar elíptica', 'Se perderá el tiempo registrado de la elíptica en esta sesión.', 'Quitar', () => { S.active.elliptical = newElliptical(false); save(); refresh(); });
  e.enabled = !e.enabled; save(); refresh();
};
ACTIONS.ellStartStop = () => {
  const e = S.active.elliptical;
  if (e.running) { e.sec = ellElapsed(e); e.running = false; } else { e.running = true; e.startedAt = Date.now(); }
  save(); refresh();
};
ACTIONS.ellReset = () => { const e = S.active.elliptical; confirmSheet('Reiniciar cronómetro', 'El tiempo de la elíptica volverá a 0.', 'Reiniciar', () => { e.sec = 0; e.running = false; e.done = false; save(); refresh(); }); };
ACTIONS.ellComplete = () => { const e = S.active.elliptical; if (e.running) { e.sec = ellElapsed(e); e.running = false; } if (e.sec < 1) return; e.done = true; save(); refresh(); toast(`Elíptica: ${Math.round(e.sec / 60)} min registrados`); };

/* descanso */
function startRest(sec, name) {
  if (!sec) return;
  S.active.restEnd = Date.now() + sec * 1000; S.active.restTotal = sec; S.active.restName = name;
  $('#restbar').classList.add('show'); tick();
}
ACTIONS.restAdd = (el) => { const a = S.active; if (!a) return; a.restEnd += +el.dataset.d * 1000; a.restTotal = Math.max(5, a.restTotal + +el.dataset.d); if (a.restEnd < Date.now()) a.restEnd = Date.now(); save(); tick(); };
ACTIONS.restSkip = () => { if (S.active) { S.active.restEnd = 0; save(); } Native.cancelOnce(1001); $('#restbar').classList.remove('show'); };

/* terminar */
ACTIONS.discardWorkout = () => confirmSheet('Descartar sesión', 'No se guardará nada de este entrenamiento.', 'Descartar', () => { S.active = null; Native.keepAwake(false); Native.cancelOnce(1001); $('#restbar').classList.remove('show'); save(true); nav.stack = [{ name: 'train', params: {} }]; render('enter-back'); toast('Sesión descartada', 'trash'); });
ACTIONS.finishWorkout = () => {
  const a = S.active; if (!a) return;
  const e = a.elliptical; if (e.running) { e.sec = ellElapsed(e); e.running = false; }
  const done = a.exercises.reduce((n, x) => n + x.sets.filter(s => s.done).length, 0);
  const pending = a.exercises.reduce((n, x) => n + x.sets.filter(s => !s.done).length, 0);
  const ellOk = e.enabled && e.sec >= 1;
  if (!done && !ellOk) return confirmSheet('Sesión vacía', 'No hay series completadas ni elíptica registrada. Marca al menos una serie (✓) o registra la elíptica. ¿Quieres descartarla?', 'Descartar sesión', () => { S.active = null; save(true); nav.stack = [{ name: 'train', params: {} }]; render('enter-back'); });
  confirmSheet('Terminar entrenamiento', `${done} serie${done === 1 ? '' : 's'} completada${done === 1 ? '' : 's'}${ellOk ? ` y ${Math.round(e.sec / 60)} min de elíptica` : ''}.${pending ? `<br><span class="mut">${pending} serie${pending === 1 ? '' : 's'} sin marcar no se guardará${pending === 1 ? '' : 'n'}.</span>` : ''}`, 'Guardar entrenamiento', doFinish, false);
};

function doFinish() {
  const a = S.active, now = Date.now();
  const e = a.elliptical;
  const sess = {
    id: a.id, start: a.start, end: now, dur: Math.round((now - a.start) / 1000), day: dkey(new Date(a.start)),
    title: a.title, planIdx: a.planIdx,
    exercises: a.exercises.map(x => ({ exId: x.exId, rest: x.rest, note: x.note || '', sets: x.sets.filter(s => s.done).map(s => { const ex = exById(x.exId); const o = { done: true }; if (!ex || ex.type === 'weight') { o.kg = +s.kg || 0; o.reps = +s.reps || 0; } else if (ex.type === 'reps') o.reps = +s.reps || 0; else o.sec = +s.sec || 0; return o; }) })).filter(x => x.sets.length),
    elliptical: e.enabled && e.sec >= 1 ? { done: true, sec: Math.round(e.sec), distance: e.distance, calories: e.calories, level: e.level, note: e.note } : null,
    note: a.note || '', photoIds: [], prs: []
  };
  sess.prs = computePRs(sess);
  const before = streakInfo(), wBefore = weekInfo().complete;
  const gap = daysSinceLastActivity(sess.day);
  const firstToday = !sessionsOn(sess.day).length;
  S.sessions.push(sess);
  const after = streakInfo(), wAfter = weekInfo().complete;
  const events = [];
  if (firstToday && gap !== null && gap >= 3) events.push('comeback');
  if (firstToday && before.current === 0 && after.current >= 1) events.push('new_streak');
  if (after.current > (S.meta.bestStreakSeen || 0) && after.current >= 2 && (S.meta.bestStreakSeen || 0) > 0) events.push('record_streak');
  S.meta.bestStreakSeen = Math.max(S.meta.bestStreakSeen || 0, after.best);
  if (!wBefore && wAfter) events.push('week_complete');
  S.active = null;
  save(true);
  Native.keepAwake(false); Native.cancelOnce(1001); $('#restbar').classList.remove('show');
  if (S.notif.congrats.on) {
    const t = sessionTotals(sess);
    Native.notifyNow('¡Entrenamiento completado! 🏆', `${sess.title}: ${fmtMin(sess.dur)}${t.sets ? ` · ${t.sets} series` : ''}${t.ell ? ` · ${Math.round(t.ell / 60)} min de elíptica` : ''}. Kira está orgullosa.`);
  }
  nav.stack = [{ name: 'train', params: {} }];
  go('summary', { id: sess.id, events: events.join(',') });
  confetti();
}

/* =================== RESUMEN =================== */
const EVENT_TXT = {
  comeback: ['¡Has vuelto!', 'Kira te echaba de menos. Volver es lo más difícil y ya lo has hecho.'],
  new_streak: ['Nueva racha', 'Día 1 de una nueva racha. Mañana, día 2.'],
  record_streak: ['¡Récord de racha!', 'Has superado tu mejor racha histórica.'],
  week_complete: ['¡Semana completada!', 'Has cumplido todos los días de entrenamiento de la semana.']
};
SCREENS.summary = {
  full: true,
  render(p) {
    const s = S.sessions.find(x => x.id === p.id); if (!s) return topbar('Resumen') + '<div class="empty">No encontrado</div>';
    const t = sessionTotals(s), st = streakInfo();
    const ev = (p.events || '').split(',').filter(Boolean);
    const mood = s.prs.length || ev.includes('record_streak') ? 'record' : ev.includes('week_complete') ? 'streak' : 'congrats';
    return `<div class="summary-hero">${Kira.svg(mood, 150)}<h1>¡Buen trabajo!</h1><div class="tx2">${esc(s.title)} · ${fmtDate(s.start, { weekday: 'long', day: 'numeric', month: 'long' })}</div>
      <div class="flame" style="justify-content:center;margin-top:10px">${ic('flame')}<span class="h" style="font-size:24px">${st.current}</span><span class="small mut">día${st.current === 1 ? '' : 's'} de racha</span></div></div>
      ${ev.map(k => EVENT_TXT[k] ? `<div class="card glow banner">${Kira.svg(k === 'comeback' ? 'encourage' : 'streak', 56)}<div class="grow"><b class="h" style="font-size:19px">${EVENT_TXT[k][0]}</b><div class="small tx2">${EVENT_TXT[k][1]}</div></div></div>` : '').join('')}
      <div class="grid3" style="margin:14px 0 12px">
        <div class="stat"><div class="v">${fmtDur(s.dur)}</div><div class="l">Duración</div></div>
        <div class="stat"><div class="v">${t.exDone}</div><div class="l">Ejercicios</div></div>
        <div class="stat"><div class="v">${t.sets}</div><div class="l">Series</div></div>
        <div class="stat"><div class="v">${t.reps}</div><div class="l">Repeticiones</div></div>
        <div class="stat"><div class="v">${fmtNum(t.vol)}<small>kg</small></div><div class="l">Volumen</div></div>
        <div class="stat"><div class="v">${Math.round(t.ell / 60)}<small>min</small></div><div class="l">Elíptica</div></div>
      </div>
      <div class="card"><h3>Récords personales</h3>${s.prs.length ? s.prs.map(r => `<div class="pr">${ic('trophy')}<div class="small" style="font-weight:600">${esc(r.text)}</div></div>`).join('') : `<div class="small mut">Sin récords nuevos esta vez. ${S.sessions.length <= 1 ? 'Esta sesión es tu marca inicial: la próxima vez Kira comparará con ella.' : 'Cada sesión constante construye el siguiente récord.'}</div>`}</div>
      <div class="card"><h3>Comentarios</h3><textarea class="inp" data-i="sessNote" data-id="${s.id}" placeholder="Añade cómo te has sentido…">${esc(s.note)}</textarea></div>
      <div class="card"><h3>Fotos de la sesión</h3>${(s.photoIds || []).length ? `<div class="photo-grid" style="margin-bottom:10px">${s.photoIds.map(id => `<button data-a="viewPhoto" data-id="${id}"><img data-photo="${id}" alt=""></button>`).join('')}</div>` : ''}
        <button class="btn block ghost" data-a="go" data-to="photoAdd" data-session="${s.id}">${ic('camera')} Añadir foto</button></div>
      <div class="wk-bottom"><button class="btn primary block" data-a="summaryDone">${ic('check')} Listo</button></div>`;
  }
};
INPUTS.sessNote = (el) => { const s = S.sessions.find(x => x.id === el.dataset.id); if (s) { s.note = el.value; save(); } };
ACTIONS.summaryDone = () => { nav.stack = [{ name: 'home', params: {} }]; render('enter-tab'); };

/* =================== reloj global =================== */
let _restNotified = 0;
function tick() {
  const a = S && S.active;
  if (!a) { $('#restbar').classList.remove('show'); return; }
  const now = Date.now();
  $$('[data-clock="session"]').forEach(x => x.textContent = fmtDur((now - a.start) / 1000));
  const e = a.elliptical;
  if (e && e.enabled) {
    const el = ellElapsed(e);
    $$('[data-clock="ell"]').forEach(x => x.textContent = fmtDur(el));
    const ring = $('#ell-ring'); if (ring) { const C = 2 * Math.PI * 88; ring.style.strokeDashoffset = C * (1 - Math.min(1, el / ((a.ellTarget || S.equipment.ellipticalTarget) * 60))); }
    const tg = a.ellTarget || S.equipment.ellipticalTarget; if (e.running && !e._goalHit && el >= tg * 60) { e._goalHit = true; Native.vibrate(500); if (S.prefs.sound) Native.beep(); toast(`¡Objetivo de ${tg} min alcanzado!`, 'trophy'); }
  }
  // temporizador de serie por tiempo
  if (a.setTimer) {
    const left = Math.ceil((a.setTimer.end - now) / 1000);
    $$('[data-clock="settimer"]').forEach(x => x.textContent = Math.max(0, left));
    if (left <= 0) {
      const ex = a.exercises[a.setTimer.ei]; const s = ex && ex.sets[a.setTimer.si];
      a.setTimer = null;
      if (s) { s.done = true; if (S.prefs.sound) Native.beep(); if (S.prefs.vibrate) Native.vibrate(600); startRest(ex.rest, exName(ex.exId)); }
      save(); if (cur().name === 'workout') refresh();
    }
  }
  // descanso
  const bar = $('#restbar');
  if (a.restEnd) {
    const left = (a.restEnd - now) / 1000;
    if (left <= 0) {
      a.restEnd = 0; save(); bar.classList.remove('show');
      if (_restNotified !== a.restTotal + ':' + now) { if (S.prefs.sound) Native.beep(); if (S.prefs.vibrate) Native.vibrate(700); toast('¡Descanso terminado! A por la siguiente serie', 'timer'); }
    } else {
      bar.classList.add('show');
      $('#rest-t').textContent = fmtDur(left);
      $('#rest-n').textContent = a.restName || 'Descanso';
      $('#rest-p').style.width = (100 * (1 - left / (a.restTotal || 1))) + '%';
    }
  } else bar.classList.remove('show');
}
