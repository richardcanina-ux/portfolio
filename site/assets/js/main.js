/* Richard Canina Miranda — portfolio interactions. Vanilla JS, no dependencies. */
(function () {
  'use strict';
  window.__mainReady = true; // tells theme-init.js the interactive layer loaded
  document.documentElement.classList.add('js'); // restore it if the 2.5 s failsafe removed it on a slow load

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function store(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* storage unavailable */ }
  }

  /* ---------- Language (English / Spanish) ----------
     Same idea as Energiae: one page, a button swaps the text. English stays in the HTML;
     Spanish lives in strings.js (window.I18N). theme-init.js already picked the language. */
  // If strings.js failed to load, keep English labels working and hide the language button.
  var I18N = window.I18N || { es: null, en: {
    'ui.theme.toLight': 'Switch to light theme', 'ui.theme.toDark': 'Switch to dark theme',
    'ui.menu.open': 'Open menu', 'ui.menu.close': 'Close menu', 'ui.copy': 'Copy email',
    'ui.copied': 'Copied!', 'ui.copyFailed': 'Copy failed',
    'ui.copyStatusOk': 'Email address copied to clipboard.', 'ui.copyStatusFail': 'Could not copy the email address.'
  } };
  var lang = window.__lang === 'es' && I18N.es ? 'es' : 'en';
  var langBtn = document.getElementById('lang-toggle');
  if (langBtn && !I18N.es) langBtn.hidden = true;
  var metaDesc = document.querySelector('meta[name="description"]');
  var originalTitle = document.title;
  var originalDesc = metaDesc ? metaDesc.getAttribute('content') : '';
  var titleKey = document.querySelector('.notfound') ? '404.title' : 'meta.title';
  var originals = Array.prototype.map.call(
    document.querySelectorAll('[data-i18n],[data-i18n-html],[data-i18n-aria],[data-i18n-alt]'),
    function (el) {
      return {
        el: el,
        text: el.hasAttribute('data-i18n') ? el.textContent : null,
        html: el.hasAttribute('data-i18n-html') ? el.innerHTML : null,
        aria: el.getAttribute('aria-label'),
        alt: el.getAttribute('alt')
      };
    }
  );
  function t(key) {
    var d = I18N[lang] || {};
    return d[key] != null ? d[key] : (I18N.en || {})[key];
  }
  function applyLanguage(next) {
    lang = next === 'es' ? 'es' : 'en';
    var es = lang === 'es' ? (I18N.es || {}) : {};
    var pick = function (key, fallback) { return es[key] != null ? es[key] : fallback; };
    originals.forEach(function (o) {
      var el = o.el;
      if (o.text !== null) el.textContent = pick(el.getAttribute('data-i18n'), o.text);
      if (o.html !== null) el.innerHTML = pick(el.getAttribute('data-i18n-html'), o.html);
      if (el.hasAttribute('data-i18n-aria')) el.setAttribute('aria-label', pick(el.getAttribute('data-i18n-aria'), o.aria));
      if (el.hasAttribute('data-i18n-alt')) el.setAttribute('alt', pick(el.getAttribute('data-i18n-alt'), o.alt));
    });
    root.setAttribute('lang', lang);
    document.title = pick(titleKey, originalTitle);
    if (metaDesc && titleKey === 'meta.title') metaDesc.setAttribute('content', pick('meta.description', originalDesc));
    if (langBtn && I18N.es) {
      langBtn.textContent = t('ui.lang.label');
      langBtn.setAttribute('aria-label', t('ui.lang.aria'));
      langBtn.setAttribute('lang', t('ui.lang.attr'));
    }
    if (typeof refreshLabels === 'function') refreshLabels();
    root.classList.remove('i18n-pending');
  }
  var refreshLabels = null; // set below once the theme and menu controls exist

  if (langBtn) {
    langBtn.addEventListener('click', function () {
      var next = lang === 'es' ? 'en' : 'es';
      applyLanguage(next);
      store('lang', next);
      // Drop a ?lang= link parameter so a reload keeps the visitor's own choice.
      if (/[?&]lang=/.test(location.search) && window.history && history.replaceState) {
        var url = new URL(location.href);
        url.searchParams.delete('lang');
        history.replaceState(null, '', url.pathname + url.search + url.hash);
      }
    });
  }

  /* ---------- Theme toggle ---------- */
  var toggle = document.getElementById('theme-toggle');
  var metaThemes = document.querySelectorAll('meta[name="theme-color"]');

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    var color = theme === 'light' ? '#f7f5f0' : '#0b1020';
    metaThemes.forEach(function (m) { m.setAttribute('content', color); });
    if (toggle) {
      toggle.setAttribute('aria-label', theme === 'light' ? t('ui.theme.toDark') : t('ui.theme.toLight'));
    }
  }
  applyTheme(root.getAttribute('data-theme') || 'dark');

  if (toggle) {
    toggle.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      applyTheme(next);
      store('theme', next);
    });
  }

  /* ---------- Mobile menu ---------- */
  var menuBtn = document.getElementById('menu-toggle');
  var navLinks = document.getElementById('nav-links');
  function setMenu(open) {
    if (!menuBtn || !navLinks) return;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? t('ui.menu.close') : t('ui.menu.open'));
    navLinks.classList.toggle('open', open);
    if (open) {
      // Wait for the panel to become visible before moving focus into it.
      window.setTimeout(function () { var first = navLinks.querySelector('a'); if (first) first.focus(); }, 60);
    }
  }
  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', function () {
      setMenu(menuBtn.getAttribute('aria-expanded') !== 'true');
    });
    navLinks.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navLinks.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
    });
    var mqDesktop = window.matchMedia('(min-width: 901px)');
    var onDesktop = function (e) { if (e.matches) setMenu(false); };
    if (mqDesktop.addEventListener) mqDesktop.addEventListener('change', onDesktop);
    else if (mqDesktop.addListener) mqDesktop.addListener(onDesktop);
    // Keyboard: move focus into the menu when it opens; close it when focus leaves.
    document.addEventListener('focusin', function (e) {
      if (navLinks.classList.contains('open') && !navLinks.contains(e.target) && e.target !== menuBtn) setMenu(false);
    });
  }

  // Labels the script sets itself follow the language too; then apply the language picked before paint.
  refreshLabels = function () {
    applyTheme(root.getAttribute('data-theme') || 'dark');
    if (menuBtn) menuBtn.setAttribute('aria-label', menuBtn.getAttribute('aria-expanded') === 'true' ? t('ui.menu.close') : t('ui.menu.open'));
  };
  applyLanguage(lang);

  /* ---------- Header state + scroll progress ---------- */
  var header = document.getElementById('site-header');
  var bar = document.querySelector('.progress span');
  var ticking = false;
  function onScroll() {
    var y = window.scrollY;
    if (header) header.classList.toggle('scrolled', y > 8);
    if (bar) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.setProperty('--p', max > 0 ? Math.min(y / max, 1).toFixed(4) : 0);
    }
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { window.requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  /* ---------- Count-up numbers ---------- */
  function countUp(el) {
    var to = parseFloat(el.getAttribute('data-to'));
    var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
    if (isNaN(to)) return;
    if (reduceMotion) { el.textContent = to.toFixed(decimals); return; }
    var duration = 1400;
    var start = null;
    function frame(t) {
      if (start === null) start = t;
      var p = Math.min((t - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (to * eased).toFixed(decimals);
      if (p < 1) window.requestAnimationFrame(frame);
    }
    window.requestAnimationFrame(frame);
  }

  /* ---------- Reveal on scroll ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  // Stagger siblings that share a parent.
  revealEls.forEach(function (el) {
    var siblings = Array.prototype.filter.call(el.parentElement.children, function (c) { return c.classList.contains('reveal'); });
    var i = siblings.indexOf(el);
    if (i > 0) el.style.setProperty('--d', Math.min(i * 0.07, 0.42) + 's');
  });

  function activate(el) {
    el.classList.add('in');
    el.querySelectorAll('.count').forEach(countUp);
    el.querySelectorAll('.hours').forEach(function (h) { h.classList.add('in'); });
  }

  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { activate(entry.target); io.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
    document.querySelectorAll('.hours').forEach(function (h) { h.classList.add('in'); });
  }

  /* ---------- Phone bottom blur: fade it out once the footer is in view ---------- */
  var footerEl = document.querySelector('.site-footer');
  var mainEl = document.querySelector('main');
  if (footerEl && mainEl && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      mainEl.classList.toggle('at-end', entries[entries.length - 1].isIntersecting);
    }).observe(footerEl);
  }

  /* ---------- Active section in nav ---------- */
  var navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');
  var sections = Array.prototype.map.call(navAnchors, function (a) {
    return document.querySelector(a.getAttribute('href'));
  }).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    var navIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = '#' + entry.target.id;
        navAnchors.forEach(function (a) {
          var on = a.getAttribute('href') === id;
          a.classList.toggle('active', on && !a.classList.contains('nav-cta'));
          if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { navIO.observe(s); });
  }

  /* ---------- Hero spotlight ---------- */
  var hero = document.querySelector('.hero');
  var glow = document.querySelector('.hero-glow');
  if (hero && glow && finePointer && !reduceMotion) {
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      glow.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      glow.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  }

  /* ---------- Card tilt ---------- */
  if (finePointer && !reduceMotion) {
    document.querySelectorAll('.tilt').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        var max = card.classList.contains('featured') ? 2 : 4;
        card.style.setProperty('--ry', (x * max).toFixed(2) + 'deg');
        card.style.setProperty('--rx', (-y * max).toFixed(2) + 'deg');
      });
      card.addEventListener('pointerleave', function () {
        card.style.setProperty('--ry', '0deg');
        card.style.setProperty('--rx', '0deg');
      });
    });
  }

  /* ---------- Copy email ---------- */
  var status = document.getElementById('copy-status');
  document.querySelectorAll('.copy-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      var done = function (ok) {
        btn.textContent = ok ? t('ui.copied') : t('ui.copyFailed');
        btn.classList.toggle('copied', ok);
        if (status) {
          status.textContent = '';
          window.setTimeout(function () { status.textContent = ok ? t('ui.copyStatusOk') : t('ui.copyStatusFail'); }, 60);
        }
        window.setTimeout(function () { btn.textContent = t('ui.copy'); btn.classList.remove('copied'); if (status) status.textContent = ''; }, 2000);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
      } else {
        done(fallbackCopy(text));
      }
    });
  });
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  /* ---------- Footer year ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
