// Content is rendered in the Worker. Only interactive behaviour belongs here.
(function () {
  'use strict';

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
        var sp = document.createElement('button');
        sp.className = 'tw-dot' + (i === 0 ? ' tw-dot-active' : '');
        sp.setAttribute('data-idx', String(i));
        sp.setAttribute('aria-label', 'Project ' + (i + 1));
        dotsEl.appendChild(sp);
        dots.push(sp);
      }
    }

    var current = 0;
    Array.prototype.forEach.call(slides, function (s, idx) {
      s.inert = idx !== 0;
      if (idx === 0) s.classList.add('tw-slide-active');
      else s.classList.remove('tw-slide-active');
    });

    function goTo(idx) {
      if (TOTAL < 1) return;
      slides[current].inert = true;
      slides[current].classList.remove('tw-slide-active');
      if (dots.length) dots[current].classList.remove('tw-dot-active');
      current = (idx + TOTAL) % TOTAL;
      slides[current].inert = false;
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
    outer.addEventListener('focusin', function () { paused = true; });
    function startTimer() {
      if (TOTAL < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      clearInterval(window.__ttShowcaseTimer);
      window.__ttShowcaseTimer = setInterval(function () {
        if (!paused && !document.hidden && !outer.contains(document.activeElement)) goTo(current + 1);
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
      prev.disabled = TOTAL < 2;
    }
    if (next) {
      next.onclick = TOTAL >= 2 ? function () { goTo(current + 1); startTimer(); } : null;
      next.disabled = TOTAL < 2;
    }

    // Keyboard arrow support
    if (!outer.getAttribute('data-tt-keys-bound')) {
      outer.setAttribute('data-tt-keys-bound', '1');
      outer.addEventListener('keydown', function (e) {
        if (TOTAL < 2) return;
        if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(current - 1); startTimer(); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); goTo(current + 1); startTimer(); }
      });
      // Touch swipe support
      var touchX = 0;
      outer.addEventListener('touchstart', function (e) {
        if (e.touches && e.touches[0]) touchX = e.touches[0].clientX;
      }, { passive: true });
      outer.addEventListener('touchend', function (e) {
        if (TOTAL < 2 || !e.changedTouches || !e.changedTouches[0]) return;
        var dx = e.changedTouches[0].clientX - touchX;
        if (Math.abs(dx) > 48) {
          goTo(dx > 0 ? current - 1 : current + 1);
          startTimer();
        }
      }, { passive: true });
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

  function localize() {
    var lang = document.documentElement.lang === 'ja' ? 'ja' : 'en';
    document.querySelectorAll('[data-en][data-ja]').forEach(function (el) {
      var value = el.dataset[lang];
      if (el.textContent !== value) el.textContent = value;
    });
    var page = window.TT_PUBLIC;
    if (!page || !page.meta) return;
    var meta = page.meta[lang];
    document.title = meta.title;
    var url = page.base + (lang === 'ja' ? '?lang=ja' : '');
    document.querySelector('link[rel=canonical]').href = url;
    document.querySelectorAll('meta[name=description],meta[property="og:description"],meta[name="twitter:description"]').forEach(function (el) { el.content = meta.description; });
    document.querySelectorAll('meta[property="og:title"],meta[name="twitter:title"]').forEach(function (el) { el.content = meta.title; });
    document.querySelector('meta[property="og:url"]').content = url;
    document.querySelector('meta[property="og:locale"]').content = lang === 'ja' ? 'ja_JP' : 'en_GB';
    var schema = document.getElementById('tt-faq-jsonld');
    if (schema) {
      var faq = JSON.parse(schema.textContent);
      document.querySelectorAll('[data-tt-cms-faq] [data-faq-id]').forEach(function (item, i) {
        var pair = item.querySelectorAll('[data-en]');
        faq.mainEntity[i].name = pair[0].textContent;
        faq.mainEntity[i].acceptedAnswer.text = pair[1].textContent;
      });
      schema.textContent = JSON.stringify(faq);
    }
  }

  function initStatsEnhancement() {
    var STAT_ICONS = {
      completed_projects: 'checkmark-outline',
      internal_products: 'application',
      team_members: 'group',
      years_experience: 'calendar'
    };
    var isLocalHost = location.hostname === 'localhost' || location.hostname === '127.0.0.1' || location.hostname === '::1';
    var isPreviewYears = isLocalHost && new URLSearchParams(location.search).get('preview_years') === '1';
    var lang = document.documentElement.lang === 'ja' ? 'ja' : 'en';

    function makeIconSvg(symbol) {
      var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'tt-icon tt-icon--24');
      svg.setAttribute('viewBox', '0 0 32 32');
      svg.setAttribute('fill', 'currentColor');
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('focusable', 'false');
      var use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
      use.setAttribute('href', '/assets/icons/carbon/sprite.svg#carbon-' + symbol);
      svg.appendChild(use);
      return svg;
    }

    function enhanceContainer(container, isHome) {
      if (!container) return;
      if (isPreviewYears && !container.querySelector('[data-stat-key="years_experience"]') && !container.querySelector('[data-stat-preview="cf17b"]')) {
        var card = document.createElement('div');
        card.className = isHome ? 'brxe-block tt-stat-card' : 'ab-stat-card tt-reveal is-visible';
        card.setAttribute('data-stat-key', 'years_experience');
        card.setAttribute('data-stat-preview', 'cf17b');
        if (isHome) {
          card.innerHTML =
            '<div class="tt-stat-icon"></div>' +
            '<div class="brxe-counter">2+</div>' +
            '<p class="counter-primary" data-en="Years of Experience" data-ja="年の実務経験">' +
            (lang === 'ja' ? '年の実務経験' : 'Years of Experience') + '</p>';
        } else {
          card.innerHTML =
            '<div class="ab-stat-icon"></div>' +
            '<span class="ab-stat-num">2+</span>' +
            '<span class="ab-stat-label" data-en="Years of Experience" data-ja="年の実務経験">' +
            (lang === 'ja' ? '年の実務経験' : 'Years of Experience') + '</span>';
        }
        container.appendChild(card);
      }

      var cards = container.children;
      container.setAttribute('data-stat-count', String(cards.length));
      Array.prototype.forEach.call(cards, function (card, idx) {
        var key = card.getAttribute('data-stat-key') || Object.keys(STAT_ICONS)[idx] || 'analytics';
        var symbol = STAT_ICONS[key] || 'analytics';
        if (isHome) {
          card.classList.add('tt-stat-card');
          var iconBox = card.querySelector('.tt-stat-icon');
          if (!iconBox) {
            iconBox = document.createElement('div');
            iconBox.className = 'tt-stat-icon';
            card.insertBefore(iconBox, card.firstChild);
          }
          if (!iconBox.firstChild) iconBox.appendChild(makeIconSvg(symbol));
        } else {
          var abIcon = card.querySelector('.ab-stat-icon');
          if (abIcon && !abIcon.firstChild) abIcon.appendChild(makeIconSvg(symbol));
        }
      });
    }

    enhanceContainer(document.getElementById('brxe-rkkamd'), true);
    enhanceContainer(document.querySelector('.ab-stats-grid'), false);
  }

  function boot() {
    initContactBudgetCustomToggle();
    initStatsEnhancement();
    var slides = document.querySelectorAll('#tw-slides-wrap .tw-showcase');
    if (slides.length) {
      setShowcaseSliderControlsVisible(slides.length > 1);
      window.__ttInitShowcaseSlider();
    }
    document.querySelectorAll('[data-tt-cms-faq]').forEach(function (list) {
      list.addEventListener('click', function (event) {
        var button = event.target.closest('.accordion-title-wrapper,.tt-faq-q');
        if (!button) return;
        var item = button.closest('[data-faq-id]');
        var open = item.classList.toggle(item.matches('.accordion-item') ? 'brx-open' : 'open');
        button.setAttribute('aria-expanded', String(open));
      });
      list.addEventListener('keydown', function (event) {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        var button = event.target.closest('.accordion-title-wrapper');
        if (button) { event.preventDefault(); button.click(); }
      });
    });
    document.addEventListener('tt:langchange', localize);
    if (window.TT_PUBLIC && document.documentElement.lang !== window.TT_PUBLIC.lang) localize();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once:true });
  else boot();
}());
