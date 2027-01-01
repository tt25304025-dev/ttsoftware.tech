export const mediaScript = String.raw`
(() => {
  function action(label, handler) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn btn-outline';
    button.textContent = label;
    button.addEventListener('click', handler);
    return button;
  }
  function upload(file, alt, progress, video = false) {
    return new Promise((resolve, reject) => {
      if (file.size > 8 * 1024 * 1024) return reject(new Error('Files must be at most 8 MiB.'));
      const body = new FormData();
      body.append('file', file);
      body.append('altText', alt);
      const request = new XMLHttpRequest();
      request.open('POST', video ? '/api/admin/media/upload' : '/api/admin/uploads/image');
      request.timeout = 90000;
      request.responseType = 'json';
      request.upload.onprogress = event => {
        if (event.lengthComputable) progress.value = Math.round(100 * event.loaded / event.total);
      };
      request.onload = () => {
        if (request.status === 200 && request.response?.url) resolve(request.response);
        else reject(new Error(request.response?.error || 'Upload failed. Check your sign-in and try again.'));
      };
      request.onerror = request.ontimeout = () => reject(new Error('Connection interrupted. Check the library before retrying.'));
      progress.value = 0;
      progress.hidden = false;
      request.send(body);
    });
  }
  function drop(zone, input, callback) {
    zone.addEventListener('dragover', event => {
      if (event.dataTransfer.types.includes('Files')) event.preventDefault();
    });
    zone.addEventListener('drop', event => {
      if (!event.dataTransfer.files.length) return;
      event.preventDefault();
      input.files = event.dataTransfer.files;
      callback();
    });
  }
  function selectMedia(onSelect, mode = 'image') {
    const isVideo = mode === 'video';
    const dialog = document.createElement('dialog');
    dialog.className = 'ad-media-dialog';
    dialog.setAttribute('aria-label', isVideo ? 'Choose a video from the Media Library' : 'Choose an image from the Media Library');
    const searchLabel = document.createElement('label');
    searchLabel.textContent = 'Search Media Library ';
    const search = document.createElement('input');
    search.type = 'search';
    search.maxLength = 100;
    searchLabel.append(search);
    const results = document.createElement('div');
    results.className = 'ad-media-grid';
    const status = document.createElement('p');
    status.setAttribute('role', 'status');
    let page = 1;
    let version = 0;
    async function load() {
      const current = ++version;
      status.textContent = isVideo ? 'Loading videos…' : 'Loading images…';
      results.replaceChildren();
      previous.disabled = next.disabled = true;
      try {
        const queryParams = { q: search.value, page };
        if (isVideo) queryParams.videos = '1';
        else queryParams.images = '1';
        const response = await fetch('/api/admin/media?' + new URLSearchParams(queryParams));
        if (!response.ok) throw new Error('Could not load the Media Library.');
        const data = await response.json();
        if (current !== version || !dialog.open) return;
        for (const item of data.records) {
          const row = document.createElement('div');
          if (isVideo) {
            const vid = document.createElement('video');
            vid.muted = true;
            vid.playsInline = true;
            vid.preload = 'metadata';
            vid.src = item.url;
            row.append(vid);
          } else {
            const image = document.createElement('img');
            image.loading = 'lazy';
            image.src = item.url;
            image.alt = item.alt_text || '';
            row.append(image);
          }
          row.append(action(item.title || item.original_name, () => {
            dialog.close();
            onSelect(item);
          }));
          results.append(row);
        }
        previous.disabled = page <= 1;
        next.disabled = !data.next;
        status.textContent = data.records.length ? 'Page ' + page : (isVideo ? 'No matching videos.' : 'No matching images.');
      } catch (error) {
        if (current === version) status.textContent = error.message;
      }
    }
    function find() { page = 1; void load(); }
    search.addEventListener('keydown', event => { if (event.key === 'Enter') { event.preventDefault(); find(); } });
    const previous = action('Previous', () => { page--; void load(); });
    const next = action('Next', () => { page++; void load(); });
    dialog.append(searchLabel, action('Search', find), action('Close', () => dialog.close()),
      status, results, previous, next);
    dialog.addEventListener('close', () => dialog.remove(), { once: true });
    document.body.append(dialog);
    dialog.showModal();
    search.focus();
    void load();
  }
  for (const picker of document.querySelectorAll('[data-media-picker]')) {
    const url = picker.querySelector('[data-media-url]');
    const file = picker.querySelector('input[type=file]');
    const alt = picker.querySelector('[data-media-alt]');
    const image = picker.querySelector('img');
    const status = picker.querySelector('[data-media-status]');
    const progress = picker.querySelector('progress');
    let blobUrl;
    function show(src) {
      if (blobUrl && src !== blobUrl) { URL.revokeObjectURL(blobUrl); blobUrl = undefined; }
      image.hidden = true;
      image.removeAttribute('src');
      if (!src) return;
      try {
        const parsed = new URL(src, location.origin + '/');
        if (!['http:', 'https:', 'blob:'].includes(parsed.protocol) || (parsed.protocol === 'blob:' && src !== blobUrl) ||
            parsed.username || parsed.password) throw new Error();
        image.src = parsed.href;
      } catch { status.textContent = 'Enter a site path or a complete HTTP or HTTPS image URL.'; }
    }
    image.onload = () => { image.hidden = false; };
    image.onerror = () => { image.hidden = true; status.textContent = 'Image preview could not load.'; };
    function selectedFile() {
      const selected = file.files[0];
      if (!selected) return;
      if (blobUrl) URL.revokeObjectURL(blobUrl);
      blobUrl = URL.createObjectURL(selected);
      status.textContent = selected.name + ' selected. Choose Upload to use it.';
      show(blobUrl);
    }
    function set(value) {
      url.value = value;
      url.dispatchEvent(new Event('input', { bubbles: true }));
      show(value);
    }
    url.addEventListener('change', () => { status.textContent = ''; show(url.value); });
    file.addEventListener('change', selectedFile);
    drop(picker.querySelector('.ad-media-drop'), file, selectedFile);
    picker.querySelector('[data-media-library]').addEventListener('click', () => selectMedia(item => {
      status.textContent = 'Image selected. Save the form to apply it.';
      alt.value = item.alt_text || '';
      set(item.url);
    }));
    picker.querySelector('[data-media-reset]').addEventListener('click', () => {
      status.textContent = picker.dataset.mediaDefault ? 'Default will apply after saving.' : 'Image cleared. Save the form to apply.';
      set('');
      if (picker.dataset.mediaDefault) show(picker.dataset.mediaDefault);
    });
    picker.querySelector('[data-media-upload]').addEventListener('click', async event => {
      if (!file.files.length) { status.textContent = 'Choose an image first.'; return; }
      event.currentTarget.disabled = true;
      const trigger = event.currentTarget;
      status.textContent = 'Uploading…';
      try {
        const saved = await upload(file.files[0], alt.value, progress);
        set('/' + saved.url);
        file.value = '';
        status.textContent = 'Uploaded. Save the form to apply this image.';
      } catch (error) { status.textContent = error.message; }
      finally { progress.hidden = true; trigger.disabled = false; }
    });
    show(url.value || picker.dataset.mediaDefault);
  }
  async function capturePosterFromVideo(videoEl, statusEl) {
    const posterInput = document.getElementById('poster_url');
    if (!posterInput || !videoEl || !videoEl.src) return false;
    const width = videoEl.videoWidth;
    const height = videoEl.videoHeight;
    if (!width || !height) {
      statusEl.textContent = 'Video dimensions unavailable for automatic poster capture. Upload a poster image manually.';
      return false;
    }
    const maxW = Math.min(1280, width);
    const scale = maxW / width;
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;
    function isBlank() {
      const sample = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      const step = Math.max(4, Math.floor(sample.length / 4096) * 4);
      let min = 255;
      let max = 0;
      for (let i = 0; i < sample.length; i += step) {
        if (sample[i + 3] < 10) continue;
        const lum = (sample[i] + sample[i + 1] + sample[i + 2]) / 3;
        if (lum < min) min = lum;
        if (lum > max) max = lum;
      }
      return max - min < 6;
    }
    function drawAndCheck() {
      ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
      return !isBlank();
    }
    let usable = drawAndCheck();
    if (!usable) {
      const dur = Number.isFinite(videoEl.duration) ? videoEl.duration : 10;
      const candidates = [0.5, 1.2, Math.min(2.5, dur * 0.35)].filter(t => t > 0 && t < dur);
      for (const time of candidates) {
        await new Promise(resolve => {
          const done = () => resolve();
          videoEl.addEventListener('seeked', done, { once: true });
          setTimeout(done, 1500);
          videoEl.currentTime = time;
        });
        if (drawAndCheck()) { usable = true; break; }
      }
    }
    if (!usable) {
      statusEl.textContent = 'Video frame appeared blank. Seek to a visible frame or upload a poster image manually.';
      return false;
    }
    const blob = await new Promise(resolve => canvas.toBlob(b => resolve(b), 'image/jpeg', 0.86));
    if (!blob) return false;
    const slug = (document.getElementById('slug')?.value || 'template').replace(/[^a-z0-9-]/gi, '') || 'template';
    const file = new File([blob], slug + '-poster.jpg', { type: 'image/jpeg' });
    const dummyProgress = document.createElement('progress');
    dummyProgress.max = 100;
    const saved = await upload(file, (document.getElementById('title')?.value || slug) + ' poster', dummyProgress, false);
    posterInput.value = '/' + saved.url;
    posterInput.dispatchEvent(new Event('change', { bubbles: true }));
    posterInput.dispatchEvent(new Event('input', { bubbles: true }));
    return true;
  }
  for (const picker of document.querySelectorAll('[data-video-picker]')) {
    const fieldName = picker.dataset.videoField;
    const url = picker.querySelector('[data-video-url]');
    const file = picker.querySelector('input[type=file]');
    const alt = picker.querySelector('[data-video-alt]');
    const video = picker.querySelector('video.ad-video-preview');
    const status = picker.querySelector('[data-video-status]');
    const progress = picker.querySelector('progress');
    const uploadBtn = picker.querySelector('[data-video-upload]');
    const retryBtn = picker.querySelector('[data-video-retry]');
    const captureBtn = picker.querySelector('[data-video-capture-poster]');
    let lastFailedFile = null;
    let blobUrl;
    function showVideo(src) {
      if (blobUrl && src !== blobUrl) { URL.revokeObjectURL(blobUrl); blobUrl = undefined; }
      video.hidden = true;
      video.removeAttribute('src');
      if (captureBtn) captureBtn.hidden = true;
      if (!src) { video.load(); return; }
      try {
        const parsed = new URL(src, location.origin + '/');
        if (!['http:', 'https:', 'blob:'].includes(parsed.protocol) || parsed.username || parsed.password) throw new Error();
        video.src = parsed.href;
        video.load();
      } catch {
        status.textContent = 'Enter a site path or a valid video URL.';
      }
    }
    video.addEventListener('loadeddata', () => {
      video.hidden = false;
      if (captureBtn && video.src && !video.src.startsWith('blob:')) captureBtn.hidden = false;
    });
    video.addEventListener('error', () => {
      video.hidden = true;
      if (captureBtn) captureBtn.hidden = true;
      if (video.getAttribute('src')) status.textContent = 'Video preview could not load in this browser (unsupported codec or missing file).';
    });
    function setVideo(value) {
      url.value = value;
      url.dispatchEvent(new Event('input', { bubbles: true }));
      showVideo(value);
    }
    async function maybeAutoPoster() {
      if (fieldName !== 'preview_video_url') return;
      const posterInput = document.getElementById('poster_url');
      if (!posterInput || posterInput.value.trim()) return;
      status.textContent = 'Video attached. Generating poster from frame…';
      video.preload = 'auto';
      if (video.readyState < 2) {
        await new Promise(resolve => {
          const done = () => resolve();
          video.addEventListener('loadeddata', done, { once: true });
          video.addEventListener('canplay', done, { once: true });
          video.addEventListener('error', done, { once: true });
          setTimeout(done, 5000);
        });
      }
      try {
        const ok = await capturePosterFromVideo(video, status);
        if (ok) status.textContent = 'Video attached and poster generated automatically. Preview the card below, then Save or Publish.';
      } catch (err) {
        status.textContent = 'Video attached, but automatic poster failed: ' + err.message;
      }
    }
    async function runVideoUpload(targetFile) {
      if (!targetFile) { status.textContent = 'Choose a video file first.'; return; }
      if (targetFile.size > 8 * 1024 * 1024) {
        status.textContent = 'File exceeds 8 MiB limit. Compress to silent H.264 MP4 (8–15s, ~720p) and retry.';
        return;
      }
      uploadBtn.disabled = true;
      if (retryBtn) retryBtn.hidden = true;
      status.textContent = 'Uploading video…';
      try {
        const saved = await upload(targetFile, alt.value, progress, true);
        lastFailedFile = null;
        file.value = '';
        setVideo('/' + saved.url);
        status.textContent = 'Video uploaded and attached. Save or Publish to apply.';
        await maybeAutoPoster();
      } catch (error) {
        lastFailedFile = targetFile;
        if (retryBtn) retryBtn.hidden = false;
        status.textContent = error.message + ' Previous media and draft fields were preserved.';
      } finally {
        progress.hidden = true;
        uploadBtn.disabled = false;
      }
    }
    file.addEventListener('change', () => {
      const selected = file.files[0];
      if (!selected) return;
      if (selected.size > 8 * 1024 * 1024) {
        status.textContent = selected.name + ' is over 8 MiB. Choose a smaller clip (1–3 MB recommended).';
        return;
      }
      if (blobUrl) URL.revokeObjectURL(blobUrl);
      blobUrl = URL.createObjectURL(selected);
      status.textContent = selected.name + ' selected. Click Upload video to attach.';
      showVideo(blobUrl);
    });
    drop(picker.querySelector('.ad-media-drop'), file, () => file.dispatchEvent(new Event('change')));
    url.addEventListener('change', () => { status.textContent = ''; showVideo(url.value); });
    picker.querySelector('[data-video-library]').addEventListener('click', () => selectMedia(async item => {
      setVideo(item.url);
      status.textContent = 'Video selected from Media Library.';
      await maybeAutoPoster();
    }, 'video'));
    picker.querySelector('[data-video-reset]').addEventListener('click', () => {
      setVideo('');
      status.textContent = 'Video cleared. Save the form to apply.';
    });
    uploadBtn.addEventListener('click', () => runVideoUpload(file.files[0]));
    retryBtn?.addEventListener('click', () => runVideoUpload(lastFailedFile || file.files[0]));
    captureBtn?.addEventListener('click', async () => {
      captureBtn.disabled = true;
      status.textContent = 'Capturing poster frame…';
      try {
        const ok = await capturePosterFromVideo(video, status);
        if (ok) status.textContent = 'Poster updated from current video frame.';
      } catch (err) {
        status.textContent = 'Poster capture failed: ' + err.message;
      } finally {
        captureBtn.disabled = false;
      }
    });
    showVideo(url.value);
  }
  const previewPanel = document.getElementById('ad-template-preview');
  if (previewPanel) {
    const posterImg = previewPanel.querySelector('[data-preview-poster]');
    const previewVid = previewPanel.querySelector('[data-preview-video]');
    const titleEl = previewPanel.querySelector('[data-preview-title]');
    const catEl = previewPanel.querySelector('[data-preview-category]');
    const descEl = previewPanel.querySelector('[data-preview-desc]');
    const demoEl = previewPanel.querySelector('[data-preview-demo]');
    function syncPreview() {
      const title = document.getElementById('title')?.value?.trim() || 'Template title';
      const cat = document.getElementById('category')?.value?.trim() || 'Category';
      const desc = document.getElementById('description')?.value?.trim() || '';
      const poster = document.getElementById('poster_url')?.value?.trim() || document.getElementById('desktop_url')?.value?.trim() || '';
      const vid = document.getElementById('preview_video_url')?.value?.trim() || '';
      const demo = document.getElementById('demo_url')?.value?.trim() || '';
      titleEl.textContent = title;
      catEl.textContent = cat;
      descEl.textContent = desc.slice(0, 140);
      demoEl.textContent = demo ? 'Demo: ' + demo : 'No live demo URL yet (opens detail page)';
      if (poster) { posterImg.src = poster; posterImg.hidden = false; }
      else { posterImg.hidden = true; posterImg.removeAttribute('src'); }
      if (vid) {
        if (previewVid.getAttribute('src') !== vid) previewVid.src = vid;
        previewVid.hidden = false;
        previewVid.play().catch(() => {});
      } else {
        previewVid.pause();
        previewVid.hidden = true;
        previewVid.removeAttribute('src');
      }
    }
    for (const id of ['title', 'category', 'description', 'poster_url', 'desktop_url', 'preview_video_url', 'demo_url']) {
      const el = document.getElementById(id);
      el?.addEventListener('input', syncPreview);
      el?.addEventListener('change', syncPreview);
    }
    syncPreview();
  }
  for (const form of document.querySelectorAll('[data-media-batch]')) {
    const input = form.querySelector('input[type=file]');
    const status = form.querySelector('[data-media-status]');
    const progress = form.querySelector('progress');
    const button = form.querySelector('button[type=submit]');
    input.multiple = true;
    drop(form.querySelector('.ad-media-drop'), input, () => { status.textContent = input.files.length + ' files selected.'; });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (button.disabled || !input.files.length) return;
      const files = [...input.files];
      if (files.length > 20) { status.textContent = 'Choose at most 20 files at a time.'; return; }
      button.disabled = true;
      const failures = [];
      let succeeded = 0;
      for (const file of files) {
        status.textContent = 'Uploading ' + file.name + '…';
        try { await upload(file, form.querySelector('[name=altText]').value, progress, true); succeeded++; }
        catch (error) { failures.push(file.name + ': ' + error.message); }
      }
      progress.hidden = true;
      button.disabled = false;
      status.textContent = succeeded + ' uploaded. ' + failures.join(' ');
      if (!failures.length) location.assign('/admin/media');
      else if (succeeded) status.append(' ', action('Refresh library', () => location.assign('/admin/media')));
    });
  }
  for (const trigger of document.querySelectorAll('[data-copy-media]')) {
    trigger.addEventListener('click', async () => {
      const status = document.querySelector('[data-media-copy-status]');
      const url = new URL(trigger.dataset.copyMedia, location.origin).href;
      try { await navigator.clipboard.writeText(url); status.textContent = 'URL copied.'; }
      catch { status.textContent = url; }
    });
  }
  for (const form of document.querySelectorAll('[data-media-confirm]')) {
    form.addEventListener('submit', event => {
      if (form.dataset.confirmed) return;
      event.preventDefault();
      event.stopPropagation();
      const dialog = document.createElement('dialog');
      dialog.className = 'ad-media-dialog';
      dialog.setAttribute('aria-label', 'Confirm media action');
      const text = document.createElement('p');
      text.textContent = form.dataset.mediaConfirm;
      dialog.append(text, action('Cancel', () => dialog.close()), action('Confirm', () => {
        form.dataset.confirmed = 'true';
        dialog.close();
        form.requestSubmit();
      }));
      dialog.addEventListener('close', () => dialog.remove(), { once: true });
      document.body.append(dialog);
      dialog.showModal();
    });
  }
})();
`;
