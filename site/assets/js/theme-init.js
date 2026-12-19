/* Runs before first paint: pick the theme (saved choice, else dark), pick the language, and flag JS as available. */
(function () {
  var d = document.documentElement;
  var theme = null;
  try { theme = localStorage.getItem('theme'); } catch (e) { /* storage unavailable (e.g. privacy mode) */ }
  if (theme !== 'light' && theme !== 'dark') theme = 'dark'; // dark by default; the sun/moon button switches it
  d.setAttribute('data-theme', theme);
  d.classList.add('js');

  // iPhone: browsers built into apps (the Google app, for one) cut the phone bottom blur off above the home bar,
  // leaving a sharp strip. Keep the blur in Safari ("Version/") and Chrome ("CriOS/"), where it draws correctly.
  var ua = navigator.userAgent;
  if (/iPhone|iPod/.test(ua) && !/(Version|CriOS)\//.test(ua)) d.classList.add('no-bottom-blur');

  // Language, same order as Energiae: a ?lang=es / ?lang=en link, then the saved choice, then the device language.
  var lang = null;
  try {
    var fromLink = new URLSearchParams(window.location.search).get('lang');
    if (fromLink === 'es' || fromLink === 'en') { lang = fromLink; localStorage.setItem('lang', fromLink); }
  } catch (e) { /* old browser or storage unavailable */ }
  if (!lang) { try { lang = localStorage.getItem('lang'); } catch (e) { /* storage unavailable */ } }
  if (lang !== 'es' && lang !== 'en') {
    lang = String(navigator.language || 'en').toLowerCase().indexOf('es') === 0 ? 'es' : 'en';
  }
  window.__lang = lang;
  // Spanish: hide the page for the moment before main.js swaps the text, so English never flashes.
  if (lang === 'es') { d.setAttribute('lang', 'es'); d.classList.add('i18n-pending'); }

  // Failsafe: if main.js never runs (blocked/failed), drop .js so hidden-until-revealed content shows,
  // and show the page (in English) instead of keeping it hidden.
  window.setTimeout(function () {
    if (!window.__mainReady) { d.classList.remove('js'); d.setAttribute('lang', 'en'); } // shown in English, so say so
    d.classList.remove('i18n-pending');
  }, 2500);
})();
