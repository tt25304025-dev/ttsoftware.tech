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
  let entries = [];
  const visibility = new Map();
  let active;
  let autoplayPaused = false;
  const autoplayButton = document.getElementById('catalogue-motion');
  function stop(screen) {
    screen.querySelector('video').pause();
  }
  function play(screen) {
    if (active && active !== screen) stop(active);
    active = screen;
    const video = screen.querySelector('video');
    if (!video.src) video.src = video.dataset.source;
    video.play().catch(() => {});
  }
  function autoplay() {
    if (autoplayPaused || document.hidden || motion.matches || navigator.connection?.saveData) {
      if (active) stop(active);
      return;
    }
    if (active && visibility.get(active) >= 0.55 && !active.querySelector('video').paused) return;
    const candidate = entries.find(screen => visibility.get(screen) >= 0.55 && screen.dataset.paused !== 'true');
    if (candidate) play(candidate);
  }
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(changes => {
    for (const { target, intersectionRatio } of changes) {
      visibility.set(target, intersectionRatio);
      if (intersectionRatio < 0.55 && active === target) stop(target);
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
      const button = screen.querySelector('button');
      button.hidden = false;
      button.addEventListener('click', () => {
        if (video.paused) {
          screen.dataset.paused = 'false';
          play(screen);
        } else {
          screen.dataset.paused = 'true';
          stop(screen);
        }
      });
      video.addEventListener('playing', () => {
        screen.classList.add('is-playing');
        button.textContent = button.dataset.pause;
      });
      video.addEventListener('pause', () => {
        screen.classList.remove('is-playing');
        button.textContent = button.dataset.play;
      });
      video.addEventListener('error', () => {
        screen.classList.remove('is-playing');
        screen.dataset.paused = 'true';
        button.hidden = true;
      });
      observer?.observe(screen);
    }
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
          stop(screen);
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
        document.getElementById(other.dataset.device).hidden = !selected;
      }
    });
  }
})();
