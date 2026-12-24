/**
 * Tech Titans Software — Unified Shared Header & Footer
 * Renders one consistent sticky navbar and footer across every public page.
 */
(function () {
  'use strict';

  var NAV_ITEMS = [
    { href: 'index.html', key: 'nav.home', mobileKey: 'nav.mobileHome', label: 'Home', icon: 'home' },
    { href: 'solutions.html', key: 'nav.solutions', mobileKey: 'nav.mobileSolutions', label: 'Solutions', icon: 'solutions' },
    { href: '/templates', key: 'nav.templates', mobileKey: 'nav.mobileTemplates', label: 'Templates', icon: 'templates' },
    { href: 'process.html', key: 'nav.process', mobileKey: 'nav.mobileProcess', label: 'Process', icon: 'process' },
    { href: 'about.html', key: 'nav.about', mobileKey: 'nav.mobileAbout', label: 'About', icon: 'about' },
    { href: 'contact.html', key: 'nav.contact', mobileKey: 'nav.mobileContact', label: 'Contact', icon: 'contact' }
  ];

  var cms = window.TT_PUBLIC || {};
  var settings = cms.settings || {};
  var disabled = new Set(cms.disabledSlots || []);
  NAV_ITEMS = NAV_ITEMS.filter(function (item) { return !disabled.has(item.icon); });
  var CARBON_SPRITE = '/assets/icons/carbon/sprite.svg';
  function carbonIcon(name, size) {
    var s = size || 24;
    return '<svg class="tt-icon tt-icon--' + s + '" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" focusable="false"><use href="' + CARBON_SPRITE + '#carbon-' + name + '"></use></svg>';
  }

  var BOTTOM_ICONS = {
    home: carbonIcon('home', 24),
    solutions: carbonIcon('application', 24),
    templates: carbonIcon('application', 24),
    process: carbonIcon('flow', 24),
    about: carbonIcon('information', 24),
    contact: carbonIcon('email', 24)
  };

  function isLegalPage(page) {
    return page === 'privacy-policy.html' || page === 'cookie-policy.html' || page === 'terms-and-conditions.html';
  }

  function currentPageName() {
    if (/^\/templates(?:\/|$)/.test(window.location.pathname)) return '/templates';
    var p = (window.location.pathname || '').split('/').pop().toLowerCase();
    if (!p || p === '') return 'index.html';
    if (p === 'services.html' || p === 'projects.html') return 'solutions.html';
    return p;
  }

  function buildHeaderHtml() {
    var active = currentPageName();
    var navLinks = NAV_ITEMS.map(function (it) {
      var cls = it.href === active ? ' class="active" aria-current="page"' : '';
      return '<a href="' + it.href + '"' + cls + ' data-i18n="' + it.key + '">' + it.label + '</a>';
    }).join('');

    var mobileLinks = NAV_ITEMS.map(function (it) {
      var cls = it.href === active ? ' class="active"' : '';
      return '<a href="' + it.href + '"' + cls + ' data-i18n="' + it.key + '">' + it.label + '</a>';
    }).join('');

    var backBtn = isLegalPage(active)
      ? '<a href="index.html" class="tt-mobile-back" aria-label="Back" data-i18n-aria-label="nav.back">' +
          carbonIcon('chevron-left', 20) +
        '</a>'
      : '';

    return (
      '<header class="tt-header" id="tt-header" role="banner">' +
        '<div class="tt-header-inner">' +
          '<div class="tt-header-brand">' +
            backBtn +
            '<a href="index.html" class="tt-logo-wrapper" aria-label="Tech Titans Software Home">' +
              '<img src="wp-content/uploads/2026/03/logo2-96.png" alt="Tech Titans" class="tt-logo-img" width="40" height="40">' +
              '<div class="tt-logo-text"><span class="tt-tech">Tech</span><span class="tt-titans">Titans</span></div>' +
            '</a>' +
          '</div>' +
          '<div class="tt-header-right">' +
            '<nav class="tt-nav" id="tt-nav" aria-label="Primary navigation">' +
              navLinks +
            '</nav>' +
            '<div class="tt-lang-switcher" id="tt-lang-switcher" role="group" aria-label="Language selection">' +
              '<button type="button" class="tt-lang-btn" data-lang="en" lang="en" aria-label="English">EN</button>' +
              '<button type="button" class="tt-lang-btn" data-lang="ja" lang="ja" aria-label="日本語">日本語</button>' +
            '</div>' +
            '<button type="button" class="tt-menu-toggle" id="tt-menu-toggle" aria-label="Menu" aria-expanded="false" aria-controls="tt-mobile-nav">' +
              '<span class="tt-menu-toggle__icon" aria-hidden="true">' + carbonIcon('menu', 20) + '</span>' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</header>' +
      '<nav class="tt-mobile-nav" id="tt-mobile-nav" aria-label="Mobile navigation">' +
        mobileLinks +
        '<div class="tt-lang-switcher tt-lang-switcher--mobile" role="group" aria-label="Language selection">' +
          '<button type="button" class="tt-lang-btn" data-lang="en" lang="en" aria-label="English">EN</button>' +
          '<button type="button" class="tt-lang-btn" data-lang="ja" lang="ja" aria-label="日本語">日本語</button>' +
        '</div>' +
      '</nav>'
    );
  }

  function buildFooterHtml() {
    var active = currentPageName();
    var companyLinks = NAV_ITEMS.map(function (it) {
      var cls = it.href === active ? ' class="active"' : '';
      return '<li><a href="' + it.href + '"' + cls + ' data-i18n="' + it.key + '">' + it.label + '</a></li>';
    }).join('');

    return (
      '<footer class="tt-footer" id="tt-footer" role="contentinfo">' +
        '<div class="tt-footer-inner">' +
          '<div class="tt-footer-brand-bar">' +
            '<div class="tt-footer-brand-left">' +
              '<a href="index.html" class="tt-logo-wrapper" aria-label="Tech Titans Software Home">' +
                '<img src="wp-content/uploads/2026/03/logo2-96.png" alt="Tech Titans" class="tt-logo-img" width="40" height="40">' +
                '<div class="tt-logo-text"><span class="tt-tech">Tech</span><span class="tt-titans">Titans</span></div>' +
              '</a>' +
              '<p class="tt-footer-brand-desc" data-i18n="footer.brand">Tech Titans Software connects Japan and Sri Lanka — building practical systems for businesses that need reliable partners.</p>' +
            '</div>' +
            '<div class="tt-footer-socials" data-tt-social-row="1" aria-label="Social media"></div>' +
          '</div>' +
          '<div class="tt-footer-cols">' +
            '<div class="tt-footer-col">' +
              '<h2 data-i18n="footer.solutionsHeading">SOLUTIONS</h2>' +
              '<ul>' +
                '<li><a href="solutions.html?cat=web-mobile#our-services" data-filter-link="web-mobile" data-i18n="footer.solWebsites">Websites</a></li>' +
                '<li><a href="solutions.html?cat=business-systems#our-services" data-filter-link="business-systems" data-i18n="footer.solBusiness">Business Systems</a></li>' +
                '<li><a href="solutions.html?cat=ai-automation#our-services" data-filter-link="ai-automation" data-i18n="footer.solAi">AI &amp; Automation</a></li>' +
                '<li><a href="solutions.html?cat=design-marketing#our-services" data-filter-link="design-marketing" data-i18n="footer.solMarketing">Digital Marketing</a></li>' +
                '<li><a href="solutions.html#our-services" data-filter-link="all" data-i18n="footer.solMore">More Solutions</a></li>' +
              '</ul>' +
            '</div>' +
            '<div class="tt-footer-col">' +
              '<h2 data-i18n="footer.company">COMPANY</h2>' +
              '<ul>' + companyLinks + '</ul>' +
            '</div>' +
            '<div class="tt-footer-col">' +
              '<h2 data-i18n="footer.getInTouch">GET IN TOUCH</h2>' +
              '<ul>' +
                '<li class="tt-footer-contact-item">' +
                  '<span class="tt-footer-contact-lbl" data-i18n="contact.emailLabel">Email</span>' +
                  '<a href="mailto:rttthushan@gmail.com">rttthushan@gmail.com</a>' +
                '</li>' +
                '<li class="tt-footer-contact-item">' +
                  '<span class="tt-footer-contact-lbl" data-i18n="footer.baseLabel">Locations</span>' +
                  '<span data-i18n="footer.japan">Japan</span>' +
                '</li>' +
                '<li class="tt-footer-contact-item">' +
                  '<span data-i18n="footer.sriLanka">Sri Lanka</span>' +
                '</li>' +
              '</ul>' +
            '</div>' +
          '</div>' +
          '<div class="tt-footer-mobile-contact">' +
            '<a href="mailto:rttthushan@gmail.com" class="tt-footer-mobile-email">rttthushan@gmail.com</a>' +
            '<span class="tt-footer-mobile-locs"><span data-i18n="footer.japan">Japan</span> &middot; <span data-i18n="footer.sriLanka">Sri Lanka</span></span>' +
          '</div>' +
          '<div class="tt-footer-bottom">' +
            '<p>&copy; 2026 Tech Titans Software. <span data-i18n="footer.copyright">All Rights Reserved.</span></p>' +
            '<div class="tt-footer-legal">' +
              '<a href="privacy-policy.html" data-i18n="footer.privacy">Privacy</a>' +
              '<span class="tt-footer-legal-sep" aria-hidden="true">|</span>' +
              '<a href="cookie-policy.html" data-i18n="footer.cookie">Cookies</a>' +
              '<span class="tt-footer-legal-sep" aria-hidden="true">|</span>' +
              '<a href="terms-and-conditions.html" data-i18n="footer.terms">Terms</a>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</footer>'
    );
  }

  function buildBottomNavHtml() {
    var active = currentPageName();
    var items = NAV_ITEMS.map(function (it) {
      var isActive = it.href === active;
      var cls = 'tt-bottom-nav__item' + (isActive ? ' is-active' : '');
      var aria = isActive ? ' aria-current="page"' : '';
      return (
        '<a href="' + it.href + '" class="' + cls + '"' + aria + '>' +
          '<span class="tt-bottom-nav__icon">' + (BOTTOM_ICONS[it.icon] || '') + '</span>' +
          '<span class="tt-bottom-nav__label" data-i18n="' + it.mobileKey + '">' + it.label + '</span>' +
        '</a>'
      );
    }).join('');

    return (
      '<nav class="tt-bottom-nav" id="tt-bottom-nav" aria-label="Mobile navigation">' +
        '<div class="tt-bottom-nav__bar">' +
          items +
        '</div>' +
      '</nav>'
    );
  }

  function safeLink(item) {
    if (!item || !item.label || !item.url || /^[\\/]{2}/.test(item.url)) return false;
    try { return /^https?:$/.test(new URL(item.url, location.href).protocol); }
    catch (_) { return false; }
  }

  // Slot records customize the five primary destinations. Additional destinations
  // and submenus stay accessible through the drawer without crowding the bottom bar.
  function connectNavigation() {
    var assigned = new Set();
    var rows = (cms.navbar || []).map(function (item) {
      var slot = NAV_ITEMS.find(function (entry) { return entry.icon === item.menuSlot; });
      if (!slot) return item;
      if (assigned.has(item.menuSlot)) return null;
      var resolved = Object.assign({}, item, { url: item.url || slot.href });
      if (safeLink(resolved)) assigned.add(item.menuSlot);
      return resolved;
    }).filter(safeLink);
    var desktop = document.getElementById('tt-nav');
    var mobile = document.getElementById('tt-mobile-nav');
    var company = document.querySelector('#tt-footer .tt-footer-col:nth-child(2) ul');
    if (!desktop || !mobile || !company) return;
    var localized = [];
    var extra = false;
    function link(item, existing) {
      var anchor = existing || document.createElement('a');
      var text = anchor.querySelector('.tt-bottom-nav__label') || anchor;
      text.removeAttribute('data-i18n');
      text.dataset.ttEditorial = '1';
      anchor.setAttribute('href', item.url);
      localized.push({ text: text, item: item });
      return anchor;
    }
    rows.forEach(function (item) {
      var slot = NAV_ITEMS.find(function (entry) { return entry.icon === item.menuSlot; });
      var parent;
      var footer;
      if (slot) {
        parent = link(item, desktop.querySelector('[data-i18n="' + slot.key + '"]'));
        link(item, mobile.querySelector('[data-i18n="' + slot.key + '"]'));
        footer = link(item, company.querySelector('[data-i18n="' + slot.key + '"]')).parentElement;
        var bottom = document.querySelector('.tt-bottom-nav [data-i18n="' + slot.mobileKey + '"]');
        if (bottom) link(item, bottom.closest('a'));
      } else {
        extra = true;
        parent = link(item);
        desktop.appendChild(parent);
        mobile.insertBefore(link(item), mobile.lastElementChild);
        footer = document.createElement('li');
        footer.append(link(item));
        company.append(footer);
      }
      var children = (item.children || []).filter(safeLink);
      if (!children.length) return;
      extra = true;
      var group = document.createElement('div');
      group.className = 'tt-nav-group';
      parent.replaceWith(group);
      var details = document.createElement('details');
      var toggle = document.createElement('summary');
      toggle.textContent = '▾';
      localized.push({ text: toggle, item: item, aria: true });
      var list = document.createElement('div');
      list.className = 'tt-nav-children';
      var sublist = document.createElement('ul');
      footer.append(sublist);
      var mobileParent = Array.from(mobile.querySelectorAll('a')).find(function (a) {
        return a.getAttribute('href') === item.url;
      });
      children.forEach(function (child) {
        list.appendChild(link(child));
        var destination = link(child);
        destination.className = 'tt-sub-link';
        mobileParent.after(destination);
        mobileParent = destination;
        var li = document.createElement('li');
        li.append(link(child));
        sublist.append(li);
      });
      details.append(toggle, list);
      group.append(parent, details);
      document.addEventListener('click', function (event) {
        if (!details.contains(event.target)) details.open = false;
      });
      details.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') { details.open = false; toggle.focus(); }
      });
    });
    if (extra) document.body.classList.add('tt-extended-nav');
    function translate() {
      var ja = document.documentElement.lang === 'ja';
      localized.forEach(function (entry) {
        var value = (ja && entry.item.labelJa) || entry.item.label;
        if (entry.aria) entry.text.setAttribute('aria-label', value + (ja ? 'のサブメニュー' : ' submenu'));
        else entry.text.textContent = value;
      });
    }
    translate();
    document.addEventListener('tt:langchange', translate);
  }

  function connectFooter() {
    var brand = document.querySelector('.tt-footer-brand-desc');
    var copy = document.querySelector('.tt-footer-bottom > p');
    var column = document.querySelector('.tt-footer-contact-item')?.parentElement;
    var compact = document.querySelector('.tt-footer-mobile-contact');
    if (settings.contact_phone || settings.contact_address) {
      [column, compact].forEach(function (container) {
        if (!container) return;
        var row = document.createElement(container === column ? 'li' : 'div');
        row.className = 'tt-footer-contact-item';
        var number = (settings.contact_phone || '').replace(/[^+0-9]/g, '');
        if (/^\+?\d{7,15}$/.test(number)) {
          var phone = document.createElement('a');
          phone.href = 'tel:' + number;
          phone.textContent = settings.contact_phone;
          row.append(phone);
        }
        if (settings.contact_address) {
          var address = document.createElement('span');
          address.textContent = settings.contact_address;
          row.append(address);
        }
        container.append(row);
      });
    }
    function refresh() {
      var ja = document.documentElement.lang === 'ja';
      var description = (ja && settings.footer_about_text_ja) || settings.footer_about_text || settings.site_tagline;
      if (brand && description) {
        brand.removeAttribute('data-i18n');
        brand.textContent = description;
      }
      var copyright = (ja && settings.footer_copyright_ja) || settings.footer_copyright;
      if (copy && copyright) {
        copy.textContent = copyright.replace(/&copy;/g, '©').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
      }
      if (settings.contact_email) {
        document.querySelectorAll('a[href^="mailto:rttthushan@gmail.com"]').forEach(function (a) {
          a.href = 'mailto:' + settings.contact_email + a.search;
          if (a.textContent.trim() === 'rttthushan@gmail.com') a.textContent = settings.contact_email;
        });
      }
    }
    refresh();
    document.addEventListener('DOMContentLoaded', refresh, { once: true });
    document.addEventListener('tt:langchange', refresh);
    if (window.TT_SOCIAL) window.TT_SOCIAL.render(settings);
  }

  function mountShell() {
    if (window.__ttShellMounted) return;
    window.__ttShellMounted = true;

    var headerHost = document.getElementById('tt-shared-header');
    if (headerHost) {
      headerHost.outerHTML = buildHeaderHtml();
    } else {
      var existingHeader = document.querySelector('header.tt-header, header#brx-header');
      if (existingHeader) {
        var existingMobile = document.getElementById('tt-mobile-nav');
        if (existingMobile) existingMobile.remove();
        existingHeader.outerHTML = buildHeaderHtml();
      }
    }

    var footerHost = document.getElementById('tt-shared-footer');
    if (footerHost) {
      footerHost.outerHTML = buildFooterHtml();
    } else {
      var existingFooter = document.querySelector('footer.tt-footer, footer#brx-footer');
      if (existingFooter) {
        existingFooter.outerHTML = buildFooterHtml();
      }
    }

    var logo = cms.settings && cms.settings.branding_logo_image_url;
    if (logo) {
      document.querySelectorAll('.tt-header .tt-logo-img, .tt-footer .tt-logo-img').forEach(function (image) {
        image.addEventListener('error', function restoreLogo() {
          image.src = '/wp-content/uploads/2026/03/logo2-96.png';
        }, { once: true });
        image.src = logo;
      });
    }

    if (!document.getElementById('tt-bottom-nav')) {
      document.body.insertAdjacentHTML('beforeend', buildBottomNavHtml());
    }

    connectNavigation();
    connectFooter();
    initHeaderBehavior();
    initMobileKeyboardGuard();
    initSheetObserver();
    initMobileHeroExperience();
    initMobileChallengesReveal();
  }

  function initMobileChallengesReveal() {
    if (window.innerWidth > 900 || !document.body.classList.contains('home')) return;
    if (window.__ttMobChallengesBound) return;
    window.__ttMobChallengesBound = true;

    var reduceMotion = false;
    try {
      reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) {}
    if (reduceMotion) return;

    var wrap = document.getElementById('brxe-vyicry');
    if (!wrap) return;
    var targets = [
      document.getElementById('brxe-pzfpxe'),
      wrap.querySelector('.tt-cv-heading'),
      document.getElementById('text-reveal'),
      document.getElementById('brxe-kgiqli')
    ].filter(Boolean);
    if (!targets.length) return;

    var bound = false;
    function bindReveal() {
      if (bound) return;
      if (window.gsap && window.ScrollTrigger) {
        bound = true;
        window.gsap.fromTo(
          targets,
          { autoAlpha: 0.15, y: 18 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.6,
            stagger: 0.09,
            ease: 'power2.out',
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: {
              trigger: wrap,
              start: 'top 88%',
              once: true
            }
          }
        );
      }
    }
    bindReveal();
    setTimeout(bindReveal, 250);
    window.addEventListener('load', bindReveal, { once: true });
  }

  function initMobileHeroExperience() {
    if (window.innerWidth > 900 || !document.body.classList.contains('home')) return;
    if (window.__ttMobHeroInit) return;
    window.__ttMobHeroInit = true;

    var hero = document.getElementById('hero-container');
    if (!hero) return;

    var reduceMotion = false;
    try {
      reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) {}

    // Scroll to Explore -> smooth scroll to #tt-about-section on mobile
    var cue = document.getElementById('tt-scroll-cue');
    if (cue && !cue.getAttribute('data-tt-mob-scroll')) {
      cue.setAttribute('data-tt-mob-scroll', '1');
      cue.addEventListener('click', function (e) {
        if (window.innerWidth > 900) return;
        var target = document.getElementById('tt-about-section') || document.getElementById('brxe-qjunnw');
        if (!target) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        var topOffset = 64;
        var y = target.getBoundingClientRect().top + window.scrollY - topOffset;
        window.scrollTo({ top: Math.max(0, y), behavior: reduceMotion ? 'auto' : 'smooth' });
      }, true);
    }

    if (reduceMotion) return;

    // Create two cinematic door panels inside #hero-container
    var doorsWrap = hero.querySelector('.tt-mob-hero-doors');
    if (!doorsWrap) {
      doorsWrap = document.createElement('div');
      doorsWrap.className = 'tt-mob-hero-doors';
      doorsWrap.setAttribute('aria-hidden', 'true');
      doorsWrap.innerHTML = '<div class="tt-mob-door tt-mob-door--left"></div><div class="tt-mob-door tt-mob-door--right"></div>';
      hero.insertBefore(doorsWrap, hero.firstChild);
    }

    var leftDoor = doorsWrap.querySelector('.tt-mob-door--left');
    var rightDoor = doorsWrap.querySelector('.tt-mob-door--right');
    var eyebrow = document.getElementById('hero-paragraph');
    var leftTxt = document.getElementById('left-text-container');
    var rightTxt = document.getElementById('right-text-container');
    var videoWrap = hero.querySelector('.bricks-background-video-wrapper');
    var aboutSec = document.getElementById('tt-about-section');

    var started = false;
    function startHeroAnim() {
      if (started) return;
      if (window.gsap) {
        started = true;
        window.__ttMobHeroAnimStarted = true;
        var g = window.gsap;
        var revealTargets = [eyebrow, leftTxt, rightTxt, cue].filter(Boolean);
        g.set(revealTargets, { autoAlpha: 0, y: 16 });
        if (videoWrap) g.set(videoWrap, { scale: 1.05 });
        document.documentElement.classList.remove('tt-mob-hero-pending');

        var tl = g.timeline({ defaults: { overwrite: 'auto' } });
        tl.to(leftDoor, { xPercent: -102, duration: 0.95, ease: 'power3.inOut' }, 0.06)
          .to(rightDoor, { xPercent: 102, duration: 0.95, ease: 'power3.inOut' }, 0.06)
          .to(videoWrap, { scale: 1, duration: 1.15, ease: 'power2.out' }, 0.08)
          .to(revealTargets, { autoAlpha: 1, y: 0, duration: 0.65, stagger: 0.08, ease: 'power2.out' }, 0.24)
          .set(doorsWrap, { display: 'none' });

        // Scroll-driven door parting & smooth hero-to-content transition (NO pinning)
        if (window.ScrollTrigger && !window.__ttMobHeroScrollBound) {
          window.__ttMobHeroScrollBound = true;
          g.timeline({
            scrollTrigger: {
              trigger: hero,
              start: 'top top',
              end: '60% top',
              scrub: 0.35
            }
          })
            .to(leftTxt, { x: -28, autoAlpha: 0.15, ease: 'none' }, 0)
            .to(rightTxt, { x: 28, autoAlpha: 0.15, ease: 'none' }, 0)
            .to(eyebrow, { y: -12, autoAlpha: 0, ease: 'none' }, 0)
            .to(videoWrap, { scale: 1.04, opacity: 0.35, ease: 'none' }, 0);

          if (aboutSec) {
            g.fromTo(aboutSec.querySelector('.tt-about-inner') || aboutSec,
              { y: 22, autoAlpha: 0.35 },
              {
                y: 0,
                autoAlpha: 1,
                ease: 'power1.out',
                scrollTrigger: {
                  trigger: aboutSec,
                  start: 'top 92%',
                  end: 'top 58%',
                  scrub: 0.3
                }
              }
            );
          }
        }
      }
    }

    startHeroAnim();
    document.addEventListener('DOMContentLoaded', startHeroAnim, { once: true });
    window.addEventListener('load', startHeroAnim, { once: true });
    // Safety fallback if GSAP is unavailable
    setTimeout(function () {
      document.documentElement.classList.remove('tt-mob-hero-pending');
      if (!started && doorsWrap) {
        doorsWrap.classList.add('is-opened');
        setTimeout(function () { doorsWrap.style.display = 'none'; }, 400);
      }
    }, 900);
  }

  function initSheetObserver() {
    var modal = document.getElementById('tt-sol-project-modal');
    if (!modal || typeof MutationObserver === 'undefined') return;
    var sync = function () {
      var isOpen = !modal.hasAttribute('hidden') && modal.getAttribute('aria-hidden') !== 'true';
      document.body.classList.toggle('tt-sheet-open', isOpen);
    };
    new MutationObserver(sync).observe(modal, { attributes: true, attributeFilter: ['hidden', 'aria-hidden', 'class'] });
    sync();
  }

  function initMobileKeyboardGuard() {
    if (!window.visualViewport || window.__ttKbGuardBound) return;
    window.__ttKbGuardBound = true;
    var baseHeight = window.innerHeight;
    window.addEventListener('resize', function () {
      if (window.innerWidth > 900) {
        document.body.classList.remove('tt-keyboard-open');
        baseHeight = window.innerHeight;
      } else if (!document.body.classList.contains('tt-keyboard-open')) {
        baseHeight = Math.max(baseHeight, window.innerHeight);
      }
    }, { passive: true });

    window.visualViewport.addEventListener('resize', function () {
      if (window.innerWidth > 900) return;
      var activeEl = document.activeElement;
      var isInputFocused = activeEl && /^(INPUT|TEXTAREA|SELECT)$/.test(activeEl.tagName);
      var heightDrop = baseHeight - window.visualViewport.height;
      document.body.classList.toggle('tt-keyboard-open', !!(isInputFocused && heightDrop > 140));
    }, { passive: true });
  }

  function initHeaderBehavior() {
    var header = document.getElementById('tt-header');
    if (header) {
      var onScroll = function () {
        header.classList.toggle('is-scrolled', window.scrollY > 24);
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }

    var toggle = document.getElementById('tt-menu-toggle');
    var mobileNav = document.getElementById('tt-mobile-nav');
    if (toggle && mobileNav && !toggle.getAttribute('data-tt-shell-bound')) {
      toggle.setAttribute('data-tt-shell-bound', '1');
      toggle.addEventListener('click', function () {
        var isOpen = mobileNav.classList.toggle('open');
        toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        var icon = toggle.querySelector('span');
        if (icon) icon.innerHTML = isOpen ? carbonIcon('close', 20) : carbonIcon('menu', 20);
      });
      document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && mobileNav.classList.contains('open')) {
          toggle.click();
          toggle.focus();
        }
      });
      mobileNav.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', function () {
          mobileNav.classList.remove('open');
          toggle.setAttribute('aria-expanded', 'false');
          var icon = toggle.querySelector('span');
          if (icon) icon.innerHTML = carbonIcon('menu', 20);
        });
      });
    }

    if (window.TT_I18N) {
      window.TT_I18N.apply();
    }

  }

  // The shell script follows both host elements in every public template.
  mountShell();

  window.TT_SHELL = {
    mount: mountShell,
    setSheetOpen: function (open) {
      document.body.classList.toggle('tt-sheet-open', !!open);
    }
  };
})();
