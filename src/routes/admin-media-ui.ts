import { html } from 'hono/html';
import { type listMedia } from '../storage/media-library';

export const imageAccept = 'image/jpeg,image/png,image/webp';

export function mediaLibrary(library: Awaited<ReturnType<typeof listMedia>>, storageAvailable: boolean) {
  const { records, q, type, sort, page, mode, next } = library;
  const href = (p: number) => '/admin/media?' + new URLSearchParams({ page: String(p), q, type, sort, status: mode });
  return html`
    <div class="ad-card">
      <form class="ad-form" method="post" enctype="multipart/form-data" action="/admin/media/upload" data-media-batch>
        <div class="form-group ad-media-drop"><label for="file">Upload from this computer</label>
          <input id="file" name="file" type="file" accept="${imageAccept},video/mp4,video/webm,video/quicktime" required>
          <small>Drop files here or browse. Each file may be up to 8 MiB.</small></div>
        <div class="form-group"><label for="altText">Alt text for this upload</label><input id="altText" name="altText" maxlength="300"></div>
        <button type="submit" class="btn btn-primary" ${storageAvailable ? '' : 'disabled'}>Upload</button>
        <progress max="100" value="0" hidden></progress><p role="status" data-media-status></p>
      </form>
      ${storageAvailable ? '' : html`<p role="status">Media storage is unavailable in this environment.</p>`}
    </div>
    <form class="ad-card ad-filters" method="get" action="/admin/media">
      <label>Filename or title <input type="search" name="q" maxlength="100" value="${q}"></label>
      <label>Type <select name="type">
        ${['', 'image/png','image/jpeg','image/webp','image/gif','video/mp4','video/webm','video/quicktime'].map(value =>
          html`<option value="${value}" ${value === type ? 'selected' : ''}>${value || 'All types'}</option>`)}
      </select></label>
      <label>Sort <select name="sort">
        <option value="newest" ${sort === 'newest' ? 'selected' : ''}>Newest</option>
        <option value="oldest" ${sort === 'oldest' ? 'selected' : ''}>Oldest</option>
        <option value="size" ${sort === 'size' ? 'selected' : ''}>Largest</option>
      </select></label>
      <label>Status <select name="status">
        <option value="active" ${mode === 'active' ? 'selected' : ''}>Active</option>
        <option value="archived" ${mode === 'archived' ? 'selected' : ''}>Deleted (recoverable)</option>
      </select></label>
      <button class="btn btn-outline">Apply filters</button>
    </form>
    <div class="ad-media-grid">
    ${records.length ? records.map(item => html`<article class="ad-card ad-media-card">
      ${mode === 'active' && item.url && String(item.mime_type).startsWith('image/')
        ? html`<a href="${item.url}" target="_blank" rel="noopener"><img loading="lazy" decoding="async" alt="${item.alt_text || item.original_name}" src="${item.url}"></a>` : ''}
      <h2><a href="/admin/media/${item.id}">${item.title || item.original_name}</a></h2>
      <p>${item.mime_type} · ${Math.ceil(Number(item.file_size) / 1024)} KiB
        ${item.width && item.height ? html` · ${item.width} × ${item.height}` : ''}</p>
      <p>${item.uploaded_at ?? 'Upload date unavailable'}</p>
      ${mode === 'active' && item.url ? html`<button type="button" class="btn btn-outline" data-copy-media="${item.url}">Copy URL</button>
        <form method="post" action="/admin/media/delete/${item.id}" data-media-confirm="Delete unused media? You can restore it from the deleted list.">
        <button class="btn btn-outline">Delete</button></form>` : ''}
    </article>`) : html`<p>No uploaded media files yet.</p>`}
    </div><p role="status" data-media-copy-status></p>
    <nav aria-label="Media pages">
      ${page > 1 ? html`<a href="${href(page - 1)}">Previous</a>` : ''}
      <span>Page ${page}</span>
      ${next ? html`<a href="${href(page + 1)}">Next</a>` : ''}
    </nav>`;
}

export const mediaStyle = `
.ad-media-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,220px),1fr));gap:1rem}
.ad-media-card{min-width:0;overflow-wrap:anywhere}
.ad-media-card img{width:100%;aspect-ratio:4/3;object-fit:contain;background:#101827}
.ad-media-card h2{font-size:1.1rem}
.ad-media-card form{margin-top:.5rem}
.ad-media-tools{display:flex;flex-wrap:wrap;align-items:center;gap:.45rem}
.ad-media-drop{border:1px dashed currentColor;border-radius:.5rem;padding:.75rem}
.ad-media-dialog{width:min(52rem,calc(100% - 2rem));max-height:85vh;border:1px solid #637492;
  border-radius:.7rem;background:#121b2c;color:#f3f6fc;padding:1rem}
.ad-media-dialog::backdrop{background:rgba(0,0,0,.65)}
.ad-media-dialog img{max-height:10rem}
.ad-media-dialog button:focus-visible,.ad-media-tools button:focus-visible{outline:2px solid #38bdf8;outline-offset:2px}
[data-media-picker] progress,[data-media-batch] progress{width:100%}
`;
