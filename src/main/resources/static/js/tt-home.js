// Keep the original desktop reveal and scroll pin without the legacy CMS runtime.
(function () {
  'use strict';
  var hero = document.getElementById('hero-container');
  if (!hero) return;
  var video = hero.querySelector('.tt-hero-bg-video');
  var reduced = matchMedia('(prefers-reduced-motion: reduce)');
  var heroVisible = true;
  function syncPlayback() {
    if (!video) return;
    if (reduced.matches || document.hidden || !heroVisible) video.pause();
    else video.play().catch(function () { /* Native poster remains visible. */ });
  }
  syncPlayback();
  if ('IntersectionObserver' in window && video) {
    new IntersectionObserver(function (entries) {
      heroVisible = entries.some(function (entry) { return entry.isIntersecting; });
      syncPlayback();
    }, { threshold: 0.05 }).observe(hero);
  }
  document.addEventListener('visibilitychange', syncPlayback);
  reduced.addEventListener('change', syncPlayback);
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  var media = gsap.matchMedia();
  media.add('(min-width: 901px) and (prefers-reduced-motion: no-preference)', function () {
    // 1. Initial-load cinematic door-opening reveal (non-blocking, with safety fallback)
    var doorsWrap = hero.querySelector('.tt-desk-hero-doors');
    if (!doorsWrap) {
      doorsWrap = document.createElement('div');
      doorsWrap.className = 'tt-desk-hero-doors';
      doorsWrap.setAttribute('aria-hidden', 'true');
      doorsWrap.innerHTML = '<div class="tt-desk-door tt-desk-door--left"></div><div class="tt-desk-door tt-desk-door--right"></div><div class="tt-desk-door-seam"></div>';
      hero.insertBefore(doorsWrap, hero.firstChild);
    }
    var leftDoor = doorsWrap.querySelector('.tt-desk-door--left');
    var rightDoor = doorsWrap.querySelector('.tt-desk-door--right');
    var doorSeam = doorsWrap.querySelector('.tt-desk-door-seam');
    var introTl = gsap.timeline({ defaults: { overwrite: 'auto' } });
    introTl
      .to(doorSeam, { scaleY: 1, opacity: 1, duration: 0.28, ease: 'power2.out' }, 0)
      .to(doorSeam, { opacity: 0, duration: 0.25 }, 0.32)
      .to(leftDoor, { xPercent: -102, duration: 0.95, ease: 'power3.inOut' }, 0.18)
      .to(rightDoor, { xPercent: 102, duration: 0.95, ease: 'power3.inOut' }, 0.18)
      .fromTo('#hero-text-left', { clipPath: 'inset(0 0 0 100%)' },
        { clipPath: 'inset(0 0 0 0%)', duration: 0.95, ease: 'power2.out', clearProps: 'clipPath' }, 0.35)
      .fromTo('#hero-text-right', { clipPath: 'inset(0 100% 0 0)' },
        { clipPath: 'inset(0 0% 0 0)', duration: 0.95, ease: 'power2.out', clearProps: 'clipPath' }, 0.35)
      .set(doorsWrap, { display: 'none' });

    // 2. Scroll-driven door parting revealing "Japanese Precision. Sri Lankan Creativity."
    var about = document.getElementById('tt-about-section');
    hero.append(about);
    gsap.timeline({
      scrollTrigger: {
        scrub: 0.2,
        trigger: hero,
        start: 'top top',
        end: 'top -100%',
        pin: hero,
        pinSpacing: 'margin',
        onUpdate: function (self) {
          if (about && self.progress > 0.35) about.classList.add('is-in-view');
        }
      }
    })
      .to('#left-text-container', { xPercent: -100, duration: 4 }, 0)
      .to('#right-text-container', { xPercent: 100, duration: 4 }, 0)
      .to('#hero-paragraph, #tt-home-hero-cta', { autoAlpha: 0, yPercent: 50, duration: 2 }, 0)
      .to('#brxe-213453', { opacity: 0, duration: 2 }, 1)
      .to(about, { opacity: 1, duration: 1.6 }, 2.4);
    gsap.utils.toArray('.e-why-card').forEach(function (card) {
      gsap.from(card, { autoAlpha: 0, xPercent: 15, duration: .5, immediateRender: false, clearProps: 'transform,opacity,visibility',
        scrollTrigger: { trigger: card, start: 'top 92%', once: true } });
    });
    return function () {
      if (doorsWrap && doorsWrap.parentNode) doorsWrap.remove();
      hero.after(about);
    };
  });
  document.addEventListener('tt:langchange', function () { ScrollTrigger.refresh(); });
})();
