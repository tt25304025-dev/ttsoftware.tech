/**
 * CMS Frontend Binding — Tech Titans
 * Binds the existing website components to the Hono public APIs.
 * Version: 18
 */
(function () {
  'use strict';

  var CMS_DEBUG = window.CMS_DEBUG === true ||
    (typeof localStorage !== 'undefined' && localStorage.getItem('CMS_DEBUG') === '1');

  function cmsDbg() {
    if (CMS_DEBUG && typeof console !== 'undefined' && console.log) {
      console.log.apply(console, ['[CMS DEBUG]'].concat(Array.prototype.slice.call(arguments)));
    }
  }

  function cmsDbgWarn() {
    if (CMS_DEBUG && typeof console !== 'undefined' && console.warn) {
      console.warn.apply(console, ['[CMS DEBUG]'].concat(Array.prototype.slice.call(arguments)));
    }
  }

  console.info('[CMS] Tech Titans CMS frontend v18 loaded. Set localStorage CMS_DEBUG=1 then refresh for verbose API logs.');

  function isJa() {
    if (window.TT_I18N && typeof window.TT_I18N.getLang === 'function') {
      return window.TT_I18N.getLang() === 'ja';
    }
    if (document.documentElement.lang === 'ja' || document.documentElement.getAttribute('data-lang') === 'ja') {
      return true;
    }
    try { return localStorage.getItem('tt-lang') === 'ja'; } catch (e) { return false; }
  }

  /* ─── API helpers ─────────────────────────────────────────── */
  function api(path) {
    var bust = Date.now() + '_' + Math.random().toString(36).slice(2, 9);
    var url = path + (path.indexOf('?') === -1 ? '?' : '&') + 't=' + bust;
    return fetch(url, {
      credentials: 'same-origin',
      cache: 'no-store'
    }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (body) {
      if (Array.isArray(body)) return body;
      if (body && Array.isArray(body.data)) return body.data;
      if (body && Array.isArray(body.content)) return body.content;
      return body;
    });
  }

  /* HTML-escape helper */
  function esc(s) {
    if (s == null) return '';
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escAttr(s) {
    if (s == null) return '';
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /** Safe http(s) href for team portfolio opens; blank if unusable. */
  function teamPortfolioClickUrl(url) {
    if (url == null || typeof url !== 'string') return '';
    var t = String(url).trim();
    if (!t) return '';
    var low = t.toLowerCase();
    if (low.indexOf('javascript:') === 0 || low.indexOf('data:') === 0) return '';
    if (low.indexOf('://') > 0 && low.indexOf('http://') !== 0 && low.indexOf('https://') !== 0) return '';
    if (low.indexOf('http://') !== 0 && low.indexOf('https://') !== 0) {
      t = 'https://' + t;
    }
    return t;
  }

  /* Re-observe newly injected .tt-reveal elements */
  function reObserve(container) {
    var obs = window.__ttRevealObs;
    if (!obs || !container) return;
    container.querySelectorAll('.tt-reveal:not(.is-visible)').forEach(function (el) {
      obs.observe(el);
    });
  }

  /* ─── 1. SETTINGS  (footer / contact / social / global) ───── */
  function loadSettings() {
    api('/api/settings').then(function (s) {

      /* ── Footer "Get in Touch" column ───────────────────── */
      var email = (s.contact_email || '').trim();
      var phone = (s.contact_phone || '').trim();
      var wa    = (s.whatsapp_number || '').trim();
      var waMsg = (s.whatsapp_message || 'Hi! I\'m interested in your services.').trim();
      var waUrl = wa ? 'https://wa.me/' + wa.replace(/[^0-9]/g, '') + '?text=' + encodeURIComponent(waMsg) : '';

      /* email links */
      if (email) {
        document.querySelectorAll('a[href^="mailto:"]').forEach(function (a) {
          var subject = a.href.indexOf('?subject=') !== -1 ? a.href.split('?subject=')[1] : '';
          a.href = 'mailto:' + email + (subject ? '?subject=' + subject : '');
          /* update visible text only if it looks like an email address */
          if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a.textContent.trim())) {
            a.textContent = email;
          }
        });
      }

      /* phone links */
      if (phone) {
        document.querySelectorAll('a[href^="tel:"]').forEach(function (a) {
          a.href = 'tel:' + phone.replace(/\s/g, '');
          if (/^[\d\s+\-()/]+$/.test(a.textContent.trim())) {
            a.textContent = phone;
          }
        });
      }

      /* WhatsApp links & Contact WA card */
      document.querySelectorAll('a[href*="wa.me"], [data-tt-wa-hidden]').forEach(function (a) {
        if (waUrl) {
          a.setAttribute('href', waUrl);
          a.removeAttribute('data-tt-wa-hidden');
          a.removeAttribute('hidden');
          a.removeAttribute('aria-hidden');
          a.style.removeProperty('display');
        } else {
          a.removeAttribute('href');
          a.setAttribute('data-tt-wa-hidden', '1');
          a.setAttribute('hidden', '');
          a.setAttribute('aria-hidden', 'true');
          a.style.display = 'none';
        }
      });
      document.querySelectorAll('.ct-wa-card').forEach(function (card) {
        if (waUrl) {
          card.removeAttribute('data-tt-wa-hidden');
          card.removeAttribute('hidden');
          card.removeAttribute('aria-hidden');
          card.style.removeProperty('display');
        } else {
          card.setAttribute('data-tt-wa-hidden', '1');
          card.setAttribute('hidden', '');
          card.setAttribute('aria-hidden', 'true');
          card.style.display = 'none';
        }
      });

      /* ── Footer copyright ───────────────────────────────── */
      var copy = (s.footer_copyright || '').trim();
      if (copy) {
        var bottomPs = document.querySelectorAll('.tt-footer-bottom > p');
        if (bottomPs.length) bottomPs[0].innerHTML = copy;
      }

      /* ── Footer brand description ───────────────────────── */
      var aboutText = (s.footer_about_text || '').trim();
      if (aboutText) {
        var brandP = document.querySelector('.tt-footer-brand > p, .tt-footer-brand-desc');
        if (brandP) brandP.textContent = aboutText;
      }

      /* ── Social links (footer socials row) ─────────────── */
      applySocialNetwork('linkedin', s.social_linkedin, 'LinkedIn');
      applySocialNetwork('x', s.social_twitter, 'X');
      applySocialNetwork('facebook', s.social_facebook || (window.TT_SOCIAL && window.TT_SOCIAL.facebookUrl) || '', 'Tech Titans on Facebook');
      applySocialNetwork('instagram', s.social_instagram, 'Instagram');
      applySocialNetwork('github', s.social_github, 'GitHub');
      applySocialNetwork('youtube', s.social_youtube, 'YouTube');
      applyTiktokFromSettings(s);

      /* ── Contact page specific ──────────────────────────── */
      applyContactPageSettings(s);

      cmsDbg('CMS data loaded: settings');
      if (window.TT_I18N) window.TT_I18N.apply();
    }).catch(function (e) { console.warn('CMS settings failed:', e.message); });
  }

  function updateSocialHref(selector, url) {
    if (!url || !url.trim()) return;
    document.querySelectorAll(selector).forEach(function (a) { a.href = url.trim(); });
  }

  /** Promote/demote [data-social] nodes so empty CMS URLs never invent destinations. */
  function applySocialNetwork(network, url, label) {
    var href = (url || '').trim();
    document.querySelectorAll('[data-social="' + network + '"]').forEach(function (el) {
      var parent = el.parentNode;
      if (!parent) return;
      if (window.TT_SOCIAL && typeof window.TT_SOCIAL.build === 'function') {
        var next = window.TT_SOCIAL.build(network, href, label || network);
        if (el.classList.contains('brxe-block') || el.classList.contains('u-radius-100')) {
          next.className = el.className.replace(/\btt-social-static\b/g, '').trim();
          if (!href) next.classList.add('tt-social-static');
          next.classList.add('tt-footer-social');
        }
        parent.replaceChild(next, el);
        return;
      }
      if (el.tagName === 'A' && href) el.href = href;
    });
  }

  /** TikTok: link only when URL non-empty and social_tiktok_enabled is true; otherwise keep visible static icon. */
  function applyTiktokFromSettings(s) {
    var url = (s.social_tiktok || '').trim();
    var enabled = String(s.social_tiktok_enabled || '').trim().toLowerCase() === 'true';
    var href = enabled && url ? url : '';
    applySocialNetwork('tiktok', href, 'TikTok');
    document.querySelectorAll('.tt-social-tiktok').forEach(function (a) {
      if (a.classList.contains('brxe-block')) {
        a.style.display = 'inline-flex';
      } else {
        a.style.removeProperty('display');
      }
    });
  }

  function applyContactPageSettings(s) {
    /* Contact page info items */
    var emailInfoA = document.querySelector('.ct-info-item a[href^="mailto:"]');
    if (emailInfoA && s.contact_email) {
      var emailTxt = emailInfoA.querySelector('p, span');
      if (emailTxt) emailTxt.textContent = s.contact_email;
      else if (/^[^\s@]+@[^\s@]+/.test(emailInfoA.textContent.trim()))
        emailInfoA.textContent = s.contact_email;
    }

    var phoneInfoA = document.querySelector('.ct-info-item a[href^="tel:"]');
    if (phoneInfoA && s.contact_phone) {
      var phoneTxt = phoneInfoA.querySelector('p, span');
      if (phoneTxt) phoneTxt.textContent = s.contact_phone;
      else if (/^[\d\s+\-()/]+$/.test(phoneInfoA.textContent.trim()))
        phoneInfoA.textContent = s.contact_phone;
    }

    /* Address span */
    if (s.contact_address) {
      document.querySelectorAll('.ct-info-item span[style]').forEach(function (sp) {
        if (sp.textContent.toLowerCase().indexOf('japan') !== -1 ||
            sp.textContent.toLowerCase().indexOf('sri lanka') !== -1) {
          sp.textContent = s.contact_address;
        }
      });
    }

    /* Contact form: project types from settings; budget ranges from /api/budget-ranges */
    updateSelectOptions('ct-project-type', s.contact_project_types);
  }

  function updateSelectOptions(selectId, rawValue) {
    if (!rawValue || !rawValue.trim()) return;
    var sel = document.getElementById(selectId);
    if (!sel) return;
    var opts = rawValue.split('\n').map(function (o) { return o.trim(); }).filter(Boolean);
    if (!opts.length) return;
    /* keep the first "placeholder" option */
    var first = sel.options[0] ? sel.options[0].outerHTML : '';
    sel.innerHTML = first + opts.map(function (o) {
      return '<option value="' + esc(o) + '">' + esc(o) + '</option>';
    }).join('');
  }

  var BUDGET_JA_MAP = {
    'Under ¥50,000 (LKR 105,000)': '¥50,000未満（約105,000 LKR）',
    '¥50,000 – ¥150,000 (LKR 105,000 – LKR 315,000)': '¥50,000 〜 ¥150,000（約105,000 〜 315,000 LKR）',
    '¥150,000 – ¥500,000 (LKR 315,000 – LKR 1,050,000)': '¥150,000 〜 ¥500,000（約315,000 〜 1,050,000 LKR）',
    '¥500,000+ (LKR 1,050,000+)': '¥500,000以上（1,050,000 LKR以上）'
  };

  function localizeBudgetLabel(dt, rt) {
    if (!isJa()) return dt;
    if (rt === 'NOT_SURE' || /not sure/i.test(dt)) return '未定・相談して決めたい';
    if (rt === 'CUSTOM_REQUEST' || /custom/i.test(dt)) return 'その他（具体的なご予算を入力）';
    return BUDGET_JA_MAP[dt] || dt;
  }

  function renderContactBudgetOptions(rows) {
    var sel = document.getElementById('ct-budget');
    if (!sel || !Array.isArray(rows)) return;
    var prevVal = rows.some(function (row) { return row.displayText === sel.value; }) ? sel.value : '';
    var placeholderText = isJa() ? 'ご予算帯を選択してください（任意）' : 'Select budget range';
    var first = '<option value="" disabled' + (prevVal ? '' : ' selected') + '>' + esc(placeholderText) + '</option>';
    var opts = rows.map(function (row) {
      var dt = (row.displayText != null) ? String(row.displayText) : '';
      var rt = (row.rangeType != null) ? String(row.rangeType) : '';
      var label = localizeBudgetLabel(dt, rt);
      var selected = prevVal && prevVal === dt ? ' selected' : '';
      return '<option value="' + escAttr(dt) + '" data-range-type="' + escAttr(rt) + '"' + selected + '>' + esc(label) + '</option>';
    }).join('');
    sel.innerHTML = first + opts;
    initContactBudgetCustomToggle();
  }

  function loadContactBudgetRangesFromApi() {
    var sel = document.getElementById('ct-budget');
    if (!sel) return;
    api('/api/budget-ranges').then(function (rows) {
      if (!Array.isArray(rows)) return;
      window.__ttBudgetRows = rows;
      renderContactBudgetOptions(rows);
    }).catch(function (e) {
      window.__ttBudgetRows = [];
      renderContactBudgetOptions([]);
      cmsDbgWarn('budget-ranges API failed:', e && e.message);
    });
  }

  function initContactBudgetCustomToggle() {
    var sel = document.getElementById('ct-budget');
    var wrap = document.getElementById('ct-budget-custom-wrap');
    var inp = document.getElementById('ct-budget-custom');
    if (!sel || !wrap) return;
    function syncBudgetCustomVisibility() {
      var opt = sel.options[sel.selectedIndex];
      var rt = opt ? (opt.getAttribute('data-range-type') || '') : '';
      var show = rt === 'CUSTOM_REQUEST';
      if (show) {
        wrap.style.display = '';
        wrap.removeAttribute('hidden');
      } else {
        wrap.style.display = 'none';
        wrap.setAttribute('hidden', 'hidden');
        if (inp) inp.value = '';
      }
    }
    if (sel.getAttribute('data-tt-budget-custom-bound') !== '1') {
      sel.setAttribute('data-tt-budget-custom-bound', '1');
      sel.addEventListener('change', syncBudgetCustomVisibility);
    }
    syncBudgetCustomVisibility();
  }

  /* ─── 2. GLOBAL STATS (by statKey) ─────────────────────────── */
  var STAT_LABEL_BY_SURFACE = {
    home_about: {
      projects_delivered: 'Successful Projects',
      years_experience: 'Years Experience',
      delivery_guarantee: 'Delivery Guarantee'
    },
    services_hero: {},
    projects_grid: {
      projects_delivered: 'Projects Delivered',
      happy_clients: 'Happy Clients',
      countries_served: 'Countries Served',
      client_satisfaction: 'Client Satisfaction'
    },
    about_grid: {
      years_experience: 'Years of Excellence'
    }
  };

  function normalizeStatKeyStr(k) {
    return (k != null && String(k).trim()) ? String(k).trim().toLowerCase() : '';
  }

  function slugKeyFromLabel(label) {
    if (!label) return '';
    return String(label).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
  }

  function inferStatKeyFromLabelJs(label) {
    if (!label) return null;
    var n = String(label).toLowerCase().replace(/\s+/g, ' ').trim();
    if (n.indexOf('project') >= 0 && (n.indexOf('deliver') >= 0 || n.indexOf('completed') >= 0 || n.indexOf('successful') >= 0)) {
      return 'projects_delivered';
    }
    if (n.indexOf('year') >= 0 && (n.indexOf('experience') >= 0 || n.indexOf('excellence') >= 0)) {
      return 'years_experience';
    }
    if (n === 'years' || n === 'experience') {
      return 'years_experience';
    }
    if (n.indexOf('happy') >= 0 && n.indexOf('client') >= 0) return 'happy_clients';
    if (n.indexOf('countr') >= 0 && n.indexOf('served') >= 0) return 'countries_served';
    if (n.indexOf('delivery') >= 0 && n.indexOf('guarantee') >= 0) return 'delivery_guarantee';
    if (n.indexOf('client') >= 0 && n.indexOf('satisfaction') >= 0) return 'client_satisfaction';
    return null;
  }

  function parseStatNumericAndSuffix(stat) {
    var raw = (stat && stat.value != null) ? String(stat.value).trim() : '';
    var explicit = (stat && stat.suffix != null) ? String(stat.suffix).trim() : '';
    var m = raw.match(/^([\d.]+)(.*)$/);
    var numFromRaw = 0;
    var tail = '';
    if (m) {
      numFromRaw = parseFloat(m[1]);
      tail = String(m[2] || '').trim();
    } else {
      numFromRaw = parseFloat(raw.replace(/[^0-9.]/g, '')) || 0;
    }
    if (isNaN(numFromRaw)) {
      numFromRaw = 0;
    }
    var sfx = explicit || tail;
    if (!sfx) {
      sfx = '+';
    }
    var numStr = (Math.floor(numFromRaw) === numFromRaw)
      ? String(Math.floor(numFromRaw))
      : String(numFromRaw);
    return { num: numFromRaw, numStr: numStr, suffix: sfx };
  }

  function buildStatsByKey(stats) {
    var map = {};
    var arr = stats || [];
    arr.forEach(function (st) {
      var k = normalizeStatKeyStr(st && st.statKey);
      if (!k) {
        return;
      }
      if (map[k]) {
        console.warn('[CMS] Duplicate statKey in API response:', k);
      }
      map[k] = st;
    });
    arr.forEach(function (st) {
      if (normalizeStatKeyStr(st && st.statKey)) {
        return;
      }
      var inf = inferStatKeyFromLabelJs(st && st.label);
      if (inf && !map[inf]) {
        map[inf] = st;
      }
    });
    arr.forEach(function (st) {
      var slug = slugKeyFromLabel(st && st.label);
      if (slug && !map[slug]) {
        map[slug] = st;
      }
    });
    return map;
  }

  function pickStatLabel(surface, key, stat) {
    var tbl = STAT_LABEL_BY_SURFACE[surface];
    if (tbl && tbl[key]) {
      return tbl[key];
    }
    return (stat && stat.label) ? stat.label : key;
  }

  function patchBricksCounterCountTo(el, countToStr) {
    var attr = el.getAttribute('data-bricks-counter-options');
    if (!attr) {
      return;
    }
    var safe = String(countToStr).replace(/&/g, '');
    var num = parseFloat(safe);
    if (isNaN(num)) {
      return;
    }
    var fromNum = (Math.floor(num) === num) ? Math.floor(num) : num;
    var next = attr;
    if (next.indexOf('"countTo"') !== -1) {
      next = next.replace(/"countTo"\s*:\s*"[^"]*"/, '"countTo":"' + safe + '"');
      next = next.replace(/"countFrom"\s*:\s*[0-9.]+/, '"countFrom":' + fromNum);
    } else {
      next = next.replace(/&quot;countTo&quot;:&quot;[^&]*&quot;/, '&quot;countTo&quot;:&quot;' + safe + '&quot;');
      next = next.replace(/&quot;countFrom&quot;:\s*([0-9.]+)/, '&quot;countFrom&quot;:' + fromNum);
    }
    if (next !== attr) {
      el.setAttribute('data-bricks-counter-options', next);
    }
  }

  function statValueIsPresent(stat) {
    if (!stat || stat.value == null) {
      return false;
    }
    return String(stat.value).trim().length > 0;
  }

  /**
   * Deferred Bricks / SiteGround combined JS binds counters while countTo is still 0.
   * Replacing the node without data-script-id / data-bricks-counter-options drops the
   * Bricks runtime so CMS owns the displayed number (Services/Projects are plain DOM).
   */
  function stripBricksCounterRuntime(el) {
    if (!el || el.getAttribute('data-tt-cms-bricks-stripped') === '1') {
      return el;
    }
    var needsStrip = el.hasAttribute('data-script-id') || el.hasAttribute('data-bricks-counter-options');
    if (!needsStrip) {
      el.setAttribute('data-tt-cms-bricks-stripped', '1');
      return el;
    }
    var parent = el.parentNode;
    if (!parent) {
      return el;
    }
    var nu = el.cloneNode(true);
    nu.removeAttribute('data-script-id');
    nu.removeAttribute('data-bricks-counter-options');
    nu.setAttribute('data-tt-cms-bricks-stripped', '1');
    parent.replaceChild(nu, el);
    return nu;
  }

  function normHeadingText(t) {
    return String(t || '').replace(/\s+/g, ' ').trim();
  }

  function findHomeAboutHeadingByLabel(labelNeedle) {
    var needle = normHeadingText(labelNeedle);
    if (!needle) {
      return null;
    }
    var h3s = document.querySelectorAll('#brxe-qjunnw h3.brxe-heading, #brxe-rkkamd h3.brxe-heading');
    var i;
    var h3;
    for (i = 0; i < h3s.length; i++) {
      h3 = h3s[i];
      if (normHeadingText(h3.textContent) === needle) {
        return h3;
      }
      if ((h3.textContent || '').indexOf(needle) !== -1) {
        return h3;
      }
    }
    return null;
  }

  function findHomeAboutCounterByLabel(labelNeedle) {
    var h3 = findHomeAboutHeadingByLabel(labelNeedle);
    var prev;
    if (!h3) {
      return null;
    }
    prev = h3.previousElementSibling;
    if (prev && prev.classList && prev.classList.contains('brxe-counter')) {
      return prev;
    }
    if (h3.parentElement) {
      return h3.parentElement.querySelector('.brxe-counter');
    }
    return null;
  }

  function findHomeAboutCounterByDataKey(key) {
    var roots = [
      document.querySelector('#brxe-rkkamd'),
      document.querySelector('#brxe-qjunnw'),
      document.querySelector('.home-about-stats'),
      document.querySelector('.about-stats')
    ];
    var i;
    var el;
    for (i = 0; i < roots.length; i++) {
      if (!roots[i]) {
        continue;
      }
      el = roots[i].querySelector('.brxe-counter[data-stat-key="' + key + '"]');
      if (el) {
        return el;
      }
    }
    return null;
  }

  function resolveHomeAboutCounterEl(row) {
    var byLabel = findHomeAboutCounterByLabel(row.labelNeedle);
    if (byLabel) {
      return byLabel;
    }
    return findHomeAboutCounterByDataKey(row.key);
  }

  function applyHomeAboutCounterFromStat(el, key, stat) {
    if (!el || !statValueIsPresent(stat)) {
      return false;
    }
    var parts = parseStatNumericAndSuffix(stat);
    if (!parts || parts.numStr === '' || isNaN(parts.num)) {
      return false;
    }
    el = stripBricksCounterRuntime(el);
    if (key) {
      el.setAttribute('data-stat-key', key);
    }
    var cnt = el.querySelector('.count');
    var sfx = el.querySelector('.suffix');
    var h3 = el.nextElementSibling && el.nextElementSibling.tagName === 'H3'
      ? el.nextElementSibling
      : (el.parentElement ? el.parentElement.querySelector('h3') : null);
    if (cnt) {
      cnt.textContent = parts.numStr;
    }
    if (sfx) {
      sfx.textContent = parts.suffix;
    }
    if (h3) {
      h3.textContent = pickStatLabel('home_about', key, stat);
    }
    patchBricksCounterCountTo(el, parts.numStr);
    return true;
  }

  var HOME_ABOUT_STAT_ROWS = [
    { key: 'projects_delivered', labelNeedle: 'Successful Projects' },
    { key: 'years_experience', labelNeedle: 'Years Experience' }
    // delivery_guarantee removed — unsupported marketing claim (Mission 04)
  ];

  /**
   * Home About Bricks counters: same pipeline as Services/Projects —
   * GET /api/stats → buildStatsByKey → direct statsByKey[data-stat-key] (see updateKeyedStatCards).
   */
  function updateHomeAboutBricks(statsByKey, stats) {
    var root = document.querySelector('#brxe-rkkamd');
    if (!root) {
      var p = (window.location.pathname || '').toLowerCase();
      if (p === '/' || p.endsWith('/') || p.endsWith('index.html')) {
        console.warn('[CMS] Home About stats: selector #brxe-rkkamd not found (skipped).');
      }
      return;
    }
    var counters = root.querySelectorAll('.brxe-counter[data-stat-key]');
    if (!counters.length) {
      console.warn('[CMS] Home About stats: no .brxe-counter[data-stat-key] inside #brxe-rkkamd.');
      return;
    }

    cmsDbg('Working stats method detected:', 'GET /api/stats → buildStatsByKey → statsByKey[data-stat-key] (same as Services updateKeyedStatCards); Home repatch after deferred Bricks');

    cmsDbg('/api/stats raw statKey values:', (stats || []).map(function (s) { return s.statKey || null; }));

    var homeStats = {};
    counters.forEach(function (el) {
      var key = normalizeStatKeyStr(el.getAttribute('data-stat-key'));
      if (!key) {
        return;
      }
      var st = statsByKey[key];
      homeStats[key] = st
        ? { statKey: st.statKey, value: st.value, suffix: st.suffix, label: st.label }
        : null;
    });
    cmsDbg('Home About stats data:', homeStats);
    cmsDbg('Updating Home About stats from database');

    Array.prototype.slice.call(counters).forEach(function (el) {
      var key = normalizeStatKeyStr(el.getAttribute('data-stat-key'));
      if (!key) {
        return;
      }
      var stat = statsByKey[key];
      if (!stat) {
        return;
      }
      applyHomeAboutCounterFromStat(el, key, stat);
    });
  }

  /**
   * Re-apply Home About numbers after Bricks / deferred combined JS may have reset DOM.
   * Resolves cards by heading label first, then data-stat-key (same keys as Services).
   */
  function forceUpdateHomeAboutStats(statsByKey) {
    HOME_ABOUT_STAT_ROWS.forEach(function (row) {
      var stat = statsByKey[row.key];
      if (!statValueIsPresent(stat)) {
        return;
      }
      var el = resolveHomeAboutCounterEl(row);
      if (!el) {
        console.warn('[CMS] forceUpdateHomeAboutStats: no counter node for', row.key);
        return;
      }
      applyHomeAboutCounterFromStat(el, row.key, stat);
    });
  }

  var __ttHomeStatsRepatchLoadBound = false;
  var __ttHomeStatsMoBound = false;
  var __ttHomeStatsMoTimer = null;

  function bindHomeAboutStatsMutationDefense() {
    var root = document.querySelector('#brxe-rkkamd');
    if (!root || __ttHomeStatsMoBound) {
      return;
    }
    __ttHomeStatsMoBound = true;
    var mo = new MutationObserver(function () {
      if (window.__ttApplyingHomeAbout) {
        return;
      }
      if (__ttHomeStatsMoTimer) {
        clearTimeout(__ttHomeStatsMoTimer);
      }
      __ttHomeStatsMoTimer = setTimeout(function () {
        __ttHomeStatsMoTimer = null;
        if (window.__ttLastStatsByKey) {
          window.__ttApplyingHomeAbout = true;
          try {
            forceUpdateHomeAboutStats(window.__ttLastStatsByKey);
          } finally {
            window.__ttApplyingHomeAbout = false;
          }
        }
      }, 90);
    });
    mo.observe(root, { subtree: true, characterData: true, childList: true });
  }

  function scheduleHomeAboutStatsRepatch(statsByKey, stats) {
    function run(reason) {
      cmsDbg('Home About stats repatch (' + reason + ')');
      window.__ttApplyingHomeAbout = true;
      try {
        updateHomeAboutBricks(statsByKey, stats);
        forceUpdateHomeAboutStats(statsByKey);
        bindHomeAboutStatsMutationDefense();
      } finally {
        window.__ttApplyingHomeAbout = false;
      }
    }
    /* loadPageContent runs on DOMContentLoaded, so this path is always after DCL. */
    run('domcontentloaded-after-api');
    run('immediate-after-api');
    setTimeout(function () { run('t+0ms'); }, 0);
    setTimeout(function () { run('t+500ms'); }, 500);
    setTimeout(function () { run('t+1500ms'); }, 1500);
    setTimeout(function () { run('t+2500ms'); }, 2500);
    if (!__ttHomeStatsRepatchLoadBound) {
      __ttHomeStatsRepatchLoadBound = true;
      window.addEventListener('load', function onLd() {
        window.removeEventListener('load', onLd);
        run('window-load');
      });
    }
  }

  function updateKeyedStatCards(surface, containerSel, cardSel, numSel, lblSel, statsByKey) {
    var root = document.querySelector(containerSel);
    if (!root) {
      return;
    }
    var cards = root.querySelectorAll(cardSel);
    if (!cards.length) {
      console.warn('[CMS] Stats [' + surface + ']: selector not found —', containerSel, cardSel);
      return;
    }
    var any = false;
    cards.forEach(function (card) {
      var key = (card.getAttribute('data-stat-key') || '').trim().toLowerCase();
      if (!key) {
        return;
      }
      any = true;
      var stat = statsByKey[key];
      if (!stat) {
        console.warn('[CMS] Stats [' + surface + ']: no API row for statKey', key);
        return;
      }
      var parts = parseStatNumericAndSuffix(stat);
      var numEl = card.querySelector(numSel);
      var lblEl = card.querySelector(lblSel);
      if (surface === 'projects_grid' && numEl) {
        numEl.setAttribute('data-target', String(parts.num));
        numEl.textContent = '0' + parts.suffix;
      } else if (numEl) {
        numEl.textContent = parts.numStr + parts.suffix;
      }
      if (lblEl) {
        lblEl.textContent = pickStatLabel(surface, key, stat);
      }
    });
    if (!any) {
      console.warn('[CMS] Stats [' + surface + ']: no elements with data-stat-key under', containerSel);
    }
  }

  function loadGlobalStats() {
    cmsDbg('Loading global stats...');
    api('/api/stats')
      .then(function (stats) {
        cmsDbg('Global stats response:', stats);
        /* ── Verified Company Statistics (/api/company-statistics) ── */
        loadCompanyStatistics();

        if (!stats || !stats.length) {
          console.warn('[CMS] /api/stats returned empty — using /api/company-statistics for verified metrics.');
          return;
        }
        var statsByKey = buildStatsByKey(stats);
        cmsDbg('API /api/stats keyed map keys:', Object.keys(statsByKey));

        updateHomeAboutBricks(statsByKey, stats);
        scheduleHomeAboutStatsRepatch(statsByKey, stats);

        if (document.querySelector('.sv-hero-stats .sv-stat[data-stat-key]')) {
          cmsDbg('Updating services stats');
          updateKeyedStatCards(
            'services_hero',
            '.sv-hero-stats',
            '.sv-stat[data-stat-key]',
            '.sv-stat-num',
            '.sv-stat-label',
            statsByKey
          );
        } else if (document.querySelector('.sv-hero-stats')) {
          console.warn('[CMS] Services hero stats: .sv-stat[data-stat-key] not found.');
        }

        if (document.querySelector('.ab-stats-grid .ab-stat-card[data-stat-key]')) {
          cmsDbg('Updating about stats');
          updateKeyedStatCards(
            'about_grid',
            '.ab-stats-grid',
            '.ab-stat-card[data-stat-key]',
            '.ab-stat-num',
            '.ab-stat-label',
            statsByKey
          );
        }

        if (document.querySelector('.pj-stats-grid .pj-stat-card[data-stat-key]')) {
          cmsDbg('Updating projects stats');
          updateKeyedStatCards(
            'projects_grid',
            '.pj-stats-grid',
            '.pj-stat-card[data-stat-key]',
            '.pj-stat-number',
            '.pj-stat-label',
            statsByKey
          );
          if (window.__ttResetPjStatCounters) {
            window.__ttResetPjStatCounters();
          }
          if (window.__ttAnimatePjStatCounters) {
            window.__ttAnimatePjStatCounters();
          }
        }

        var heroBadgeNums = document.querySelectorAll('.tt-hero-stat-num[data-stat-key], .hero-stat-num[data-stat-key]');
        heroBadgeNums.forEach(function (el) {
          var key = (el.getAttribute('data-stat-key') || '').trim().toLowerCase();
          var st = statsByKey[key];
          if (!st) {
            return;
          }
          var parts = parseStatNumericAndSuffix(st);
          el.textContent = parts.numStr + parts.suffix;
        });
        var heroBadgeLbls = document.querySelectorAll('.tt-hero-stat-lbl[data-stat-key], .hero-stat-lbl[data-stat-key]');
        heroBadgeLbls.forEach(function (el) {
          var key = (el.getAttribute('data-stat-key') || '').trim().toLowerCase();
          var st = statsByKey[key];
          if (!st) {
            return;
          }
          el.textContent = st.label || key;
        });

        cmsDbg('CMS data loaded: stats');
        window.__ttLastStatsByKey = statsByKey;
        window.__ttLastStats = stats;
        if (window.TT_I18N) window.TT_I18N.apply();
      })
      .catch(function (e) {
        console.warn('CMS stats failed:', e && e.message);
      });
  }

  function loadCompanyStatistics() {
    api('/api/company-statistics').then(function (data) {
      if (!data || typeof data !== 'object') return;
      var yearsVal = (data.years_of_service && data.years_of_service.visible && data.years_of_service.value)
        ? String(data.years_of_service.value) + '+'
        : null;
      var map = {
        years_experience: yearsVal,
        years_of_service: yearsVal,
        projects_delivered: (data.completed_projects && data.completed_projects.visible) ? String(data.completed_projects.value) + '+' : null,
        completed_projects: (data.completed_projects && data.completed_projects.visible) ? String(data.completed_projects.value) + '+' : null,
        internal_products: (data.internal_products && data.internal_products.visible) ? String(data.internal_products.value) : null,
        team_members: (data.team_members && data.team_members.visible) ? String(data.team_members.value) : null,
        happy_clients: (data.total_clients && data.total_clients.visible) ? String(data.total_clients.value) + '+' : null,
        countries_served: (data.countries_served && data.countries_served.visible) ? String(data.countries_served.value) + '+' : null
      };

      document.querySelectorAll('#brxe-rkkamd [data-stat-key], .ab-stats-grid [data-stat-key]').forEach(function (card) {
        var key = (card.getAttribute('data-stat-key') || '').trim().toLowerCase();
        var val = map[key];
        var host = card.closest('.brxe-block, .ab-stat-card') || card;
        if (!val) {
          host.style.display = 'none';
          return;
        }
        host.style.display = '';
        host.removeAttribute('hidden');
        var cnt = card.querySelector('.count') || card.querySelector('.ab-stat-num');
        var sfx = card.querySelector('.suffix');
        if (cnt && sfx) {
          var m = String(val).match(/^(\d+)(.*)$/);
          cnt.textContent = m ? m[1] : val;
          sfx.textContent = m ? m[2] : '';
        } else if (cnt) {
          cnt.textContent = val;
        }
      });
    }).catch(function (e) {
      cmsDbgWarn('company-statistics failed:', e && e.message);
    });
  }

  /* ─── 3. SERVICES — home page (#ts-grid) ────────────────────── */
  function loadServicesHome() {
    var grid = document.getElementById('ts-grid');
    if (!grid) {
      cmsDbgWarn('Selector not found: #ts-grid (services home grid — skipped)');
      return;
    }

    editorialData('/api/services').then(function (services) {
      if (!Array.isArray(services)) return;
      var section = document.getElementById('tt-services-section') || grid.closest('section');
      if (services.length === 0) {
        grid.innerHTML = '';
        if (section) {
          section.hidden = true;
          section.style.display = 'none';
        }
        return;
      }
      if (section) {
        section.hidden = false;
        section.style.removeProperty('display');
      }
      cmsDbg('API /api/services count:', services.length);
      var ja = isJa();
      var colors = ['blue', 'teal', 'cyan', 'purple', 'pink', 'blue', 'yellow'];
      var html = services.map(function (s, i) {
        var title = (ja && s.titleJa) ? s.titleJa : (s.title || '');
        var summary = (ja && (s.cardSummaryJa || s.descriptionJa))
          ? (s.cardSummaryJa || s.descriptionJa)
          : (s.cardSummary || s.description || '');
        var feats = (s.features || '').split(/\r?\n/)
          .map(function (f) { return f.replace(/^[-*•]\s*/, '').trim(); })
          .filter(Boolean);
        var featHtml = feats.slice(0, 3).map(function (f) {
          return '<li>' + esc(f) + '</li>';
        }).join('');
        var accent = (s.accentColor && /^[a-z]+$/i.test(s.accentColor)) ? s.accentColor.toLowerCase() : colors[i % colors.length];
        var targetSlug = s.solutionKey || s.slug || ('service-' + s.id);
        var imgUrl = (s.imageUrl || '').trim();
        var imgHtml = imgUrl
          ? '<div class="ts-card-media"><img width="1600" height="900" src="' + escAttr(showcaseAssetUrl(imgUrl)) + '" alt="' + escAttr(title) + '" loading="lazy" decoding="async" onerror="this.hidden=true"/></div>'
          : '';
        var linkText = (window.TT_I18N && window.TT_I18N.t('home.svcLink')) || 'Explore Service';
        return (
          '<article class="ts-card ts-in" data-c="' + escAttr(accent) + '" data-d="' + ((i % 4) * 85) + '">' +
            imgHtml +
            '<h3 class="ts-card-title">' + esc(title) + '</h3>' +
            '<p class="ts-card-desc">' + esc(summary) + '</p>' +
            '<div class="ts-sep"></div>' +
            (featHtml ? '<ul class="ts-feats">' + featHtml + '</ul>' : '') +
            '<a href="solutions.html#' + escAttr(targetSlug) + '" class="ts-link"><span data-i18n="home.svcLink">' + esc(linkText) + '</span> ' +
              '<svg class="tt-icon tt-icon--16 tt-icon--arrow" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" focusable="false">' +
                '<use href="/assets/icons/carbon/sprite.svg#carbon-arrow-right"></use>' +
              '</svg>' +
            '</a>' +
          '</article>'
        );
      }).join('');
      grid.innerHTML = html;
      if (window.__ttServicesIo) {
        grid.querySelectorAll('.ts-card').forEach(function (c) { window.__ttServicesIo.observe(c); });
      }
      if (typeof window.__ttInitServicesCarousel === 'function') {
        window.__ttInitServicesCarousel();
      }
      cmsDbg('CMS data loaded: services-home');
    }).catch(function (e) { console.warn('CMS services-home failed:', e.message); });
  }

  /* ─── 4. SERVICES — services page (.sv-grid-premium) ──────── */
  function loadServicesPage() {
    var grid = document.querySelector('.sv-grid-premium');
    if (!grid) return;

    api('/api/services').then(function (services) {
      if (!services || !services.length) return;
      var delays = ['delay-1', 'delay-2', 'delay-3', 'delay-4', 'delay-5', 'delay-6', 'delay-7'];
      var html = services.map(function (s, i) {
        var imgHtml = s.imageUrl
          ? '<div class="sv-card-img"><img src="' + esc(s.imageUrl) + '" alt="' + esc(s.title) + '" loading="lazy"/></div>'
          : '';
        return (
          '<div class="sv-card-premium tt-reveal ' + (delays[i] || '') + '">' +
            imgHtml +
            '<h3>' + esc(s.title) + '</h3>' +
            '<p>' + esc(s.description || '') + '</p>' +
            '<span class="sv-learn">Learn more ' +
              '<svg class="tt-icon tt-icon--16 tt-icon--arrow" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" focusable="false">' +
                '<use href="/assets/icons/carbon/sprite.svg#carbon-arrow-right"></use>' +
              '</svg>' +
            '</span>' +
          '</div>'
        );
      }).join('');
      grid.innerHTML = html;
      reObserve(grid);
      cmsDbg('CMS data loaded: services-page');
    }).catch(function (e) { console.warn('CMS services-page failed:', e.message); });
  }

  /** Root-relative or absolute URLs for CMS images (uploads, CDN). */
  function showcaseAssetUrl(u) {
    var s = (u || '').trim();
    if (!s) return '';
    if (/^https?:\/\//i.test(s) || s.indexOf('//') === 0) return s;
    if (s.charAt(0) === '/') return s;
    return '/' + s.replace(/^\/+/, '');
  }

  /* ─── 5. TECHNOLOGIES — home page marquee ─────────────────── */
  function loadTechnologies() {
    var tr1 = document.getElementById('tt-tr1');
    var tr2 = document.getElementById('tt-tr2');
    if (!tr1 && !tr2) return;

    editorialData('/api/technologies').then(function (techs) {
      if (!Array.isArray(techs)) return;
      var sec = (tr1 || tr2).closest('section');
      if (techs.length === 0) {
        if (tr1) tr1.innerHTML = '';
        if (tr2) tr2.innerHTML = '';
        if (sec) {
          sec.hidden = true;
          sec.style.display = 'none';
        }
        return;
      }
      if (sec) {
        sec.hidden = false;
        sec.style.removeProperty('display');
      }
      var half = Math.ceil(techs.length / 2);
      var row1 = techs.slice(0, half);
      var row2 = techs.slice(half);

      function buildItems(arr) {
        var defaultGlow = 'rgba(0,229,255,.28)';
        return arr.map(function (t) {
          var name = esc(t.name || '');
          var rawLogo = (t.logoUrl || '').trim();
          var src = rawLogo ? escAttr(showcaseAssetUrl(rawLogo)) : '';
          var img = rawLogo
            ? '<img class="tt-icon-img" src="' + src + '" alt="' + escAttr(t.name || '') + '" width="52" height="52" loading="lazy" onerror="this.style.display=\'none\'">'
            : '';
          return '<div class="tt-tc" style="--tg:' + defaultGlow + '">' + img + '<span class="tt-tn">' + name + '</span></div>';
        }).join('');
      }

      if (tr1) tr1.innerHTML = buildItems(row1) + buildItems(row1);
      if (tr2) tr2.innerHTML = buildItems(row2) + buildItems(row2);
      cmsDbg('CMS data loaded: technologies');
    }).catch(function (e) { console.warn('CMS technologies failed:', e.message); });
  }

  /* ─── 6. PROCESS STEPS — process.html ─────────────────────── */
  function loadProcessSteps() {
    var wrap = document.querySelector('.pr-timeline-wrap');
    if (!wrap) return;
    if (!wrap._ttStepTemplate) {
      var firstStep = wrap.querySelector('.pr-tl-step');
      if (!firstStep) return;
      wrap._ttStepTemplate = firstStep.cloneNode(true);
    }

    editorialData('/api/process-steps').then(function (steps) {
      if (!Array.isArray(steps)) return;
      var section = wrap.closest('section');
      if (steps.length === 0) {
        wrap.querySelectorAll('.pr-tl-step').forEach(function (n) { n.remove(); });
        if (section) {
          section.hidden = true;
          section.style.display = 'none';
        }
        return;
      }
      if (section) {
        section.hidden = false;
        section.style.removeProperty('display');
      }
      var ja = isJa();
      var existing = Array.prototype.slice.call(wrap.querySelectorAll('.pr-tl-step'));

      while (existing.length > steps.length) {
        var extra = existing.pop();
        if (extra) extra.remove();
      }
      while (existing.length < steps.length) {
        var cloned = wrap._ttStepTemplate.cloneNode(true);
        wrap.appendChild(cloned);
        existing.push(cloned);
      }

      steps.forEach(function (s, i) {
        var el = existing[i];
        if (!el) return;
        var num = s.stepNumber != null ? s.stepNumber : (i + 1);
        var numStr = num < 10 ? '0' + num : '' + num;
        var card = el.querySelector('.pr-tl-card');
        if (!card) return;

        var label = card.querySelector('.pr-tl-step-label');
        var h3    = card.querySelector('h3');
        var numEl = el.querySelector('.pr-tl-num');

        var mainP = null;
        var allPs = card.querySelectorAll('p');
        for (var k = 0; k < allPs.length; k++) {
          if (!allPs[k].closest('.pr-tl-details')) { mainP = allPs[k]; break; }
        }

        if (label) setEditorialText(label, (ja ? 'ステップ ' : 'Step ') + numStr);
        var titleVal = (ja && s.titleJa) ? s.titleJa : (s.title || '');
        var descVal = (ja && s.descriptionJa) ? s.descriptionJa : (s.description || '');
        if (h3 && titleVal) setEditorialText(h3, titleVal);
        if (mainP && descVal) setEditorialText(mainP, descVal);
        if (numEl) numEl.textContent = String(num);

        var durationNote = el.querySelector('.pr-tl-duration');
        if (s.duration) {
          if (!durationNote) {
            durationNote = document.createElement('div');
            durationNote.className = 'pr-tl-duration';
            durationNote.style.cssText = 'margin-top:.8rem;font-size:1.2rem;color:var(--tt-cyan,#00e5ff);font-weight:600;display:inline-flex;align-items:center;gap:.4rem';
            card.appendChild(durationNote);
          }
          durationNote.hidden = false;
          durationNote.innerHTML = '<svg class="tt-icon tt-icon--16" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" focusable="false"><use href="/assets/icons/carbon/sprite.svg#carbon-time"></use></svg> <span>' + esc(s.duration) + '</span>';
        } else if (durationNote) {
          durationNote.hidden = true;
        }
      });

      if (typeof window.__ttRefreshProcessTimeline === 'function') {
        window.__ttRefreshProcessTimeline();
      }
      cmsDbg('CMS data loaded: process-steps');
    }).catch(function (e) { console.warn('CMS process-steps failed:', e.message); });
  }

  /* ─── 7. TEAM MEMBERS — about.html ────────────────────────── */
  function loadTeam() {
    var grid = document.querySelector('.ab-founders-grid');
    if (!grid) return;

    if (!grid._ttTeamPortfolioBound) {
      grid._ttTeamPortfolioBound = true;
      grid.addEventListener('click', function (e) {
        if (e.target.closest('a[href]')) return;
        var card = e.target.closest('.ab-founder-card[data-portfolio-url]');
        if (!card || !grid.contains(card)) return;
        var url = card.getAttribute('data-portfolio-url');
        if (!url) return;
        e.preventDefault();
        window.open(url, '_blank', 'noopener,noreferrer');
      });
      grid.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        var card = e.target.closest('.ab-founder-card[data-portfolio-url]');
        if (!card || !grid.contains(card) || document.activeElement !== card) return;
        if (e.target.closest('a[href]')) return;
        var url = card.getAttribute('data-portfolio-url');
        if (!url) return;
        e.preventDefault();
        window.open(url, '_blank', 'noopener,noreferrer');
      });
    }

    editorialData('/api/team').then(function (members) {
      if (!Array.isArray(members)) return;
      var section = grid.closest('section');
      if (members.length === 0) {
        grid.innerHTML = '';
        if (section) {
          section.hidden = true;
          section.style.display = 'none';
        }
        return;
      }
      if (section) {
        section.hidden = false;
        section.style.removeProperty('display');
      }
      var roleColors = ['ab-founder-role--cyan', 'ab-founder-role--purple', 'ab-founder-role--cyan', 'ab-founder-role--purple'];
      var glowColors = ['rgba(0,229,255,.15)', 'rgba(123,47,255,.15)', 'rgba(0,229,255,.15)', 'rgba(123,47,255,.15)'];

      var html = members.map(function (m, i) {
        var imgHtml = m.imageUrl
          ? '<img src="' + escAttr(showcaseAssetUrl(m.imageUrl)) + '" alt="' + escAttr(m.name) + '" loading="lazy"/>'
          : '<div style="width:100%;height:100%;min-height:220px;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.04);color:rgba(0,229,255,.85)"><svg class="tt-icon tt-icon--32" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" focusable="false"><use href="/assets/icons/carbon/sprite.svg#carbon-user"></use></svg></div>';
        var socialLinks = '';
        if (m.linkedinUrl) socialLinks += '<a href="' + escAttr(m.linkedinUrl) + '" target="_blank" rel="noopener noreferrer" style="color:var(--tt-cyan,#00e5ff);font-size:1.3rem;margin-top:.8rem;display:inline-block">LinkedIn →</a>';
        if (m.twitterUrl) socialLinks += ' <a href="' + escAttr(m.twitterUrl) + '" target="_blank" rel="noopener noreferrer" style="color:rgba(250,250,250,.45);font-size:1.3rem;margin-left:.8rem">𝕏</a>';
        var pfHref = teamPortfolioClickUrl(m.portfolioUrl || m.professionalUrl);
        var ja = isJa();
        var roleLabel = (ja && m.roleJa) ? m.roleJa : (m.role || '');
        var bioText = (ja && m.bioJa) ? m.bioJa : (m.bio || '');
        var metaLine = [m.department, m.expertise].filter(Boolean).join(' · ');
        var portfolioLabel = ja ? 'ポートフォリオを見る' : 'View Portfolio';
        var portfolioHint = pfHref
          ? '<p class="ab-founder-portfolio-hint" style="margin-top:1rem;margin-bottom:0;display:flex;align-items:center;justify-content:center;gap:.45rem;font-size:1.2rem;color:rgba(0,229,255,.72)"><svg class="tt-icon tt-icon--16" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" focusable="false"><use href="/assets/icons/carbon/sprite.svg#carbon-launch"></use></svg> ' + portfolioLabel + '</p>'
          : '';
        var delayClass = i < 4 ? ' delay-' + (i + 1) : '';
        var cardOpen = pfHref
          ? '<div class="ab-founder-card ab-founder-card--portfolio tt-reveal' + delayClass + '" data-portfolio-url="' + escAttr(pfHref) + '" role="link" tabindex="0" aria-label="Open portfolio website for ' + escAttr(m.name) + '">'
          : '<div class="ab-founder-card tt-reveal' + delayClass + '">';

        return (
          cardOpen +
            '<div class="ab-founder-img ab-founder-img--zoom-in">' + imgHtml + '</div>' +
            '<div class="ab-founder-info">' +
              '<h3 class="ab-founder-name">' + esc(m.name) + '</h3>' +
              '<span class="ab-founder-role ' + roleColors[i % roleColors.length] + '">' + esc(roleLabel) + '</span>' +
              (metaLine ? '<p style="margin-top:.5rem;font-size:1.2rem;color:rgba(0,229,255,.75)">' + esc(metaLine) + '</p>' : '') +
              (bioText ? '<p style="margin-top:.8rem;font-size:1.35rem;color:rgba(250,250,250,.5);line-height:1.65">' + esc(bioText) + '</p>' : '') +
              socialLinks +
              portfolioHint +
            '</div>' +
            '<div class="ab-founder-glow" style="background:' + glowColors[i % glowColors.length] + '"></div>' +
          '</div>'
        );
      }).join('');
      if (window.__ttRevealObs) grid.querySelectorAll('.tt-reveal').forEach(function (el) { window.__ttRevealObs.unobserve(el); });
      grid.innerHTML = html;
      reObserve(grid);
      document.dispatchEvent(new CustomEvent('tt:team-rendered'));
      cmsDbg('CMS data loaded: team');
    }).catch(function (e) { console.warn('CMS team failed:', e.message); });
  }

  /* ─── 8. NAVBAR — custom .tt-nav pages (not index.html Bricks nav) */
  function loadNavbar() {
    /* Unified navigation is owned by tt-shell.js (Home | Solutions | Process | About | Contact).
       Keep /api/navbar fetch non-destructive so legacy DB rows (Services/Projects) cannot override it. */
    if (window.TT_SHELL) {
      loadEditorialNavigation();
      return;
    }
    var nav       = document.querySelector('.tt-nav');
    var mobileNav = document.querySelector('#tt-mobile-nav');
    if (!nav && !mobileNav) return;

    api('/api/navbar').then(function (items) {
      if (!items || !items.length) return;
      var page = window.location.pathname.split('/').pop() || 'index.html';

      function isActive(item) {
        return item.url === page || (page === '' && item.url === 'index.html');
      }

      /* Top-level items only (parentId == null) */
      var topItems = items.filter(function (it) { return !it.parentId; });

      function renderLinks(container, activeClass) {
        if (!container) return;
        /* Replace all menu anchors: static HTML often matches CMS item count, which used to skip updates. */
        container.querySelectorAll('a').forEach(function (a) {
          a.remove();
        });
        topItems.forEach(function (item) {
          var a = document.createElement('a');
          a.href = item.url || '#';
          a.textContent = item.label;
          a.className = isActive(item) ? activeClass : '';
          a.setAttribute('data-cms-nav', '1');
          container.appendChild(a);
        });
      }

      renderLinks(nav, 'active');
      renderLinks(mobileNav, 'active');
      cmsDbg('CMS data loaded: navbar');
    }).catch(function (e) { console.warn('CMS navbar failed:', e.message); });
  }

  /* ─── 9. FAQ & TESTIMONIALS ────────────────────────────────── */
  function syncHomeFaqJsonLd(items) {
    var existing = document.getElementById('tt-faq-jsonld');
    if (!items || !items.length) {
      if (existing) existing.remove();
      return;
    }
    var ja = isJa();
    var schema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: items.map(function (item) {
        var q = (ja && item.questionJa) ? item.questionJa : (item.question || '');
        var a = (ja && item.answerJa) ? item.answerJa : (item.answer || '');
        return {
          '@type': 'Question',
          name: q,
          acceptedAnswer: { '@type': 'Answer', text: a }
        };
      })
    };
    if (!existing) {
      existing = document.createElement('script');
      existing.type = 'application/ld+json';
      existing.id = 'tt-faq-jsonld';
      document.head.appendChild(existing);
    }
    existing.textContent = JSON.stringify(schema);
  }

  function toggleBricksFaqItem(trigger) {
    var item = trigger.closest('.accordion-item');
    if (!item) return;
    var isOpen = item.classList.toggle('brx-open');
    trigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  }

  function loadFaq(page) {
    var container = page === 'home'
      ? document.getElementById('brxe-dmjelm')
      : page === 'process'
        ? document.getElementById('tt-process-faq-list')
        : document.querySelector('#tt-faq-accordion, .tt-faq-list, .cms-faq-container');
    if (!container) return;

    editorialData('/api/faq?page=' + encodeURIComponent(page)).then(function (items) {
      if (!Array.isArray(items)) return;
      var section = page === 'home'
        ? document.getElementById('brxe-ibzzry')
        : page === 'process'
          ? document.getElementById('tt-process-faq-section')
          : container.closest('section');

      if (items.length === 0) {
        container.innerHTML = '';
        if (section) {
          section.hidden = true;
          section.style.display = 'none';
        }
        if (page === 'home') syncHomeFaqJsonLd([]);
        return;
      }

      if (section) {
        section.hidden = false;
        section.style.removeProperty('display');
      }

      var ja = isJa();
      var isBricks = container.id === 'brxe-dmjelm';
      var openIds = new Set();
      container.querySelectorAll('.accordion-item.brx-open, .tt-faq-item.open').forEach(function (el) {
        var fid = el.getAttribute('data-faq-id');
        if (fid) openIds.add(fid);
      });

      if (isBricks) {
        container.removeAttribute('data-script-id');
        container.setAttribute('data-tt-cms-faq', page);
        if (!container.dataset.ttFaqBound) {
          container.dataset.ttFaqBound = '1';
          container.addEventListener('click', function (e) {
            var trigger = e.target.closest('.accordion-title-wrapper');
            if (!trigger || !container.contains(trigger)) return;
            toggleBricksFaqItem(trigger);
          });
          container.addEventListener('keydown', function (e) {
            if (e.key !== 'Enter' && e.key !== ' ') return;
            var trigger = e.target.closest('.accordion-title-wrapper');
            if (!trigger || !container.contains(trigger)) return;
            e.preventDefault();
            toggleBricksFaqItem(trigger);
          });
        }

        container.innerHTML = items.map(function (item, idx) {
          var q = (ja && item.questionJa) ? item.questionJa : (item.question || '');
          var a = (ja && item.answerJa) ? item.answerJa : (item.answer || '');
          var fid = String(item.id != null ? item.id : idx);
          var isOpen = openIds.has(fid);
          var panelId = 'panel-accordion-dmjelm-' + idx;
          var btnId = 'accordion-dmjelm-' + idx;
          return (
            '<li class="accordion-item' + (isOpen ? ' brx-open' : '') + '" data-faq-id="' + escAttr(fid) + '">' +
              '<div class="accordion-title-wrapper" aria-controls="' + escAttr(panelId) + '" aria-expanded="' + (isOpen ? 'true' : 'false') + '" id="' + escAttr(btnId) + '" role="button" tabindex="0">' +
                '<div class="accordion-title icon-left">' +
                  '<h3 class="title">' + esc(q) + '</h3>' +
                  '<svg class="tt-icon tt-icon--20 tt-faq-chevron" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" focusable="false"><use href="/assets/icons/carbon/sprite.svg#carbon-chevron-down"></use></svg>' +
                '</div>' +
              '</div>' +
              '<div class="accordion-content-wrapper" role="region" aria-labelledby="' + escAttr(btnId) + '" id="' + escAttr(panelId) + '">' +
                '<p>' + esc(a).replace(/\r?\n/g, '<br>') + '</p>' +
              '</div>' +
            '</li>'
          );
        }).join('');
        if (page === 'home') syncHomeFaqJsonLd(items);
      } else {
        container.setAttribute('data-tt-cms-faq', page);
        if (!container.dataset.ttFaqBound) {
          container.dataset.ttFaqBound = '1';
          container.addEventListener('click', function (e) {
            var btn = e.target.closest('.tt-faq-q');
            if (!btn || !container.contains(btn)) return;
            var itemEl = btn.closest('.tt-faq-item');
            if (!itemEl) return;
            var open = itemEl.classList.toggle('open');
            btn.setAttribute('aria-expanded', open ? 'true' : 'false');
          });
        }
        container.innerHTML = items.map(function (item, idx) {
          var q = (ja && item.questionJa) ? item.questionJa : (item.question || '');
          var a = (ja && item.answerJa) ? item.answerJa : (item.answer || '');
          var fid = String(item.id != null ? item.id : idx);
          var isOpen = openIds.has(fid);
          return (
            '<div class="tt-faq-item' + (isOpen ? ' open' : '') + '" data-faq-id="' + escAttr(fid) + '">' +
              '<button class="tt-faq-q" type="button" aria-expanded="' + (isOpen ? 'true' : 'false') + '">' +
                '<span>' + esc(q) + '</span>' +
                '<span class="tt-faq-icon" aria-hidden="true">+</span>' +
              '</button>' +
              '<div class="tt-faq-a"><p>' + esc(a).replace(/\r?\n/g, '<br>') + '</p></div>' +
            '</div>'
          );
        }).join('');
      }
      cmsDbg('CMS data loaded: faq-' + page);
    }).catch(function (e) { console.warn('CMS faq failed:', e.message); });
  }

  function loadTestimonials() {
    var section = document.getElementById('tt-testimonials-section');
    var grid = document.getElementById('tt-testimonials-grid');
    if (!section || !grid) return;

    editorialData('/api/testimonials').then(function (items) {
      if (!Array.isArray(items) || items.length === 0) {
        grid.innerHTML = '';
        section.hidden = true;
        section.style.display = 'none';
        return;
      }
      section.hidden = false;
      section.style.removeProperty('display');
      grid.innerHTML = items.map(function (t) {
        var name = t.clientName || '';
        var roleParts = [t.clientTitle, t.clientCompany].filter(Boolean).join(' · ');
        var rating = Number(t.rating);
        var starsHtml = (Number.isInteger(rating) && rating >= 1 && rating <= 5)
          ? '<div class="tt-testi-stars" aria-label="' + rating + ' out of 5 stars">' + '★'.repeat(rating) + '☆'.repeat(5 - rating) + '</div>'
          : '';
        var avatarSrc = (t.avatarUrl || '').trim();
        var initials = name.trim().slice(0, 2).toUpperCase() || 'TT';
        var avatarHtml = avatarSrc
          ? '<img class="tt-testi-avatar" src="' + escAttr(showcaseAssetUrl(avatarSrc)) + '" alt="' + escAttr(name) + '" loading="lazy" onerror="this.style.display=\'none\'"/>'
          : '<div class="tt-testi-avatar tt-testi-avatar--initials" aria-hidden="true">' + esc(initials) + '</div>';
        return (
          '<article class="tt-testi-card">' +
            starsHtml +
            '<blockquote class="tt-testi-quote">\u201c' + esc(t.content || '') + '\u201d</blockquote>' +
            '<div class="tt-testi-author">' +
              avatarHtml +
              '<div>' +
                '<p class="tt-testi-name">' + esc(name) + '</p>' +
                (roleParts ? '<p class="tt-testi-role">' + esc(roleParts) + '</p>' : '') +
              '</div>' +
            '</div>' +
          '</article>'
        );
      }).join('');
      cmsDbg('CMS data loaded: testimonials');
    }).catch(function (e) { console.warn('CMS testimonials failed:', e.message); });
  }

  /* ─── Home: Client Work & Success Stories (dynamic slides) ─── */
  var SVG_SHOWCASE_GLOBE = '<svg class="tt-icon tt-icon--24" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" focusable="false"><use href="/assets/icons/carbon/sprite.svg#carbon-globe"></use></svg>';
  var SVG_SHOWCASE_PEN = '<svg class="tt-icon tt-icon--24" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" focusable="false"><use href="/assets/icons/carbon/sprite.svg#carbon-pen"></use></svg>';
  var SVG_IND_BRIEF = '<svg class="tt-icon tt-icon--16" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" focusable="false"><use href="/assets/icons/carbon/sprite.svg#carbon-portfolio"></use></svg>';
  var SVG_IND_FOOD = '<svg class="tt-icon tt-icon--16" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" focusable="false"><use href="/assets/icons/carbon/sprite.svg#carbon-restaurant"></use></svg>';

  function showcaseWebsiteHref(url) {
    var u = (url || '').trim();
    if (!u) return '#';
    if (/^https?:\/\//i.test(u)) return u;
    return 'https://' + u;
  }

  function showcaseWebsiteLabel(url) {
    try {
      var u = (url || '').trim();
      if (!u) return '';
      var abs = showcaseWebsiteHref(u);
      var h = new URL(abs).hostname.replace(/^www\./i, '');
      return h || u;
    } catch (err) {
      return url || '';
    }
  }

  function buildShowcaseSlideHtml(st, idx) {
    var logoUrl = (st.logoImageUrl || '').trim();
    var iconInner = logoUrl
      ? '<img src="' + escAttr(showcaseAssetUrl(logoUrl)) + '" alt="" style="width:28px;height:28px;object-fit:contain;filter:drop-shadow(0 0 8px rgba(0,229,255,.3))">'
      : (idx % 2 === 0 ? SVG_SHOWCASE_GLOBE : SVG_SHOWCASE_PEN);
    var i18n = window.TT_I18N;
    var tl = function(k, fb) { return i18n ? i18n.t(k) : fb; };
    var ja = isJa();
    var rawBadge = (st.statusBadge || '').trim();
    var badge = tl('home.liveBadge', 'Live Project');
    if (rawBadge) {
      if (ja && /^live project$/i.test(rawBadge)) badge = tl('home.liveBadge', '公開中');
      else if (ja && /^under development$/i.test(rawBadge)) badge = '開発中';
      else badge = rawBadge;
    }
    var subtitle = st.subtitle || '';
    var industry = st.industry || '';
    var serviceName = st.serviceName || '';
    if (ja) {
      if (/Travel\s*&\s*Tourism/i.test(subtitle)) subtitle = '旅行・観光';
      else if (/Food\s*&\s*Restaurant/i.test(subtitle)) subtitle = '飲食・レストラン';
      if (/Travel\s*&\s*Tourism/i.test(industry)) industry = '旅行・観光';
      else if (/Food\s*&\s*Restaurant/i.test(industry)) industry = '飲食・レストラン';
      if (/Web Application Development/i.test(serviceName)) serviceName = 'Webサイト・Webアプリ開発';
      else if (/POS\s*&\s*Inventory/i.test(serviceName)) serviceName = 'POS・在庫管理システム';
      else if (/Business Software/i.test(serviceName)) serviceName = '業務システム開発';
    }
    var quote = (st.testimonialQuote || '').trim();
    var quoteBlock = quote
      ? '<p class="tw-quote">\u201c' + esc(quote) + '\u201d</p>'
      : '';
    var webUrl = (st.websiteUrl || '').trim();
    var webLabel = showcaseWebsiteLabel(webUrl);
    var webCell = webUrl
      ? '<a href="' + escAttr(showcaseWebsiteHref(webUrl)) + '" target="_blank" rel="noopener">' + esc(webLabel) + '</a>'
      : '';
    var highlights = st.highlights || [];
    var hlHtml = highlights.map(function (h) {
      var t = (h && h.text) ? h.text : '';
      var c = h && h.dotColor ? String(h.dotColor).trim() : '';
      var dotExtra = '';
      if (/^#[0-9A-Fa-f]{3,8}$/.test(c)) {
        dotExtra = ' style="background:' + c + ';box-shadow:0 0 8px ' + c + '"';
      }
      return '<div class="tw-hl-card"><span class="tw-hl-dot"' + dotExtra + '></span><span class="tw-hl-text">' + esc(t) + '</span></div>';
    }).join('');
    var imgPos = idx > 0 ? ' style="object-position:center center;"' : '';
    var mainSrc = showcaseAssetUrl(st.mainImageUrl);
    var alt = esc((st.title || 'Project') + ' by Tech Titans');
    var btnRaw = (st.buttonLink || '').trim();
    var btnHrefFinal = btnRaw ? showcaseWebsiteHref(btnRaw) : (webUrl ? showcaseWebsiteHref(webUrl) : '#');
    var btnHref = escAttr(btnHrefFinal);
    var btnText = (st.buttonText || '').trim();
    if (!btnText || (ja && /^view project$/i.test(btnText))) {
      btnText = tl('home.viewProject', 'View Project');
    }
    return (
      '<div class="tw-showcase' + (idx === 0 ? ' tw-slide-active' : '') + '" id="tw-slide-' + idx + '">' +
        '<div class="tw-left" id="tw-left-' + idx + '">' +
          '<div class="tw-orb tw-orb--1" aria-hidden="true"></div>' +
          '<div class="tw-orb tw-orb--2" aria-hidden="true"></div>' +
          '<div class="tw-orb tw-orb--3" aria-hidden="true"></div>' +
          '<div class="tw-corner tw-corner--tl" aria-hidden="true"></div>' +
          '<div class="tw-corner tw-corner--br" aria-hidden="true"></div>' +
          '<div class="tw-img-wrap" id="tw-img-wrap-' + idx + '">' +
            '<img src="' + escAttr(mainSrc) + '" alt="' + alt + '" loading="lazy" draggable="false"' + imgPos + '>' +
          '</div>' +
          '<div style="position:absolute;bottom:24px;left:24px;z-index:10;">' +
            '<span class="tw-live-badge"><span class="tw-live-dot"></span>' + esc(badge) + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="tw-right">' +
          '<div class="tw-proj-header">' +
            '<div>' +
              '<h3 class="tw-proj-title">' + esc(st.title || '') + '</h3>' +
              '<p class="tw-proj-cat">' + esc(subtitle) + '</p>' +
            '</div>' +
            '<div class="tw-proj-icon">' + iconInner + '</div>' +
          '</div>' +
          quoteBlock +
          '<ul class="tw-info-list">' +
            '<li class="tw-info-row">' +
              '<div class="tw-info-icon" aria-hidden="true"><svg class="tt-icon tt-icon--16" viewBox="0 0 32 32" fill="currentColor" focusable="false"><use href="/assets/icons/carbon/sprite.svg#carbon-user"></use></svg></div>' +
              '<div class="tw-info-body"><span class="tw-info-lbl">' + tl('home.lblClient','Client') + '</span><span class="tw-info-val">' + esc(st.clientName || '') + '</span></div>' +
            '</li>' +
            '<li class="tw-info-row">' +
              '<div class="tw-info-icon" aria-hidden="true">' + (idx % 2 === 0 ? SVG_IND_BRIEF : SVG_IND_FOOD) + '</div>' +
              '<div class="tw-info-body"><span class="tw-info-lbl">' + tl('home.lblIndustry','Industry') + '</span><span class="tw-info-val">' + esc(industry) + '</span></div>' +
            '</li>' +
            '<li class="tw-info-row">' +
              '<div class="tw-info-icon" aria-hidden="true"><svg class="tt-icon tt-icon--16" viewBox="0 0 32 32" fill="currentColor" focusable="false"><use href="/assets/icons/carbon/sprite.svg#carbon-code"></use></svg></div>' +
              '<div class="tw-info-body"><span class="tw-info-lbl">' + tl('home.lblService','Service') + '</span><span class="tw-info-val">' + esc(serviceName) + '</span></div>' +
            '</li>' +
            '<li class="tw-info-row">' +
              '<div class="tw-info-icon" aria-hidden="true"><svg class="tt-icon tt-icon--16" viewBox="0 0 32 32" fill="currentColor" focusable="false"><use href="/assets/icons/carbon/sprite.svg#carbon-launch"></use></svg></div>' +
              '<div class="tw-info-body"><span class="tw-info-lbl">' + tl('home.lblWebsite','Website') + '</span><span class="tw-info-val">' + webCell + '</span></div>' +
            '</li>' +
          '</ul>' +
          '<div class="tw-divider"></div>' +
          '<p class="tw-hl-heading">' + tl('home.projectHighlights','Project Highlights') + '</p>' +
          '<div class="tw-highlights">' + hlHtml + '</div>' +
          '<a href="' + btnHref + '" target="_blank" rel="noopener" class="tw-cta-btn">' +
            esc(btnText) +
            '<svg class="tt-icon tt-icon--16 tt-icon--arrow" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" focusable="false"><use href="/assets/icons/carbon/sprite.svg#carbon-arrow-right"></use></svg>' +
          '</a>' +
        '</div>' +
      '</div>'
    );
  }

  /** Header + slider chrome start at opacity:0 until .tw-in; IO can miss after async inject — force visible once slides exist. */
  function revealShowcaseChrome() {
    var sec = document.getElementById('tt-showcase');
    var outer = document.getElementById('tw-showcase-card');
    var hdr = document.getElementById('tw-header');
    requestAnimationFrame(function () {
      if (hdr) hdr.classList.add('tw-in');
      if (outer) {
        outer.classList.add('tw-in');
        outer.style.removeProperty('opacity');
        outer.style.removeProperty('visibility');
        outer.style.removeProperty('transform');
        outer.style.removeProperty('display');
      }
      if (sec) {
        sec.style.removeProperty('display');
        sec.style.removeProperty('opacity');
        sec.style.removeProperty('visibility');
      }
    });
  }

  window.__ttInitShowcaseSlider = function () {
    var INTERVAL = 5500;
    var outer = document.getElementById('tw-showcase-card');
    var wrap = document.getElementById('tw-slides-wrap');
    if (!outer || !wrap) return;
    if (window.__ttShowcaseTimer) {
      clearInterval(window.__ttShowcaseTimer);
      window.__ttShowcaseTimer = null;
    }
    var slides = wrap.querySelectorAll('.tw-showcase');
    var TOTAL = slides.length;
    if (TOTAL < 1) return;

    var dotsEl = document.getElementById('tw-dots');
    var dots = [];
    if (dotsEl) {
      dotsEl.innerHTML = '';
      for (var i = 0; i < TOTAL; i++) {
        var sp = document.createElement('span');
        sp.className = 'tw-dot' + (i === 0 ? ' tw-dot-active' : '');
        sp.setAttribute('data-idx', String(i));
        sp.setAttribute('aria-label', 'Project ' + (i + 1));
        dotsEl.appendChild(sp);
        dots.push(sp);
      }
    }

    var current = 0;
    Array.prototype.forEach.call(slides, function (s, idx) {
      if (idx === 0) s.classList.add('tw-slide-active');
      else s.classList.remove('tw-slide-active');
    });

    function goTo(idx) {
      if (TOTAL < 1) return;
      slides[current].classList.remove('tw-slide-active');
      if (dots.length) dots[current].classList.remove('tw-dot-active');
      current = (idx + TOTAL) % TOTAL;
      slides[current].classList.add('tw-slide-active');
      if (dots.length) dots[current].classList.add('tw-dot-active');
    }

    function bindParallax(leftEl, wrapEl) {
      if (!leftEl || !wrapEl) return;
      leftEl.addEventListener('mousemove', function (e) {
        var r = leftEl.getBoundingClientRect();
        var dx = (e.clientX - r.left - r.width / 2) / r.width;
        var dy = (e.clientY - r.top - r.height / 2) / r.height;
        wrapEl.style.transform = 'translate(' + (dx * 10) + 'px,' + (dy * 7) + 'px)';
      });
      leftEl.addEventListener('mouseleave', function () {
        wrapEl.style.transition = 'transform .6s ease';
        wrapEl.style.transform = 'translate(0,0)';
        setTimeout(function () { wrapEl.style.transition = 'transform .07s linear'; }, 620);
      });
    }

    var paused = false;
    function startTimer() {
      if (TOTAL < 2) return;
      clearInterval(window.__ttShowcaseTimer);
      window.__ttShowcaseTimer = setInterval(function () {
        if (!paused) goTo(current + 1);
      }, INTERVAL);
    }

    if (TOTAL >= 2 && dots.length) {
      Array.prototype.forEach.call(dots, function (dot) {
        dot.onclick = function () {
          goTo(parseInt(dot.getAttribute('data-idx'), 10));
          startTimer();
        };
      });
    }

    var prev = document.getElementById('tw-prev');
    var next = document.getElementById('tw-next');
    if (prev) {
      prev.onclick = TOTAL >= 2 ? function () { goTo(current - 1); startTimer(); } : null;
    }
    if (next) {
      next.onclick = TOTAL >= 2 ? function () { goTo(current + 1); startTimer(); } : null;
    }

    outer.onmouseenter = function () { paused = true; };
    outer.onmouseleave = function () { paused = false; };

    for (var pi = 0; pi < TOTAL; pi++) {
      bindParallax(document.getElementById('tw-left-' + pi), document.getElementById('tw-img-wrap-' + pi));
    }

    if (!window.__ttShowcaseIoBound) {
      window.__ttShowcaseIoBound = true;
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          e.target.classList.add('tw-in');
          io.unobserve(e.target);
        });
      }, { threshold: 0.1 });
      var h = document.getElementById('tw-header');
      if (h) io.observe(h);
      io.observe(outer);
    } else {
      outer.classList.add('tw-in');
    }

    startTimer();
    revealShowcaseChrome();
  };

  function setShowcaseSliderControlsVisible(visible) {
    var c = document.getElementById('tw-slider-controls');
    if (c) c.style.display = visible ? '' : 'none';
  }

  function stopShowcaseAutoplay() {
    if (window.__ttShowcaseTimer) {
      clearInterval(window.__ttShowcaseTimer);
      window.__ttShowcaseTimer = null;
    }
  }

  function renderShowcaseEmptyState(wrap) {
    stopShowcaseAutoplay();
    var dotsEl = document.getElementById('tw-dots');
    if (dotsEl) dotsEl.innerHTML = '';
    setShowcaseSliderControlsVisible(false);
    wrap.innerHTML = '<p class="tw-sub" style="max-width:520px;margin:2.5rem auto 1rem;padding:0 1rem;text-align:center;color:rgba(245,245,245,.55)">No success stories available.</p>';
  }

  function loadHomeSuccessStories() {
    cmsDbg('CMS success stories loader started');
    var wrap = document.getElementById('tw-slides-wrap');
    cmsDbg('slidesWrap:', document.querySelector('#tw-slides-wrap'));
    if (!wrap) {
      console.warn('[CMS] Home success stories: #tw-slides-wrap missing — skip.');
      return;
    }

    editorialData('/api/home/success-stories')
      .then(function (stories) {
        cmsDbg('API success stories count:', Array.isArray(stories) ? stories.length : 'N/A');
        if (!Array.isArray(stories)) {
          throw new Error('response is not a JSON array');
        }
        if (stories.length === 0) {
          renderShowcaseEmptyState(wrap);
          revealShowcaseChrome();
          cmsDbg('Rendered success stories count: 0');
          return;
        }
        setShowcaseSliderControlsVisible(stories.length >= 2);
        var html = stories.map(function (st, idx) {
          return buildShowcaseSlideHtml(st, idx);
        }).join('');
        wrap.innerHTML = html;
        window.__ttInitShowcaseSlider();
        revealShowcaseChrome();
        cmsDbg('Rendered success stories count:', stories.length);
        cmsDbg('CMS data loaded: home-success-stories');
      })
      .catch(function (e) {
        console.warn('Success stories temporarily unavailable —', e && e.message);
        cmsDbgWarn('home success stories API failed:', e && e.message);
        renderShowcaseEmptyState(wrap);
        revealShowcaseChrome();
      });
  }

  var editorialRequests = Object.create(null);

  function editorialData(path) {
    if (!editorialRequests[path]) {
      editorialRequests[path] = api(path).finally(function () {
        delete editorialRequests[path];
      });
    }
    return editorialRequests[path];
  }

  function setEditorialText(node, value, lineBreaks) {
    if (!node || !value) return;
    node.setAttribute('data-tt-editorial', '');
    if (!lineBreaks) {
      if (node.textContent !== value) node.textContent = value;
      return;
    }
    var lines = String(value).split(/\r?\n/);
    var pieces = [];
    lines.forEach(function (line, index) {
      if (index) pieces.push(document.createElement('br'));
      pieces.push(document.createTextNode(line));
    });
    if (node.getAttribute('data-tt-hero-value') !== value) {
      node.replaceChildren.apply(node, pieces);
      node.setAttribute('data-tt-hero-value', value);
    }
  }

  function loadHomeHero() {
    editorialData('/api/hero/home').then(function (hero) {
      if (!hero || hero.defaulted) return;
      var ja = isJa();
      setEditorialText(document.querySelector('#hero-paragraph h1'), (ja && hero.eyebrowJa) || hero.eyebrow);
      setEditorialText(document.getElementById('hero-text-left'), (ja && hero.titleJa) || hero.title, true);
      setEditorialText(document.getElementById('hero-text-right'), (ja && hero.titleHighlightJa) || hero.titleHighlight, true);
      var subtitle = document.getElementById('tt-hero-subtitle');
      var value = (ja && hero.subtitleJa) || hero.subtitle;
      if (subtitle && value) {
        setEditorialText(subtitle, value);
        subtitle.style.removeProperty('display');
      }
      var video = document.querySelector('.tt-hero-bg-video');
      if (!video || video.dataset.ttCmsMediaChecked) return;
      video.dataset.ttCmsMediaChecked = '1';
      function approvedMedia(raw) {
        if (!raw) return null;
        try {
          var uri = new URL(raw, location.href);
          return uri.origin === location.origin ? uri : null;
        } catch (_) { return null; }
      }
      var poster = approvedMedia(hero.backgroundImage);
      if (poster) {
        var image = new Image();
        image.onload = function () { if (video.poster !== poster.href) video.poster = poster.href; };
        image.src = poster.href;
      }
      var source = approvedMedia(hero.backgroundVideo === 'new.mov' ? 'new.mp4' : hero.backgroundVideo);
      if (source && source.href !== video.src) {
        fetch(source.href, { method: 'HEAD', signal: AbortSignal.timeout(4000) }).then(function (response) {
          if (response.ok && /^video\//.test(response.headers.get('Content-Type') || '') && source.href !== video.src) video.src = source.href;
        }).catch(function () {});
      }
    }).catch(function () {});
  }

  function loadEditorialNavigation() {
    editorialData('/api/navbar').then(function (items) {
      if (!Array.isArray(items)) return;
      items.forEach(function (item) {
        var slot = item.menuSlot;
        if (!/^(home|solutions|process|about|contact)$/.test(slot || '')) return;
        var mobileKey = 'nav.mobile' + slot[0].toUpperCase() + slot.slice(1);
        var key = 'nav.' + slot;
        var label = (isJa() && item.labelJa) || item.label;
        document.querySelectorAll('#tt-nav a[data-i18n], #tt-mobile-nav a[data-i18n], #tt-footer a[data-i18n], .tt-bottom-nav__label[data-i18n]').forEach(function (node) {
          var nodeKey = node.getAttribute('data-i18n');
          if (nodeKey !== key && nodeKey !== mobileKey) return;
          setEditorialText(node, label);
          if (item.url) {
            var anchor = node.closest('a');
            if (anchor) anchor.setAttribute('href', item.url);
          }
        });
      });
    }).catch(function () {});
  }

  /* ─── 10. PAGE DISPATCHER ─────────────────────────────────── */
  function loadPageContent() {
    /* Determine current page */
    var page = (
      document.documentElement.getAttribute('data-hero-page') ||
      document.documentElement.getAttribute('data-cms-page') ||
      window.location.pathname.split('/').pop().replace('.html', '') ||
      'home'
    ).toLowerCase();
    if (page === 'index' || page === '') page = 'home';

    console.info('[CMS] Public page slug:', page);

    /* ── Always run ── */
    loadSettings();
    loadGlobalStats();
    loadNavbar();

    /* ── Page-specific ── */
    switch (page) {
      case 'home':
        loadHomeHero();
        loadServicesHome();
        loadTechnologies();
        loadTestimonials();
        loadFaq('home');
        break;
      case 'services':
        loadServicesPage();
        loadFaq('services');
        break;
      case 'process':
        loadProcessSteps();
        loadFaq('process');
        break;
      case 'about':
        loadTeam();
        break;
      case 'contact':
        loadContactBudgetRangesFromApi();
        break;
      case 'projects':
        /* Project cards + filters: projects-content.js hydrates from /api/projects */
        break;
    }

    /* Showcase exists only on index.html — load regardless of page slug if DOM is present */
    if (document.querySelector('#tt-showcase #tw-slides-wrap')) {
      loadHomeSuccessStories();
    } else if (page === 'home') {
      console.warn('[CMS] Page slug is home but #tt-showcase #tw-slides-wrap was not found.');
    }
  }

  /* ─── Boot: wait for DOMContentLoaded so deferred Bricks/SG combined JS runs first ─── */
  if (document.readyState === 'complete') {
    setTimeout(loadPageContent, 0);
  } else {
    document.addEventListener('DOMContentLoaded', loadPageContent);
  }

  /* ─── Re-sync CMS sections on live language switch (no reload) ─── */
  document.addEventListener('tt:langchange', function () {
    if (window.__ttBudgetRows) {
      renderContactBudgetOptions(window.__ttBudgetRows);
    }
    if (document.querySelector('#tt-showcase #tw-slides-wrap')) {
      loadHomeSuccessStories();
    }
    if (document.querySelector('.ab-founders-grid')) {
      loadTeam();
    }
    var page = (document.documentElement.getAttribute('data-hero-page') || '').toLowerCase();
    if (window.TT_SHELL) loadEditorialNavigation();
    if (page === 'home') {
      loadHomeHero();
      loadServicesHome();
      loadTestimonials();
      loadFaq('home');
    } else if (page === 'process') {
      loadProcessSteps();
      loadFaq('process');
    }
  });

  /* ─── Refresh open tabs on return without polling ─── */
  var __ttLastVisibilityRefresh = Date.now();
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState !== 'visible') return;
    if (Date.now() - __ttLastVisibilityRefresh < 30000) return;
    __ttLastVisibilityRefresh = Date.now();
    loadPageContent();
  });

  /* ─── Public API ────────────────────────────────────────────── */
  window.CMS = {
    CMS_DEBUG:        CMS_DEBUG,
    reload:           loadPageContent,
    loadSettings:     loadSettings,
    loadStats:        loadGlobalStats,
    loadNavbar:       loadNavbar,
    loadTeam:         loadTeam,
    loadTestimonials: loadTestimonials,
    loadProcessSteps: loadProcessSteps,
    loadFaq:          loadFaq,
    loadServicesHome: loadServicesHome,
    loadServicesPage: loadServicesPage,
    loadTechnologies: loadTechnologies,
    loadHomeSuccessStories: loadHomeSuccessStories,
    initShowcaseSlider: function () { window.__ttInitShowcaseSlider && window.__ttInitShowcaseSlider(); },
    repatchHomeAboutStats: function () {
      if (window.__ttLastStatsByKey && window.__ttLastStats) {
        scheduleHomeAboutStatsRepatch(window.__ttLastStatsByKey, window.__ttLastStats);
      }
    },
  };

}());
