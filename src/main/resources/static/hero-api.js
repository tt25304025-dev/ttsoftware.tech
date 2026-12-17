/**
 * Loads hero copy and media from GET /api/hero/{page} (see data-hero-page on <html>).
 * On failure, static HTML in the page remains unchanged.
 */
(function () {
  'use strict';

  function esc(s) {
    if (s == null || s === '') return '';
    var d = document.createElement('div');
    d.textContent = String(s);
    return d.innerHTML;
  }

  function nl2br(s) {
    return esc(s).replace(/\r\n/g, '\n').replace(/\n/g, '<br>');
  }

  function normalizeUrl(u) {
    if (!u || !String(u).trim()) return '';
    var t = String(u).trim();
    if (/^https?:\/\//i.test(t) || t.startsWith('#') || t.startsWith('//')) return t;
    return t;
  }

  var DEFAULT_HOME_HERO_VIDEO = 'new.mov';

  function prefersReducedMotion() {
    try {
      return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) {
      return false;
    }
  }

  function clearVideoSources(video) {
    video.removeAttribute('src');
    while (video.firstChild) {
      video.removeChild(video.firstChild);
    }
  }

  function playbackUrlFor(url) {
    // Prefer the lossless faststart MP4 twin of the original new.mov for web playback.
    if (/^new\.mov$/i.test(String(url).trim()) || /\/new\.mov$/i.test(String(url).trim())) {
      return String(url).replace(/new\.mov$/i, 'new.mp4');
    }
    if (/\.mov$/i.test(url)) {
      return url.replace(/\.mov$/i, '.mp4');
    }
    return url;
  }

  function applyVideo(wrap, video, url) {
    if (!wrap || !video || !url) return;
    // Preserve the CMS/logical asset name for admin compatibility.
    wrap.setAttribute('data-background-video-url', url);
    try {
      video.muted = true;
      video.defaultMuted = true;
      video.setAttribute('muted', '');
      video.setAttribute('playsinline', '');
      video.setAttribute('webkit-playsinline', '');
      video.setAttribute('autoplay', '');
      video.loop = true;
      video.playsInline = true;
      video.removeAttribute('controls');
      if (!video.getAttribute('poster')) {
        video.setAttribute('poster', 'new-hero-poster.jpg');
      }
      if (prefersReducedMotion()) {
        try { video.pause(); } catch (e1) {}
        video.removeAttribute('autoplay');
        video.setAttribute('data-tt-reduced-motion', '1');
        clearVideoSources(video);
        return;
      }
      var playUrl = playbackUrlFor(url);
      var currentAttr = video.getAttribute('src') || '';
      if (currentAttr !== playUrl) {
        clearVideoSources(video);
        video.src = playUrl;
        video.load();
      }
      if (video.paused) {
        var p = video.play();
        if (p && typeof p.catch === 'function') {
          p.catch(function () {
            // Autoplay blocked — keep poster/background-image fallback visible.
          });
        }
      }
    } catch (e) {}
  }

  function resolveHomeVideoUrl(d) {
    var fromCms = d && d.backgroundVideo ? String(d.backgroundVideo).trim() : '';
    if (fromCms) return fromCms;
    var wrap = document.querySelector('#hero-container .bricks-background-video-wrapper');
    var fromDom = wrap ? String(wrap.getAttribute('data-background-video-url') || '').trim() : '';
    return fromDom || DEFAULT_HOME_HERO_VIDEO;
  }

  function isJaLang() {
    if (window.TT_I18N && typeof window.TT_I18N.getLang === 'function') {
      return window.TT_I18N.getLang() === 'ja';
    }
    if (document.documentElement.lang === 'ja' || document.documentElement.getAttribute('data-lang') === 'ja') {
      return true;
    }
    try {
      return localStorage.getItem('tt-lang') === 'ja';
    } catch (e) {
      return false;
    }
  }

  function setHeroText(el, val, useBreaks) {
    if (!el || !val) return;
    el.setAttribute('data-tt-editorial', '');
    if (useBreaks) el.innerHTML = nl2br(val);
    else el.textContent = val;
  }

  function pick(ja, jaVal, enVal) {
    return (ja && jaVal && String(jaVal).trim()) ? String(jaVal) : (enVal ? String(enVal) : '');
  }

  function applyHome(d) {
    var ja = isJaLang();
    var h1 = document.querySelector('#hero-paragraph h1');
    setHeroText(h1, pick(ja, d.eyebrowJa, d.eyebrow), false);

    var left = document.getElementById('hero-text-left');
    var right = document.getElementById('hero-text-right');
    setHeroText(left, pick(ja, d.titleJa, d.title), true);
    setHeroText(right, pick(ja, d.titleHighlightJa, d.titleHighlight), true);

    var sub = document.getElementById('tt-hero-subtitle');
    if (sub) {
      var subVal = pick(ja, d.subtitleJa, d.subtitle).trim();
      if (subVal) {
        setHeroText(sub, subVal, false);
        sub.style.display = 'block';
      } else {
        sub.style.display = 'none';
      }
    }

    var wrap = document.querySelector('#hero-container .bricks-background-video-wrapper');
    var video = wrap ? wrap.querySelector('video') : null;
    if (wrap && video) {
      applyVideo(wrap, video, resolveHomeVideoUrl(d));
      wrap.style.display = '';
      video.style.opacity = '';
      if (d.backgroundImage && String(d.backgroundImage).trim()) {
        wrap.style.backgroundImage = 'url("' + String(d.backgroundImage).trim().replace(/"/g, '\\"') + '")';
        wrap.style.backgroundSize = 'cover';
        wrap.style.backgroundPosition = 'center';
      } else {
        wrap.style.backgroundImage = 'url("new-hero-poster.jpg")';
        wrap.style.backgroundSize = 'cover';
        wrap.style.backgroundPosition = window.innerWidth <= 900 ? '89% 14%' : 'center center';
      }
    }

    var ctaHost = document.getElementById('tt-home-hero-cta');
    if (ctaHost) {
      var has =
        (d.ctaPrimaryText && d.ctaPrimaryUrl) || (d.ctaSecondaryText && d.ctaSecondaryUrl);
      if (has) {
        var html = '';
        if (d.ctaPrimaryText && d.ctaPrimaryUrl) {
          html +=
            '<a class="brxe-button bricks-button bricks-background-primary" href="' +
            esc(normalizeUrl(d.ctaPrimaryUrl)) +
            '">' +
            esc(d.ctaPrimaryText) +
            '<i class="ion-ios-arrow-round-forward"></i></a>';
        }
        if (d.ctaSecondaryText && d.ctaSecondaryUrl) {
          html +=
            '<a class="brxe-button bricks-button" style="margin-left:1rem;border:1px solid rgba(255,255,255,.35)" href="' +
            esc(normalizeUrl(d.ctaSecondaryUrl)) +
            '">' +
            esc(d.ctaSecondaryText) +
            '</a>';
        }
        ctaHost.innerHTML = html;
        ctaHost.style.display = html ? 'flex' : 'none';
      } else {
        ctaHost.innerHTML = '';
        ctaHost.style.display = 'none';
      }
    }
  }

  function setAnchorLabelKeepSvg(a, text) {
    if (!a || text == null || text === '') return;
    var s = String(text).trim();
    if (!s) return;
    var found = false;
    for (var i = 0; i < a.childNodes.length; i++) {
      if (a.childNodes[i].nodeType === 3) {
        a.childNodes[i].textContent = s + ' ';
        found = true;
        break;
      }
    }
    if (!found) {
      a.insertBefore(document.createTextNode(s + ' '), a.firstChild);
    }
  }

  function applyServices(d) {
    var ja = isJaLang();
    var eyebrow = document.querySelector('.sv-hero .tt-hero-eyebrow');
    var title = document.querySelector('.sv-hero .sv-hero-title');
    var sub = document.querySelector('.sv-hero .sv-hero-sub');
    var a1 = document.querySelector('.sv-hero-actions .tt-btn--primary');
    var a2 = document.querySelector('.sv-hero-actions .tt-btn--outline');
    var bgImg = document.querySelector('.sv-hero-bg img');

    setHeroText(eyebrow, pick(ja, d.eyebrowJa, d.eyebrow), false);
    var svT = pick(ja, d.titleJa, d.title);
    var svH = pick(ja, d.titleHighlightJa, d.titleHighlight);
    if (title && (svT || svH)) {
      title.setAttribute('data-tt-editorial', '');
      title.innerHTML = nl2br(svT) + '<span class="tt-grad">' + nl2br(svH) + '</span>';
    }
    setHeroText(sub, pick(ja, d.subtitleJa, d.subtitle), false);
    if (!ja) {
      if (a1 && d.ctaPrimaryText) setAnchorLabelKeepSvg(a1, d.ctaPrimaryText);
      if (a2 && d.ctaSecondaryText) setAnchorLabelKeepSvg(a2, d.ctaSecondaryText.replace(/\s*→\s*$/, ''));
    }
    if (a1 && d.ctaPrimaryUrl) a1.setAttribute('href', normalizeUrl(d.ctaPrimaryUrl));
    if (a2 && d.ctaSecondaryUrl) a2.setAttribute('href', normalizeUrl(d.ctaSecondaryUrl));
    if (bgImg && d.backgroundImage && String(d.backgroundImage).trim()) {
      bgImg.setAttribute('src', String(d.backgroundImage).trim());
    }
  }

  function applyAbout(d) {
    var ja = isJaLang();
    var eyebrow = document.querySelector('.ab-hero-eyebrow');
    var title = document.querySelector('.ab-hero-title');
    var sub = document.querySelector('.ab-hero-sub');
    var a1 = document.querySelector('.ab-hero-actions .tt-btn--primary');
    var a2 = document.querySelector('.ab-hero-actions .tt-btn--outline');
    var bg = document.querySelector('.ab-hero-bg');

    setHeroText(eyebrow, pick(ja, d.eyebrowJa, d.eyebrow), false);
    var abT = pick(ja, d.titleJa, d.title);
    var abH = pick(ja, d.titleHighlightJa, d.titleHighlight);
    if (title && (abT || abH)) {
      title.setAttribute('data-tt-editorial', '');
      title.innerHTML = nl2br(abT) + '<br><span class="tt-grad">' + nl2br(abH) + '</span>';
    }
    setHeroText(sub, pick(ja, d.subtitleJa, d.subtitle), false);
    if (!ja) {
      if (a1 && d.ctaPrimaryText) setAnchorLabelKeepSvg(a1, d.ctaPrimaryText);
      if (a2 && d.ctaSecondaryText) setAnchorLabelKeepSvg(a2, d.ctaSecondaryText);
    }
    if (a1 && d.ctaPrimaryUrl) a1.setAttribute('href', normalizeUrl(d.ctaPrimaryUrl));
    if (a2 && d.ctaSecondaryUrl) a2.setAttribute('href', normalizeUrl(d.ctaSecondaryUrl));
    if (bg && d.backgroundImage && String(d.backgroundImage).trim()) {
      bg.style.backgroundImage =
        'url("' + String(d.backgroundImage).trim().replace(/"/g, '\\"') + '")';
      bg.style.backgroundSize = 'cover';
      bg.style.backgroundPosition = 'center';
    }
  }

  function applyContact(d) {
    var ja = isJaLang();
    var eyebrow = document.querySelector('.ct-hero-eyebrow');
    var title = document.querySelector('.ct-hero-title');
    var sub = document.querySelector('.ct-hero-sub');
    var row = document.getElementById('ct-hero-cta-row');
    var bg = document.querySelector('.ct-hero-bg');

    setHeroText(eyebrow, pick(ja, d.eyebrowJa, d.eyebrow), false);
    var ctT = pick(ja, d.titleJa, d.title);
    var ctH = pick(ja, d.titleHighlightJa, d.titleHighlight);
    if (title && (ctT || ctH)) {
      title.setAttribute('data-tt-editorial', '');
      title.innerHTML = nl2br(ctT) + '<span class="tt-grad">' + nl2br(ctH) + '</span>';
    }
    setHeroText(sub, pick(ja, d.subtitleJa, d.subtitle), false);
    if (bg && d.backgroundImage && String(d.backgroundImage).trim()) {
      bg.style.backgroundImage =
        'url("' + String(d.backgroundImage).trim().replace(/"/g, '\\"') + '")';
      bg.style.backgroundSize = 'cover';
      bg.style.backgroundPosition = 'center';
    }
    if (row) {
      var has =
        (d.ctaPrimaryText && d.ctaPrimaryUrl) || (d.ctaSecondaryText && d.ctaSecondaryUrl);
      if (has) {
        var h = '';
        if (d.ctaPrimaryText && d.ctaPrimaryUrl) {
          h +=
            '<a href="' +
            esc(normalizeUrl(d.ctaPrimaryUrl)) +
            '" class="tt-btn tt-btn--primary">' +
            esc(d.ctaPrimaryText) +
            '</a>';
        }
        if (d.ctaSecondaryText && d.ctaSecondaryUrl) {
          h +=
            '<a href="' +
            esc(normalizeUrl(d.ctaSecondaryUrl)) +
            '" class="tt-btn tt-btn--outline">' +
            esc(d.ctaSecondaryText) +
            '</a>';
        }
        row.innerHTML = h;
        row.style.display = 'flex';
      } else {
        row.innerHTML = '';
        row.style.display = 'none';
      }
    }
  }

  function run() {
    var page = document.documentElement.getAttribute('data-hero-page');
    if (!page) return;

    fetch('/api/hero/' + encodeURIComponent(page) + '?t=' + Date.now(), {
      credentials: 'same-origin',
      cache: 'no-store'
    })
      .then(function (r) {
        if (!r.ok) throw new Error('bad status');
        return r.json();
      })
      .then(function (d) {
        if (!d || d.defaulted) return;
        window.__ttLastHeroData = d;
        if (page === 'home') applyHome(d);
        else if (page === 'services') applyServices(d);
        else if (page === 'about') applyAbout(d);
        else if (page === 'contact') applyContact(d);
      })
      .catch(function () {});
  }

  document.addEventListener('tt:langchange', function () {
    var page = document.documentElement.getAttribute('data-hero-page');
    var d = window.__ttLastHeroData;
    if (!page || !d || d.defaulted) return;
    if (page === 'home') applyHome(d);
    else if (page === 'services') applyServices(d);
    else if (page === 'about') applyAbout(d);
    else if (page === 'contact') applyContact(d);
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
})();
