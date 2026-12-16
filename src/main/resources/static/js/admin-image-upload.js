(function () {
  var ENDPOINT = '/api/admin/uploads/image';
  var MAX_BYTES = 5 * 1024 * 1024;

  function publicUrl(u) {
    u = (u || '').trim();
    if (!u) return '';
    if (/^https?:\/\//i.test(u) || u.indexOf('//') === 0) return u;
    if (u.charAt(0) === '/') return u;
    return '/' + u.replace(/^\/+/, '');
  }

  function bindWrap(wrap) {
    var input = wrap.querySelector('.ad-img-url-input');
    var btn = wrap.querySelector('.ad-img-upload-btn');
    var file = wrap.querySelector('.ad-img-file-input');
    var previewRow = wrap.querySelector('.ad-img-preview-row');
    var img = wrap.querySelector('.ad-img-preview');
    var msg = wrap.querySelector('.ad-img-upload-msg');
    if (!input || !btn || !file) return;

    function showPreviewFromValue() {
      var v = (input.value || '').trim();
      if (!v) {
        if (previewRow) previewRow.hidden = true;
        if (img) img.removeAttribute('src');
        return;
      }
      if (img && previewRow) {
        img.onerror = function () {
          previewRow.hidden = true;
        };
        img.src = publicUrl(v);
        previewRow.hidden = false;
      }
    }

    input.addEventListener('input', showPreviewFromValue);
    input.addEventListener('change', showPreviewFromValue);
    showPreviewFromValue();

    btn.addEventListener('click', function () {
      file.click();
    });

    file.addEventListener('change', function () {
      var f = file.files && file.files[0];
      file.value = '';
      if (!f) return;
      if (msg) msg.textContent = '';
      var name = (f.name || '').toLowerCase();
      if (!/\.(jpe?g|png|gif|webp)$/.test(name)) {
        if (msg) msg.textContent = 'Please choose a supported image file (.jpg, .jpeg, .png, .webp, .gif).';
        return;
      }
      if (f.size > MAX_BYTES) {
        if (msg) msg.textContent = 'File too large (max 5 MB).';
        return;
      }
      var fd = new FormData();
      fd.append('file', f, f.name);
      if (msg) msg.textContent = 'Uploading…';
      btn.disabled = true;
      var csrf = document.querySelector('meta[name="_csrf"]');
      var csrfHeader = document.querySelector('meta[name="_csrf_header"]');
      var headers = {};
      if (csrf && csrfHeader) headers[csrfHeader.getAttribute('content')] = csrf.getAttribute('content');
      fetch(ENDPOINT, { method: 'POST', body: fd, credentials: 'same-origin', headers: headers })
        .then(function (r) {
          return r.text().then(function (t) {
            var j = {};
            if (t) {
              try {
                j = JSON.parse(t);
              } catch (e) {
                j = { error: t || r.statusText };
              }
            }
            return { ok: r.ok, j: j };
          });
        })
        .then(function (x) {
          btn.disabled = false;
          if (!x.ok) {
            if (msg) msg.textContent = (x.j && x.j.error) ? x.j.error : 'Upload failed.';
            return;
          }
          if (x.j && x.j.url) {
            input.value = x.j.url;
            input.dispatchEvent(new Event('input', { bubbles: true }));
            input.dispatchEvent(new Event('change', { bubbles: true }));
            if (msg) msg.textContent = 'Uploaded.';
            setTimeout(function () {
              if (msg && msg.textContent === 'Uploaded.') msg.textContent = '';
            }, 2200);
          }
        })
        .catch(function () {
          btn.disabled = false;
          if (msg) msg.textContent = 'Network error.';
        });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('[data-admin-img-upload]').forEach(bindWrap);
  });
})();
