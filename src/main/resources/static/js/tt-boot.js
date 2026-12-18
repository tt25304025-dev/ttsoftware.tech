/**
 * Tech Titans Software — Early Head Boot Script
 * Runs synchronously in <head> before first paint to prevent:
 *  1) Flash of English before Japanese (when localStorage tt-lang === 'ja')
 *  2) Flash of open mobile hero before entrance doors/animation start
 */
(function () {
  'use strict';
  var docEl = document.documentElement;
  docEl.classList.add('tt-js');

  var requested = new URLSearchParams(location.search).get('lang');
  var lang = docEl.getAttribute('data-tt-lang') || docEl.lang.split('-')[0];
  try {
    var cookie = document.cookie.match(/(?:^|;\s*)tt_lang=(en|ja)(?:;|$)/);
    var saved = cookie ? cookie[1] : localStorage.getItem('tt-lang');
    if (saved === 'ja' || saved === 'en') lang = saved;
  } catch (e) {}
  if (requested === 'ja' || requested === 'en') lang = requested;
  docEl.lang = lang === 'ja' ? 'ja' : 'en';
  docEl.dataset.lang = docEl.lang;
  window.ttRememberLanguage = function (value) {
    try {
      document.cookie = 'tt_lang=' + value + '; Path=/; Max-Age=31536000; SameSite=Lax' +
        (location.protocol === 'https:' ? '; Secure' : '');
    } catch (e) {}
    try { localStorage.setItem('tt-lang', value); } catch (e) {}
  };
  if (requested === 'ja' || requested === 'en' || saved) window.ttRememberLanguage(docEl.lang);

  var isHome = docEl.getAttribute('data-hero-page') === 'home';
  var reduced = false;
  try {
    reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  } catch (e) {}

  if (isHome && !reduced && window.innerWidth <= 900) {
    docEl.classList.add('tt-mob-hero-pending');
    setTimeout(function () {
      docEl.classList.remove('tt-mob-hero-pending');
    }, 1200);
  }
})();
