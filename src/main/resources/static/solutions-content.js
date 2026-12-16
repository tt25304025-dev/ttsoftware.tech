(function () {
  'use strict';

  var INTERNAL_TITLES = ['tron ai', 'never lost japan', 'sakura todo'];
  var arrow =
    '<svg viewBox="0 0 24 24" fill="none"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>';

  function t(key, fallback) {
    if (window.TT_I18N && window.TT_I18N.t) {
      var v = window.TT_I18N.t(key);
      if (v && v !== key) return v;
    }
    return fallback || key;
  }

  function normalizeTitle(s) {
    return (s || '').trim().toLowerCase();
  }

  function isInternalProject(project) {
    return INTERNAL_TITLES.indexOf(normalizeTitle(project.title)) !== -1;
  }

  /* ── Section tabs + history ── */
  function initTabs() {
    var tabs = document.querySelectorAll('.sol-tab');
    var panels = {
      services: document.getElementById('sol-panel-services'),
      work: document.getElementById('sol-panel-work')
    };
    if (!tabs.length || !panels.services || !panels.work) return;

    function panelForHash(hash) {
      var h = (hash || '').replace('#', '').toLowerCase();
      return h === 'work' ? 'work' : 'services';
    }

    function activate(name, push) {
      tabs.forEach(function (tab) {
        var on = tab.getAttribute('data-panel') === name;
        tab.setAttribute('aria-selected', on ? 'true' : 'false');
        tab.tabIndex = on ? 0 : -1;
      });
      panels.services.hidden = name !== 'services';
      panels.work.hidden = name !== 'work';
      if (push) {
        var target = name === 'work' ? '#work' : '#services';
        if (window.location.hash !== target) {
          history.pushState({ solTab: name }, '', target);
        }
      }
    }

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        activate(tab.getAttribute('data-panel'), true);
      });
      tab.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activate(tab.getAttribute('data-panel'), true);
        }
      });
    });

    window.addEventListener('popstate', function () {
      activate(panelForHash(window.location.hash), false);
    });

    activate(panelForHash(window.location.hash), false);
  }

  /* ── Customer problem selector ── */
  var PROBLEM_MAP = {
    website: ['website', 'custom'],
    ecommerce: ['ecommerce'],
    sales: ['sales'],
    custom: ['custom'],
    mobile: ['mobile'],
    automation: ['automation'],
    marketing: ['marketing'],
    maintenance: ['maintenance'],
    all: []
  };

  function initProblemSelector() {
    var buttons = document.querySelectorAll('.sol-problem-btn');
    var cards = document.querySelectorAll('.sol-svc-card[data-problems]');
    if (!buttons.length) return;

    function applyFilter(key) {
      buttons.forEach(function (btn) {
        btn.classList.toggle('is-active', btn.getAttribute('data-problem') === key);
      });
      var filterKey = key === 'notsure' ? 'all' : key;
      var tags = PROBLEM_MAP[filterKey] || [];
      var highlight = filterKey && filterKey !== 'all';
      cards.forEach(function (card) {
        var cardTags = (card.getAttribute('data-problems') || '').split(/\s+/);
        var match =
          !highlight ||
          key === 'notsure' ||
          tags.some(function (tag) {
            return cardTags.indexOf(tag) !== -1;
          });
        card.classList.toggle('is-dimmed', highlight && !match);
        card.classList.toggle('is-highlight', highlight && match);
      });
    }

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyFilter(btn.getAttribute('data-problem'));
      });
    });
    applyFilter('all');
  }

  function escHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderWorkCard(p, type) {
    var img = p.imageUrl
      ? '<img src="' + escHtml(p.imageUrl) + '" alt="" loading="lazy">'
      : '<span>' + escHtml(t('solutions.work.noImage', 'Visual coming when available')) + '</span>';
    var imgClass = p.imageUrl ? '' : ' sol-work-img--placeholder';
    var live = p.isLive || p.live
      ? '<span class="sol-work-live">' + escHtml(t('solutions.work.live', 'Live')) + '</span>'
      : '';
    var typeBadge =
      '<span class="sol-work-badge">' +
      escHtml(
        type === 'internal'
          ? t('solutions.work.typeInternal', 'Internal product')
          : t('solutions.work.typeClient', 'Client project')
      ) +
      '</span>';
    var cat = p.category
      ? '<span class="sol-work-tag">' + escHtml(p.category) + '</span>'
      : '';
    var link = p.liveUrl || p.url;
    var linkHtml = link
      ? '<a class="sol-work-link" href="' +
        escHtml(link) +
        '" target="_blank" rel="noopener noreferrer">' +
        escHtml(t('solutions.work.visit', 'Visit site')) +
        ' ' +
        arrow +
        '</a>'
      : '';
    return (
      '<article class="sol-work-card tt-reveal">' +
      '<div class="sol-work-img' +
      imgClass +
      '">' +
      img +
      '</div>' +
      '<div class="sol-work-body">' +
      '<div class="sol-work-meta">' +
      typeBadge +
      cat +
      live +
      '</div>' +
      '<h4>' +
      escHtml(p.title) +
      '</h4>' +
      '<p>' +
      escHtml(p.description || '') +
      '</p>' +
      linkHtml +
      '</div></article>'
    );
  }

  function mergeProjects(apiList) {
    var byTitle = {};
    apiList.forEach(function (p) {
      byTitle[normalizeTitle(p.title)] = p;
    });
    var staticInternal = [
      {
        title: 'TRON AI',
        description: 'Internal AI assistant experiments and tooling (in development).',
        category: 'AI Solutions',
        internal: true
      },
      {
        title: 'Never Lost Japan',
        description: 'Internal travel-navigation concept focused on Japan visitors.',
        category: 'Mobile Application Development',
        internal: true
      },
      {
        title: 'Sakura Todo',
        description: 'Internal productivity app concept with a Japan-inspired design language.',
        category: 'Web Application Development',
        internal: true
      }
    ];
    staticInternal.forEach(function (p) {
      var key = normalizeTitle(p.title);
      if (!byTitle[key]) {
        apiList.push(p);
        byTitle[key] = p;
      }
    });
    return apiList;
  }

  function hydrateWork() {
    var clientGrid = document.getElementById('sol-work-client');
    var internalGrid = document.getElementById('sol-work-internal');
    if (!clientGrid || !internalGrid) return;

    fetch('/api/projects')
      .then(function (r) {
        return r.ok ? r.json() : [];
      })
      .catch(function () {
        return [];
      })
      .then(function (data) {
        if (!Array.isArray(data)) data = [];
        if (data.length) {
          clientGrid.innerHTML = '';
          internalGrid.innerHTML = '';
        }
        mergeProjects(data).forEach(function (p) {
          var type = p.internal || isInternalProject(p) ? 'internal' : 'client';
          var html = renderWorkCard(p, type);
          if (type === 'internal') internalGrid.insertAdjacentHTML('beforeend', html);
          else clientGrid.insertAdjacentHTML('beforeend', html);
        });
        if (window.__ttRevealObs) {
          document.querySelectorAll('.sol-work-card.tt-reveal').forEach(function (el) {
            window.__ttRevealObs.observe(el);
          });
        }
      });
  }

  function hydrateServiceMeta() {
    fetch('/api/services')
      .then(function (r) {
        return r.ok ? r.json() : [];
      })
      .catch(function () {
        return [];
      })
      .then(function (list) {
        if (!Array.isArray(list) || !list.length) return;
        list.forEach(function (svc) {
          var slug = normalizeTitle(svc.title).replace(/[^a-z0-9]+/g, '-');
          var card = document.querySelector('.sol-svc-card[data-api-slug="' + slug + '"]');
        if (!card) {
          card = document.querySelector(
            '.sol-svc-card[data-api-title="' + normalizeTitle(svc.title) + '"]'
          );
        }
          if (!card) return;
          var desc = card.querySelector('.sol-svc-desc');
          if (svc.description && desc) desc.textContent = svc.description;
        });
      });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initTabs();
    initProblemSelector();
    hydrateWork();
    hydrateServiceMeta();
  });
})();