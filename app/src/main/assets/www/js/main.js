/* KIRA TRAINING — arranque */
'use strict';

(async function boot() {
  await loadState();
  applyTheme();
  $('#tabbar').innerHTML = TABS.map(t => `<button class="tab" data-a="tab" data-tab="${t.id}">${ic(t.icon)}<span>${t.label}</span></button>`).join('');
  bindGlobal();
  if (!S.profile.name) nav.stack = [{ name: 'onboarding', params: {} }];
  else if (S.active) nav.stack = [{ name: 'train', params: {} }, { name: 'workout', params: {} }];
  render('enter-tab');
  S.meta.lastOpen = Date.now(); save();
  syncNative();
  setInterval(tick, 500);
  tick();

  // Descanso en segundo plano: la notificación nativa avisa aunque la app esté cerrada.
  document.addEventListener('visibilitychange', () => {
    const a = S.active;
    if (document.hidden) {
      persist();
      if (a && a.restEnd > Date.now()) Native.scheduleOnce(1001, a.restEnd - Date.now(), '¡Descanso terminado!', `Siguiente serie: ${a.restName || 'tu ejercicio'}. Kira te espera.`);
      if (a && a.setTimer && a.setTimer.end > Date.now()) Native.scheduleOnce(1002, a.setTimer.end - Date.now(), 'Tiempo completado', 'Serie por tiempo terminada.');
    } else {
      Native.cancelOnce(1001); Native.cancelOnce(1002);
      tick();
      // si cambió el día o se volvió de segundo plano, refrescar inicio/estadísticas
      if (['home', 'stats', 'sessions'].includes(cur().name)) refresh();
    }
  });
  window.onNativeResume = () => { if (['notifications'].includes(cur().name)) refresh(); };
  window.addEventListener('pagehide', () => persist());
})();
