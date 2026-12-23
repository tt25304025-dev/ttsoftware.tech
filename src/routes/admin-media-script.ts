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
  function selectMedia(onSelect) {
    const dialog = document.createElement('dialog');
    dialog.className = 'ad-media-dialog';
    dialog.setAttribute('aria-label', 'Choose an image from the Media Library');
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
      status.textContent = 'Loading images…';
      results.replaceChildren();
      previous.disabled = next.disabled = true;
      try {
        const response = await fetch('/api/admin/media?' + new URLSearchParams({ q: search.value, page, images: '1' }));
        if (!response.ok) throw new Error('Could not load the Media Library.');
        const data = await response.json();
        if (current !== version || !dialog.open) return;
        for (const item of data.records) {
          const row = document.createElement('div');
          const image = document.createElement('img');
          image.loading = 'lazy';
          image.src = item.url;
          image.alt = item.alt_text || '';
          row.append(image, action(item.title || item.original_name, () => {
            dialog.close();
            onSelect(item);
          }));
          results.append(row);
        }
        previous.disabled = page <= 1;
        next.disabled = !data.next;
        status.textContent = data.records.length ? 'Page ' + page : 'No matching images.';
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
