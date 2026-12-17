/* API data for the original Solutions renderer. Its templates interpolate escaped values. */
(function () {
  'use strict';

  function escape(value) {
    return typeof value === 'string' ? value.replace(/[&<>"']/g, function (char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
    }) : '';
  }

  function url(value) {
    if (typeof value !== 'string' || !value || value.indexOf('//') === 0 || /[\\\x00-\x20]/.test(value)) return '';
    try {
      return /^https?:$/.test(new URL(value, location.href).protocol) ? escape(value) : '';
    } catch (_) { return ''; }
  }

  function keys(values) {
    return Array.isArray(values) ? values.filter(function (value) {
      return typeof value === 'string' && /^[a-z0-9][a-z0-9-]{0,79}$/i.test(value);
    }) : [];
  }

  function copy(row, fields, lists) {
    var output = {};
    fields.forEach(function (field) { output[field] = escape(row && row[field]); });
    lists.forEach(function (field) {
      output[field] = row && Array.isArray(row[field]) ? row[field].map(escape) : [];
    });
    return output;
  }

  function rows(items, project) {
    return (Array.isArray(items) ? items : []).filter(function (row) {
      return row && keys([row.id]).length;
    }).map(project);
  }

  function normalize(data) {
    var serviceCopy = ['title', 'shortDescription', 'overview', 'imageAlt'];
    var serviceLists = ['needs', 'benefits', 'capabilities'];
    var projectCopy = ['name', 'badge', 'shortDescription', 'details', 'imageAlt'];
    return {
      services: rows(data.services, function (row) {
        return {
          id: row.id, image: url(row.image), relatedProjects: keys(row.relatedProjects),
          legacyCategories: keys(row.legacyCategories), icon: keys([row.icon])[0] || 'code',
          accent: keys([row.accent])[0] || 'cyan',
          en: copy(row.en, serviceCopy, serviceLists), ja: copy(row.ja || row.en, serviceCopy, serviceLists)
        };
      }),
      projects: rows(data.projects, function (row) {
        return {
          id: row.id, image: url(row.image), externalUrl: url(row.externalUrl),
          classification: row.classification === 'internal' ? 'internal' : 'client',
          isPreviewIllustration: row.isPreviewIllustration === true,
          en: copy(row.en, projectCopy, ['tags']), ja: copy(row.ja || row.en, projectCopy, ['tags'])
        };
      }),
      faqs: rows(data.faqs, function (row) {
        return { id: row.id, en: copy(row.en, ['question', 'answer'], []), ja: copy(row.ja || row.en, ['question', 'answer'], []) };
      })
    };
  }

  function loadCatalogue(bust) {
    var url = '/api/solutions-catalogue' + (bust ? ('?t=' + Date.now()) : '');
    return fetch(url, {
      credentials: 'same-origin', cache: 'no-store', signal: AbortSignal.timeout(5000)
    }).then(function (response) {
      if (!response.ok) throw new Error('Catalogue unavailable');
      return response.json();
    }).then(normalize);
  }

  window.ttReloadSolutionsData = function () { return loadCatalogue(true); };
  // Start once, before the existing controller initializes the card animations.
  window.ttSolutionsData = loadCatalogue(false).catch(function () {
    return { services: [], projects: [], faqs: [] };
  });
})();
