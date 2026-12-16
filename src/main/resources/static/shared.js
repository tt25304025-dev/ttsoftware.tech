/* ═══════════════════════════════════════════════════
   TECH TITANS — Shared Page JavaScript
═══════════════════════════════════════════════════ */
(function(){
  'use strict';

  /* ── Mobile menu toggle ── */
  document.addEventListener('DOMContentLoaded',function(){
    var toggle=document.getElementById('tt-menu-toggle');
    var mobileNav=document.getElementById('tt-mobile-nav');
    if(toggle&&mobileNav){
      toggle.addEventListener('click',function(){
        mobileNav.classList.toggle('open');
        var isOpen=mobileNav.classList.contains('open');
        toggle.setAttribute('aria-expanded',isOpen?'true':'false');
        var icon=toggle.querySelector('span');
        if(icon) icon.innerHTML='<svg class="tt-icon tt-icon--20" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" focusable="false"><use href="/assets/icons/carbon/sprite.svg#carbon-'+(isOpen?'close':'menu')+'"></use></svg>';
      });
      // Close on link click
      mobileNav.querySelectorAll('a').forEach(function(a){
        a.addEventListener('click',function(){mobileNav.classList.remove('open')});
      });
    }
  });

  /* ── Scroll reveal ── */
  function initReveal(){
    var els=document.querySelectorAll('.tt-reveal');
    if(!els.length)return;
    var reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(reduced||!('IntersectionObserver' in window)){
      els.forEach(function(el){el.classList.add('is-visible')});return;
    }
    var obs=new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(e.isIntersecting){e.target.classList.add('is-visible');obs.unobserve(e.target)}
      });
    },{threshold:0.01,rootMargin:'80px 0px 80px 0px'});
    window.__ttRevealObs=obs;
    function revealInView(){
      var vh=window.innerHeight||800;
      els.forEach(function(el){
        if(el.classList.contains('is-visible'))return;
        var r=el.getBoundingClientRect();
        if(r.top<vh+120){el.classList.add('is-visible');obs.unobserve(el);}
      });
    }
    els.forEach(function(el){obs.observe(el)});
    revealInView();
    window.addEventListener('scroll',revealInView,{passive:true});
  }

  /* ── Spawn particles ── */
  function spawnParticles(){
    var containers=document.querySelectorAll('.tt-particles-bg');
    var colors=['#00e5ff','#7b2fff','#00b4ff','#a855f7','#00e5c8'];
    containers.forEach(function(c){
      for(var i=0;i<12;i++){
        var s=document.createElement('span');
        var size=Math.random()*3+2;
        s.style.cssText='width:'+size+'px;height:'+size+'px;left:'+Math.random()*100+'%;top:'+(60+Math.random()*35)+'%;background:'+colors[Math.floor(Math.random()*colors.length)]+';animation-duration:'+(Math.random()*12+8)+'s;animation-delay:'+(Math.random()*6)+'s';
        c.appendChild(s);
      }
    });
  }

  /* ── Back to top ── */
  function initBackToTop(){
    var btn=document.getElementById('tt-back-top');
    if(!btn)return;
    window.addEventListener('scroll',function(){
      btn.classList.toggle('visible',window.scrollY>400);
    });
    btn.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'})});
  }

  /* ── Active nav link ── */
  function setActiveNav(){
    var page=window.location.pathname.split('/').pop()||'index.html';
    document.querySelectorAll('.tt-nav a, .tt-mobile-nav a').forEach(function(a){
      var href=a.getAttribute('href');
      if(href===page||(page===''&&href==='index.html')){
        a.classList.add('active');
      }
    });
  }

  var FB_URL = 'https://www.facebook.com/people/Tech-Titans-Software-Solutions/61589328164055/';

  var SOCIAL_SVGS = {
    facebook: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48.01 2.96.02 4.44-.9-.24-1.88-.32-2.79-.15-1.09.21-2.09.97-2.55 1.98-.38.83-.46 1.77-.29 2.66.35 1.85 1.94 3.44 3.81 3.64 1.09.13 2.19-.03 3.18-.45z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2zm0 1.8A3.95 3.95 0 0 0 3.8 7.75v8.5a3.95 3.95 0 0 0 3.95 3.95h8.5a3.95 3.95 0 0 0 3.95-3.95v-8.5a3.95 3.95 0 0 0-3.95-3.95h-8.5zm8.95 1.35a1.15 1.15 0 1 1 0 2.3 1.15 1.15 0 0 1 0-2.3zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 1.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4z"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-.926 0-1.678-.746-1.678-1.666 0-.92.752-1.666 1.678-1.666.926 0 1.678.746 1.678 1.666 0 .92-.752 1.666-1.678 1.666zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.227-8.662L1.254 2.25H8.08l4.253 5.622L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77z"/></svg>'
  };

  function buildSocialNode(network, href, label) {
    var isLink = !!(href && String(href).trim());
    var el = document.createElement(isLink ? 'a' : 'span');
    el.className = 'tt-footer-social' + (network === 'tiktok' ? ' tt-social-tiktok' : '') + (isLink ? '' : ' tt-social-static');
    el.setAttribute('data-social', network);
    el.setAttribute('aria-label', label);
    if (isLink) {
      el.href = href.trim();
      el.target = '_blank';
      el.rel = 'noopener noreferrer';
    } else {
      el.setAttribute('role', 'img');
    }
    el.innerHTML = SOCIAL_SVGS[network] || '';
    return el;
  }

  /** Normalize footer social icons to consistent SVGs; only verified destinations are links. */
  function normalizeFooterSocials() {
    document.querySelectorAll('.tt-footer-socials, [data-tt-social-row]').forEach(function (row) {
      if (row.getAttribute('data-tt-socials-ready') === '1') return;
      row.setAttribute('data-tt-socials-ready', '1');
      row.classList.add('tt-footer-socials');
      row.innerHTML = '';
      row.appendChild(buildSocialNode('facebook', FB_URL, 'Tech Titans on Facebook'));
      row.appendChild(buildSocialNode('tiktok', '', 'TikTok (URL pending)'));
      row.appendChild(buildSocialNode('instagram', '', 'Instagram (URL pending)'));
      row.appendChild(buildSocialNode('linkedin', '', 'LinkedIn (URL pending)'));
      row.appendChild(buildSocialNode('x', '', 'X (URL pending)'));
    });
  }

  window.TT_SOCIAL = {
    facebookUrl: FB_URL,
    svgs: SOCIAL_SVGS,
    build: buildSocialNode,
    normalize: normalizeFooterSocials
  };

  function normalizeDecorativeIcons(){
    document.querySelectorAll('svg.tt-icon').forEach(function(svg){
      if(!svg.hasAttribute('aria-label')&&svg.getAttribute('role')!=='img'){
        if(!svg.hasAttribute('aria-hidden'))svg.setAttribute('aria-hidden','true');
        if(!svg.hasAttribute('focusable'))svg.setAttribute('focusable','false');
      }
    });
  }

  /* ── Init ── */
  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',function(){
      initReveal();spawnParticles();initBackToTop();setActiveNav();normalizeFooterSocials();normalizeDecorativeIcons();
    });
  }else{
    initReveal();spawnParticles();initBackToTop();setActiveNav();normalizeFooterSocials();normalizeDecorativeIcons();
  }
})();
