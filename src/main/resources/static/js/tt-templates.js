(() => {
  document.addEventListener('click', event => {
    const button = event.target.closest('.tt-lang-btn[data-lang]');
    if (!button) return;
    event.stopImmediatePropagation();
    const url = new URL(location.href);
    url.searchParams.set('lang', button.dataset.lang);
    window.ttRememberLanguage?.(button.dataset.lang);
    location.assign(url);
  }, true);

  for (const link of document.querySelectorAll('.tt-header a, .tt-footer a, .tt-bottom-nav a')) {
    const url = new URL(link.href, location.href);
    if (url.origin === location.origin && !url.searchParams.has('lang')) {
      url.searchParams.set('lang', document.documentElement.lang);
      link.href = url.href;
    }
  }

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const mobileMq = matchMedia('(max-width: 680px)');
  const tabletMq = matchMedia('(max-width: 1024px)');
  let entries = [];
  const visibility = new Map();
  const activeScreens = new Set();
  let autoplayPaused = false;
  const autoplayButton = document.getElementById('catalogue-motion');

  function maxConcurrent() {
    if (mobileMq.matches) return 1;
    if (tabletMq.matches) return 2;
    return 3;
  }

  function preferredSource(video) {
    return (mobileMq.matches && video.dataset.sourceMobile) || video.dataset.source || '';
  }

  function stop(screen) {
    activeScreens.delete(screen);
    const video = screen.querySelector('video');
    if (video && !video.paused) video.pause();
  }

  function release(screen) {
    stop(screen);
    const video = screen.querySelector('video');
    if (video && video.hasAttribute('src')) {
      video.removeAttribute('src');
      video.load();
    }
  }

  function play(screen) {
    const video = screen.querySelector('video');
    if (!video) return;
    const src = preferredSource(video);
    if (!src) return;
    if (video.getAttribute('src') !== src) video.src = src;
    activeScreens.add(screen);
    const promise = video.play();
    if (promise && typeof promise.catch === 'function') {
      promise.catch(() => {
        activeScreens.delete(screen);
        screen.classList.remove('is-playing');
      });
    }
  }

  function autoplay() {
    if (autoplayPaused || document.hidden || motion.matches || navigator.connection?.saveData) {
      for (const screen of [...activeScreens]) stop(screen);
      return;
    }
    const limit = maxConcurrent();
    const eligible = entries
      .filter(screen => {
        if (screen.closest('[hidden]')) return false;
        if (screen.dataset.paused === 'true') return false;
        return (visibility.get(screen) || 0) >= 0.55;
      })
      .sort((a, b) => (visibility.get(b) || 0) - (visibility.get(a) || 0));

    const keep = new Set(eligible.slice(0, limit));
    for (const screen of [...activeScreens]) {
      if (!keep.has(screen)) stop(screen);
    }
    for (const screen of keep) {
      const video = screen.querySelector('video');
      if (video && video.paused) play(screen);
    }
  }

  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(changes => {
    for (const { target, intersectionRatio } of changes) {
      visibility.set(target, intersectionRatio);
      if (intersectionRatio < 0.55 && activeScreens.has(target)) stop(target);
    }
    autoplay();
  }, { threshold: [0, 0.55] }) : null;

  function bindPreviews() {
    entries = [...document.querySelectorAll('.preview-screen:has(video)')];
    if (autoplayButton) autoplayButton.hidden = !entries.length;
    for (const screen of entries) {
      if (screen.dataset.bound) continue;
      screen.dataset.bound = 'true';
      const video = screen.querySelector('video');
      const button = screen.querySelector('button.motion-toggle');
      if (!video || !button) continue;
      button.hidden = false;
      button.addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();
        if (video.paused) {
          screen.dataset.paused = 'false';
          const limit = maxConcurrent();
          if (activeScreens.size >= limit) {
            const first = activeScreens.values().next().value;
            if (first && first !== screen) stop(first);
          }
          play(screen);
        } else {
          screen.dataset.paused = 'true';
          stop(screen);
        }
      });
      video.addEventListener('playing', () => {
        screen.classList.add('is-playing');
        button.textContent = button.dataset.pause;
        button.setAttribute('aria-pressed', 'true');
      });
      video.addEventListener('pause', () => {
        screen.classList.remove('is-playing');
        button.textContent = button.dataset.play;
        button.setAttribute('aria-pressed', 'false');
      });
      video.addEventListener('error', () => {
        activeScreens.delete(screen);
        screen.classList.remove('is-playing');
        screen.dataset.paused = 'true';
        button.hidden = true;
      });
      observer?.observe(screen);
    }
    autoplay();
  }
  bindPreviews();
  autoplayButton?.addEventListener('click', () => {
    autoplayPaused = !autoplayPaused;
    autoplayButton.setAttribute('aria-pressed', String(autoplayPaused));
    autoplayButton.textContent = autoplayPaused ? autoplayButton.dataset.resume : autoplayButton.dataset.pause;
    autoplay();
  });

  const filters = document.getElementById('template-filters');
  if (filters) {
    const results = document.getElementById('template-results');
    let debounce;
    let pending;
    async function update() {
      pending?.abort();
      const request = new AbortController();
      pending = request;
      const url = new URL(filters.action);
      url.search = new URLSearchParams(new FormData(filters)).toString();
      results.setAttribute('aria-busy', 'true');
      try {
        const response = await fetch(url, { signal: request.signal });
        if (!response.ok) throw new Error('Catalogue unavailable');
        const html = new DOMParser().parseFromString(await response.text(), 'text/html');
        const next = html.getElementById('template-results');
        if (!next || request.signal.aborted) return;
        for (const screen of entries.filter(screen => results.contains(screen))) {
          release(screen);
          observer?.unobserve(screen);
          visibility.delete(screen);
        }
        results.replaceChildren(...next.childNodes);
        history.replaceState(history.state, '', url);
        bindPreviews();
      } catch {
        // The search button still submits the standard server-rendered form.
      } finally {
        if (pending === request) results.removeAttribute('aria-busy');
      }
    }
    filters.elements.q.addEventListener('input', () => {
      pending?.abort();
      clearTimeout(debounce);
      debounce = setTimeout(update, 250);
    });
    filters.elements.category.addEventListener('change', () => {
      clearTimeout(debounce);
      update();
    });
  }
  document.addEventListener('visibilitychange', autoplay);
  motion.addEventListener('change', autoplay);
  mobileMq.addEventListener('change', autoplay);
  tabletMq.addEventListener('change', autoplay);

  const switches = document.querySelectorAll('[data-device]');
  if (switches.length) {
    document.querySelector('.device-actions').hidden = false;
    document.getElementById('mobile-preview').hidden = true;
  }
  for (const button of switches) {
    button.addEventListener('click', () => {
      for (const other of switches) {
        const selected = other === button;
        other.setAttribute('aria-pressed', String(selected));
        const panel = document.getElementById(other.dataset.device);
        panel.hidden = !selected;
        if (!selected) {
          const screen = panel.querySelector('.preview-screen:has(video)');
          if (screen) stop(screen);
        }
      }
      autoplay();
    });
  }
})();
