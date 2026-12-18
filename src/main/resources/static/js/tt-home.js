// Keep the original desktop reveal and scroll pin without the legacy CMS runtime.
(function () {
  'use strict';
  var hero = document.getElementById('hero-container');
  if (!hero) return;
  var video = hero.querySelector('.tt-hero-bg-video');
  var reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function syncPlayback() {
    if (!video) return;
    if (reduced.matches || document.hidden) video.pause();
    else video.play().catch(function () { /* Native poster remains visible. */ });
  }
  syncPlayback();
  document.addEventListener('visibilitychange', syncPlayback);
  reduced.addEventListener('change', syncPlayback);
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  var media = gsap.matchMedia();
  media.add('(min-width: 901px) and (prefers-reduced-motion: no-preference)', function () {
    var about = document.getElementById('tt-about-section');
    hero.append(about);
    gsap.timeline({
      scrollTrigger: { scrub: 0.2, trigger: hero, start: 'top top', end: 'top -100%', pin: hero, pinSpacing: 'margin' }
    })
      .to('#left-text-container', { xPercent: -100, duration: 4 }, 0)
      .to('#right-text-container', { xPercent: 100, duration: 4 }, 0)
      .to('#hero-paragraph, #tt-home-hero-cta', { autoAlpha: 0, yPercent: 50, duration: 2 }, 0)
      .to('#brxe-213453', { opacity: 0, duration: 2 }, 1)
      .to(about, { opacity: 1, duration: 1.6 }, 2.4);
    gsap.utils.toArray('.e-why-card').forEach(function (card) {
      gsap.from(card, { autoAlpha: 0, xPercent: 15, duration: .5, clearProps: 'transform,opacity,visibility',
        scrollTrigger: { trigger: card, start: 'top bottom', once: true } });
    });
    // Reveal from the centre without splitting graphemes or replacing CMS text.
    gsap.fromTo('#hero-text-left', { clipPath: 'inset(0 0 0 100%)' },
      { clipPath: 'inset(0 0 0 0%)', duration: 1, clearProps: 'clipPath' });
    gsap.fromTo('#hero-text-right', { clipPath: 'inset(0 100% 0 0)' },
      { clipPath: 'inset(0 0% 0 0)', duration: 1, clearProps: 'clipPath' });
    return function () { hero.after(about); };
  });
  document.addEventListener('tt:langchange', function () { ScrollTrigger.refresh(); });
})();
