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

  var lang = 'en';
  try {
    var saved = localStorage.getItem('tt-lang');
    if (saved === 'ja' || saved === 'en') lang = saved;
  } catch (e) {}

  docEl.lang = lang === 'ja' ? 'ja' : 'en';
  docEl.setAttribute('data-lang', lang);

  if (lang === 'ja') {
    docEl.classList.add('tt-lang-pending');
    setTimeout(function () {
      docEl.classList.remove('tt-lang-pending');
    }, 500);
  }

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
