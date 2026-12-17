/**
 * Tech Titans Software — Process Page Controller
 * Handles GSAP + ScrollTrigger timeline progress, active milestone illumination,
 * alternating card/media reveals, parallax, particles, and EN/JA visual frame captions.
 */
(function () {
  'use strict';

  var STAGE_MEDIA_COPY = {
    en: [
      { pill: 'Stage 01 · Discovery', foot: 'Requirements · Stakeholder Alignment' },
      { pill: 'Stage 02 · Planning', foot: 'Architecture · Milestones · Scope' },
      { pill: 'Stage 03 · UI/UX Design', foot: 'Wireframes · Prototypes · Design System' },
      { pill: 'Stage 04 · Engineering', foot: 'Frontend · Backend · Integrations' },
      { pill: 'Stage 05 · Quality Assurance', foot: 'Compatibility · Performance · Security' },
      { pill: 'Stage 06 · Production Launch', foot: 'Deployment · Monitoring · Handover' },
      { pill: 'Stage 07 · Support & Growth', foot: 'Maintenance · Updates · Optimization' }
    ],
    ja: [
      { pill: 'Step 01 · ヒアリング・課題の把握', foot: '課題整理 · 要件ヒアリング · 目標共有' },
      { pill: 'Step 02 · 要件定義・開発計画', foot: '構成設計 · マイルストーン · 仕様策定' },
      { pill: 'Step 03 · UI/UX・システム設計', foot: 'ワイヤーフレーム · プロトタイプ · 技術設計' },
      { pill: 'Step 04 · システム開発', foot: 'フロントエンド · バックエンド · API連携' },
      { pill: 'Step 05 · テスト・品質確認', foot: '動作確認 · 性能検証 · セキュリティ確認' },
      { pill: 'Step 06 · リリース・導入', foot: '本番デプロイ · 初期監視 · 導入支援' },
      { pill: 'Step 07 · 運用保守・継続改善', foot: '安定運用 · 機能改善 · 継続サポート' }
    ]
  };

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function getLang() {
    if (window.TT_I18N && typeof window.TT_I18N.getLang === 'function') {
      return window.TT_I18N.getLang() === 'ja' ? 'ja' : 'en';
    }
    return document.documentElement.lang === 'ja' ? 'ja' : 'en';
  }

  function syncMediaLabels() {
    var lang = getLang();
    var copyList = STAGE_MEDIA_COPY[lang] || STAGE_MEDIA_COPY.en;
    document.querySelectorAll('.pr-tl-step').forEach(function (step, idx) {
      var item = copyList[idx];
      if (!item) return;
      var pill = step.querySelector('.pr-tl-media-pill-text');
      var foot = step.querySelector('.pr-tl-media-foot-text');
      if (pill) pill.textContent = item.pill;
      if (foot) foot.textContent = item.foot;
    });
  }

  function spawnParticles(id, count) {
    if (prefersReducedMotion()) return;
    var c = document.getElementById(id);
    if (!c) return;
    var colors = ['#00e5ff', '#7b2fff', '#00b4ff', '#a855f7', '#fc5778', '#00e5c8'];
    for (var i = 0; i < count; i++) {
      var s = document.createElement('span');
      var sz = Math.random() * 2.8 + 1.4;
      s.style.cssText =
        'width:' + sz + 'px;height:' + sz + 'px;left:' + (Math.random() * 100) + '%;top:' + (55 + Math.random() * 40) +
        '%;background:' + colors[Math.floor(Math.random() * colors.length)] +
        ';animation-duration:' + (Math.random() * 16 + 10) + 's;animation-delay:' + (Math.random() * 6) + 's';
      c.appendChild(s);
    }
  }

  function spawnEnergyLines() {
    if (prefersReducedMotion()) return;
    var el = document.getElementById('pr-energy-lines');
    if (!el) return;
    for (var i = 0; i < 6; i++) {
      var ln = document.createElement('span');
      ln.style.cssText =
        'top:' + (12 + Math.random() * 76) + '%;left:-100%;width:' + (220 + Math.random() * 340) +
        'px;animation-duration:' + (16 + Math.random() * 20) + 's;animation-delay:' + (Math.random() * 12) + 's';
      el.appendChild(ln);
    }
  }

  function initHeroParallax() {
    if (prefersReducedMotion()) return;
    var sam = document.querySelector('.pr-hero-samurai img');
    var yak = document.querySelector('.pr-hero-yaka img');
    if (!sam || !yak) return;
    window.addEventListener('scroll', function () {
      var st = window.scrollY;
      if (st < window.innerHeight) {
        sam.style.transform = 'translateY(' + (st * 0.08) + 'px) scale(1.04)';
        yak.style.transform = 'translateY(' + (st * 0.05) + 'px) scale(1.04)';
      }
    }, { passive: true });
  }

  function initActiveStepFallback() {
    var steps = document.querySelectorAll('.pr-tl-step');
    if (!steps.length) return;
    function update() {
      var vh = window.innerHeight;
      var mid = vh * 0.48;
      steps.forEach(function (step) {
        var r = step.getBoundingClientRect();
        var active = r.top <= mid && r.bottom >= vh * 0.22;
        step.classList.toggle('is-active', active);
      });
    }
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  function initGsapAnimations() {
    var steps = document.querySelectorAll('.pr-tl-step');
    if (prefersReducedMotion() || !window.gsap || !window.ScrollTrigger) {
      initActiveStepFallback();
      return;
    }

    var gsap = window.gsap;
    var ScrollTrigger = window.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);

    // 1. Timeline progress beam
    var wrap = document.querySelector('.pr-timeline-wrap');
    var progress = document.querySelector('.pr-timeline-progress');
    if (wrap && progress) {
      gsap.fromTo(
        progress,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: wrap,
            start: 'top 65%',
            end: 'bottom 55%',
            scrub: 0.4
          }
        }
      );
    }

    // 2. Alternating step entrance + active milestone illumination + subtle media parallax
    steps.forEach(function (step, idx) {
      var isOdd = idx % 2 === 0; // 0-based: Step 1 (index 0) has card left, media right
      var card = step.querySelector('.pr-tl-card');
      var media = step.querySelector('.pr-tl-media');
      var photo = step.querySelector('.pr-tl-media-img');

      ScrollTrigger.create({
        trigger: step,
        start: 'top 62%',
        end: 'bottom 32%',
        onEnter: function () { step.classList.add('is-active'); },
        onEnterBack: function () { step.classList.add('is-active'); },
        onLeave: function () { step.classList.remove('is-active'); },
        onLeaveBack: function () { step.classList.remove('is-active'); }
      });

      var isMobile = window.innerWidth <= 900;
      if (card) {
        gsap.from(card, {
          x: isMobile ? 0 : (isOdd ? -26 : 26),
          y: 16,
          opacity: 0,
          duration: 0.55,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: step,
            start: 'top 95%',
            once: true
          }
        });
      }

      if (media) {
        gsap.from(media, {
          x: isMobile ? 0 : (isOdd ? 26 : -26),
          y: 16,
          opacity: 0,
          duration: 0.55,
          delay: 0.05,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: step,
            start: 'top 95%',
            once: true
          }
        });
      }

      if (photo) {
        gsap.fromTo(
          photo,
          { y: 10 },
          {
            y: -10,
            ease: 'none',
            scrollTrigger: {
              trigger: step,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true
            }
          }
        );
      }
    });

    // 3. Why cards staggered entrance
    var whyCards = document.querySelectorAll('.pr-why-card');
    if (whyCards.length) {
      gsap.from(whyCards, {
        y: 22,
        opacity: 0,
        duration: 0.55,
        stagger: 0.08,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.pr-why-grid',
          start: 'top 85%',
          once: true
        }
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    spawnParticles('pr-hero-particles', 24);
    spawnParticles('pr-vb1-particles', 8);
    spawnParticles('pr-vb2-particles', 8);
    spawnParticles('pr-cta-particles', 14);
    spawnEnergyLines();
    initHeroParallax();
    syncMediaLabels();
    initGsapAnimations();

    window.addEventListener('tt:langchange', syncMediaLabels);
    document.addEventListener('tt:langchange', syncMediaLabels);
    window.__ttRefreshProcessTimeline = function () {
      syncMediaLabels();
      if (!prefersReducedMotion() && window.ScrollTrigger) {
        window.ScrollTrigger.refresh();
      }
    };
    document.addEventListener('click', function (e) {
      if (e.target.closest('[data-lang-toggle], .tt-lang-btn, [data-set-lang]')) {
        setTimeout(syncMediaLabels, 30);
      }
    });
  });
})();
