import { rows } from '../db/repository';
import { safeUrl } from '../security';
import { cachedQuery } from './cache';

const editable = ['title', 'description', 'keywords', 'og_image'];
const PRODUCTION_ORIGIN = 'https://ttsoftware.tech';

export function isProductionOrigin(appOrigin?: string) {
  return appOrigin === PRODUCTION_ORIGIN;
}

export async function documentMetadata(
  request: Request,
  assets: Fetcher,
  db: D1Database,
  page: string,
  appOrigin?: string,
) {
  const isProd = isProductionOrigin(appOrigin);
  const settings = await cachedQuery(db, 'seo:all', 30_000, async () => {
    const keys = editable.flatMap(field => ['seo_' + page + '_' + field, 'seo_' + field]);
    const allSeoKeys = ['Home', 'About', 'Contact', 'Services', 'Projects', 'Solutions', 'Process', 'Privacy-Policy', 'Cookie-Policy', 'Terms-And-Conditions']
      .flatMap(p => editable.map(f => 'seo_' + p.toLowerCase() + '_' + f))
      .concat(editable.map(f => 'seo_' + f));
    const uniqueKeys = [...new Set([...keys, ...allSeoKeys])];
    const found = await rows(db, 'SELECT setting_key, setting_value FROM site_settings WHERE setting_key IN (' +
      uniqueKeys.map(() => '?').join(', ') + ')', uniqueKeys).catch(() => []);
    return new Map(found.map(row => [row.setting_key, String(row.setting_value ?? '').trim()]));
  });
  const setting = (field: string) => settings.get('seo_' + page + '_' + field) || settings.get('seo_' + field);
  const hasSeoOverrides = editable.some(field => setting(field));

  if (!hasSeoOverrides && isProd) return assets.fetch(request);

  const headers = new Headers(request.headers);
  for (const name of ['If-None-Match', 'If-Modified-Since', 'Range']) headers.delete(name);
  const response = await assets.fetch(new Request(request, { headers }));
  if (!response.ok || !response.body || !response.headers.get('Content-Type')?.includes('text/html')) return response;

  const rewriter = new HTMLRewriter();
  if (!isProd) {
    let sawRobotsMeta = false;
    rewriter.on('meta[name="robots"]', {
      element(el) {
        sawRobotsMeta = true;
        el.setAttribute('content', 'noindex, nofollow');
      },
    });
    rewriter.on('head', {
      element(el) {
        if (!sawRobotsMeta) el.append('<meta name="robots" content="noindex, nofollow" />', { html: true });
      },
    });
  }
  if (setting('title')) rewriter.on('title', {
    element(el) { el.setAttribute('data-tt-cms-seo', ''); el.setInnerContent(setting('title')!); },
  });
  for (const [field, selector] of [
    ['title', 'meta[property="og:title"], meta[name="twitter:title"]'],
    ['description', 'meta[name="description"], meta[property="og:description"], meta[name="twitter:description"]'],
    ['keywords', 'meta[name="keywords"]'],
    ['og_image', 'meta[property="og:image"], meta[name="twitter:image"]'],
  ] as const) {
    const value = field === 'og_image' ? safeUrl(setting(field), { relative: true }) : setting(field);
    if (value && selector) rewriter.on(selector, {
      element(el) { el.setAttribute('data-tt-cms-seo', ''); el.setAttribute('content', value); },
    });
  }
  const rewritten = rewriter.transform(response);
  for (const validator of ['Content-Length', 'ETag', 'Last-Modified']) rewritten.headers.delete(validator);
  // A document edit can precede an asset deployment; the original static validator cannot represent it.
  rewritten.headers.set('Cache-Control', 'no-store');
  if (!isProd) rewritten.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return rewritten;
}
