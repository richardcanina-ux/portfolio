/* Runs before first paint: pick the theme (saved choice, else system) and flag JS as available. */
(function () {
  var d = document.documentElement;
  var theme = null;
  try { theme = localStorage.getItem('theme'); } catch (e) { /* storage unavailable (e.g. privacy mode) */ }
  if (theme !== 'light' && theme !== 'dark') {
    theme = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }
  d.setAttribute('data-theme', theme);
  d.classList.add('js');
  // Failsafe: if main.js never runs (blocked/failed), drop .js so hidden-until-revealed content shows.
  window.setTimeout(function () { if (!window.__mainReady) d.classList.remove('js'); }, 2500);
})();
