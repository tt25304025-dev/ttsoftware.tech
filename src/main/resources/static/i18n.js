import { translations as T } from './js/tt-translations.js';
/**
 * Tech Titans — Internationalization (i18n)
 * Supports: en (English), ja (Japanese)
 *
 * Usage in HTML:
 *   <element data-i18n="key.path">Fallback English text</element>
 *   <element data-i18n-html="key.path">Fallback with <span>markup</span></element>
 *   <input data-i18n-placeholder="key.path" placeholder="Fallback">
 *
 * To add a translation: add the key to both languages in js/tt-translations.js.
 * To switch language: window.TT_I18N.setLang('ja') or 'en'
 */
(function () {
  'use strict';

  /* ─── CORE ENGINE ────────────────────────────────── */
  var lang = document.documentElement.dataset.lang === 'ja' ? 'ja' : 'en';

  function get(key) {
    var parts = key.split('.');
    var val = T[lang];
    for (var i = 0; i < parts.length; i++) {
      if (val == null) { val = undefined; break; }
      val = val[parts[i]];
    }
    if (val != null && val !== '') return val;
    /* fallback to English */
    val = T.en;
    for (var j = 0; j < parts.length; j++) {
      if (val == null) { val = undefined; break; }
      val = val[parts[j]];
    }
    return (val != null && val !== '') ? val : key;
  }

  function apply() {
    /* textContent translations */
    document.querySelectorAll('[data-i18n]:not([data-tt-editorial])').forEach(function (el) {
      if (el.closest('[data-tt-cms-faq], [data-tt-editorial], [data-tt-cms]')) return;
      var v = get(el.getAttribute('data-i18n'));
      if (v && v !== el.dataset.i18n && el.textContent !== v) el.textContent = v;
    });
    /* innerHTML translations (for nodes containing <span> etc.) */
    document.querySelectorAll('[data-i18n-html]:not([data-tt-editorial])').forEach(function (el) {
      if (el.closest('[data-tt-cms-faq], [data-tt-editorial], [data-tt-cms]')) return;
      var v = get(el.getAttribute('data-i18n-html'));
      if (v && v !== el.dataset.i18nHtml && el.innerHTML !== v) el.innerHTML = v;
    });
    /* placeholder translations */
    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      var v = get(el.getAttribute('data-i18n-placeholder'));
      if (v) el.placeholder = v;
    });
    /* aria-label */
    document.querySelectorAll('[data-i18n-aria], [data-i18n-aria-label]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-aria') || el.getAttribute('data-i18n-aria-label');
      var v = get(key);
      if (v) el.setAttribute('aria-label', v);
    });
    /* page title & meta description (skip solutions.html which manages its own) */
    var page = (document.documentElement.getAttribute('data-hero-page') || '').toLowerCase();
    if (!page) {
      var pName = (window.location.pathname || '').split('/').pop().toLowerCase();
      if (pName === 'privacy-policy.html') page = 'privacy';
      else if (pName === 'cookie-policy.html') page = 'cookie';
      else if (pName === 'terms-and-conditions.html') page = 'terms';
      else if (pName === 'services.html') page = 'services';
      else if (pName === 'projects.html') page = 'projects';
    }
    if (page && page !== 'solutions') {
      var tKey = 'meta.' + page + 'Title';
      var dKey = 'meta.' + page + 'Desc';
      var tVal = get(tKey);
      var dVal = get(dKey);
      if (tVal && tVal !== tKey && !document.querySelector('title[data-tt-cms-seo]')) document.title = tVal;
      if (dVal && dVal !== dKey) {
        var metaDesc = document.querySelector('meta[name="description"]');
        if (metaDesc && !metaDesc.hasAttribute('data-tt-cms-seo')) metaDesc.setAttribute('content', dVal);
      }
    }
    /* document language */
    document.documentElement.lang = lang === 'ja' ? 'ja' : 'en';
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.classList.remove('tt-lang-pending');
    /* active state on switcher buttons */
    document.querySelectorAll('.tt-lang-btn').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.dataset.lang === lang));
      btn.classList.toggle('active', btn.getAttribute('data-lang') === lang);
    });
  }

  function setLang(l) {
    if (l !== 'en' && l !== 'ja') return;
    lang = l;
    if (window.ttRememberLanguage) window.ttRememberLanguage(l);
    var url = new URL(location.href);
    url.searchParams.set('lang', l);
    history.replaceState(history.state, '', url);
    apply();
    try {
      document.dispatchEvent(new CustomEvent('tt:langchange', { detail: { lang: l } }));
    } catch (e) {}
  }

  function getLang() { return lang; }

  // The shared shell mounts after this script. One delegated handler also covers its mobile controls.
  document.addEventListener('click', function (event) {
    var button = event.target.closest && event.target.closest('.tt-lang-btn');
    if (button) setLang(button.getAttribute('data-lang'));
  });

  window.TT_I18N = { t: get, setLang: setLang, getLang: getLang, apply: apply };
  apply();
})();
