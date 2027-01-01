import { Hono, type Context } from 'hono';
import { query, rows, type Row } from '../db/repository';
import { safeUrl } from '../security';
import { isProductionOrigin, safeJsonLd } from '../services/document-metadata';
import { publicList, resolvedSettings } from '../services/public-content';
import { escapeHtml as e, language } from '../services/sections';
import { templateSlugPattern } from '../services/template-inquiry';
import { publicMediaUrl } from '../storage/media-library';
import type { AppEnv, Bindings } from '../types';

export const templates = new Hono<AppEnv>();
const published = "publication_status = 'PUBLISHED'";
const pageSize = 12;

function localize(row: Row, field: string, ja: boolean) {
  return (ja && row[field + '_ja']) || row[field] || '';
}

function image(value: unknown, alt: string) {
  const url = publicMediaUrl(value);
  return url ? `<img src="${e(url)}" alt="${e(alt)}" loading="lazy" decoding="async">` : '';
}

export function resolveDemoUrl(value: unknown, env?: Bindings) {
  const url = safeUrl(value);
  if (!url) return '';
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:') return '';
    if (env?.APP_ENV === 'local' && env.DEMO_ORIGIN && parsed.hostname === 'demo.ttsoftware.tech') {
      const override = new URL(env.DEMO_ORIGIN);
      parsed.protocol = override.protocol;
      parsed.host = override.host;
      return parsed.href;
    }
    return url;
  } catch {
    return '';
  }
}

function demoLink(value: unknown, ja: boolean, env?: Bindings) {
  const url = resolveDemoUrl(value, env);
  return url ?
    `<a class="secondary" href="${e(url)}" target="_blank" rel="noopener noreferrer">${ja ? 'ライブデモ ↗' : 'Live demo ↗'}</a>` : '';
}

function expandLink(value: unknown, ja: boolean) {
  const url = publicMediaUrl(value);
  return url ? `<a href="${e(url)}" target="_blank" rel="noopener">${ja ? '画像を拡大（新しいタブ）' : 'Expand image (new tab)'}</a>` : '';
}

function preview(
  poster: unknown,
  video: unknown,
  alt: string,
  ja: boolean,
  linkHref?: string,
  isExternal = false,
  mobileVideo?: unknown,
) {
  const source = publicMediaUrl(video);
  const mobileSource = publicMediaUrl(mobileVideo);
  const posterImg = image(poster, alt) ||
    `<div class="preview-fallback" aria-hidden="true"><span>${e(alt)}</span></div>`;
  const mediaMarkup = `${posterImg}${source ? `<video muted playsinline loop preload="none" aria-hidden="true" data-source="${e(source)}"${mobileSource ? ` data-source-mobile="${e(mobileSource)}"` : ''}></video>` : ''}`;
  const wrappedMedia = linkHref
    ? `<a class="preview-link" href="${e(linkHref)}"${isExternal ? ' target="_blank" rel="noopener noreferrer"' : ''} aria-label="${e((isExternal ? (ja ? 'ライブデモを開く: ' : 'Open live demo: ') : (ja ? 'テンプレートを見る: ' : 'Open template: ')) + alt)}">${mediaMarkup}</a>`
    : mediaMarkup;
  const toggle = source
    ? `<button type="button" class="motion-toggle" hidden data-play="${ja ? 'プレビューを再生' : 'Play preview'}"
      data-pause="${ja ? 'プレビューを停止' : 'Pause preview'}" aria-pressed="false">${ja ? 'プレビューを再生' : 'Play preview'}</button>`
    : '';
  return `<div class="preview"><div class="browser-bar" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="preview-screen">${wrappedMedia}${toggle}</div></div>`;
}

function card(row: Row, ja: boolean, locale: string, env: Bindings, featured = false) {
  const title = String(localize(row, 'title', ja));
  const category = e(localize(row, 'category', ja));
  const description = e(localize(row, 'description', ja));
  const tags = String(localize(row, 'features', ja)).split(/\r?\n/).filter(Boolean).slice(0, 3);
  const detailHref = `/templates/${e(row.slug)}${locale}`;
  const demoHref = resolveDemoUrl(row.demo_url, env);
  const primaryHref = demoHref || detailHref;
  const isExternal = Boolean(demoHref);
  const titleLink = `<a href="${e(primaryHref)}"${isExternal ? ' target="_blank" rel="noopener noreferrer"' : ''}>${e(title)}</a>`;
  return `<article class="card${featured ? ' hero-feature' : ''}">
    ${preview(row.poster_url || row.desktop_url, row.preview_video_url, title, ja, primaryHref, isExternal, row.mobile_video_url)}
    <div class="card-body"><p class="eyebrow">${row.featured ? (ja ? 'おすすめ / ' : 'Featured / ') : ''}${category}</p>
    <h${featured ? 2 : 3} class="card-title">${titleLink}</h${featured ? 2 : 3}><p class="card-desc">${description}</p>
    ${tags.length ? `<ul class="tags">${tags.map(tag => `<li>${e(tag)}</li>`).join('')}</ul>` : ''}
    <div class="actions"><a class="button" aria-label="${e((ja ? '詳細を見る: ' : 'View details: ') + title)}"
      href="${detailHref}">${ja ? '詳細を見る' : 'View details'} ↗</a>
    <a class="secondary" href="/contact.html${locale}&amp;template=${e(row.slug)}">${ja ? 'このデザインを相談' : 'Request this design'}</a>
    ${demoLink(row.demo_url, ja, env)}</div></div></article>`;
}

async function document(c: Context<AppEnv>, title: string, description: string, path: string, ja: boolean, content: string, poster?: unknown) {
  const base = 'https://ttsoftware.tech' + path;
  const canonical = base + (ja ? '?lang=ja' : '');
  const locale = ja ? '?lang=ja' : '?lang=en';
  const lang = ja ? 'ja' : 'en';
  const nonce = c.get('nonce');
  const [nav, off, settings] = await Promise.all([
    publicList(c.env.DB, 'navbar').catch(() => []),
    rows(c.env.DB, 'SELECT menu_slot FROM navbar_items WHERE active = 0 AND parent_id IS NULL').catch(() => []),
    resolvedSettings(c.env.DB).catch(() => ({})),
  ]);
  const disabledSlots = off.map(row => row.menu_slot).filter(slot => slot && !nav.some(item => item.menuSlot === slot));
  const shell = safeJsonLd({ lang, navbar: nav, disabledSlots, settings });
  const imageUrl = new URL(publicMediaUrl(poster) || '/wp-content/uploads/2026/03/logo2.png', base).href;
  return `<!doctype html>
<html lang="${lang}" data-lang="${lang}" data-tt-lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(title)} | Tech Titans Software</title>
<meta name="description" content="${e(description)}">
<link rel="canonical" href="${e(canonical)}">
<link rel="alternate" hreflang="en" href="${e(base)}">
<link rel="alternate" hreflang="ja" href="${e(base)}?lang=ja">
<link rel="alternate" hreflang="x-default" href="${e(base)}">
<meta property="og:title" content="${e(title)} | Tech Titans Software">
<meta property="og:description" content="${e(description)}">
<meta property="og:url" content="${e(canonical)}">
${isProductionOrigin(c.env.APP_ORIGIN) ? '' : '<meta name="robots" content="noindex,nofollow">'}
<meta property="og:type" content="website">
<meta property="og:image" content="${e(imageUrl)}">
<meta property="og:locale" content="${ja ? 'ja_JP' : 'en_GB'}">
<script nonce="${nonce}">window.TT_PUBLIC=${shell}</script>
<script src="/js/tt-boot.js"></script>
<script nonce="${nonce}" type="application/ld+json">${safeJsonLd({
  '@context': 'https://schema.org', '@type': 'WebPage', name: title, description, url: canonical, inLanguage: lang,
})}</script>
<base href="/">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&amp;family=Noto+Sans+JP:wght@400;500;600;700&amp;family=Plus+Jakarta+Sans:wght@600;700;800&amp;display=swap">
<link rel="stylesheet" href="/tt-shell.css">
<link rel="stylesheet" href="/tt-mobile.css" media="(max-width: 900px)">
<link rel="stylesheet" href="/tt-icons.css">
<link rel="stylesheet" href="/templates.css">
</head>
<body>
<a class="catalogue-skip" href="${e(path + locale)}#template-main">${ja ? '本文へ移動' : 'Skip to main content'}</a>
<header id="tt-shared-header" class="frame site-header"><a href="/${locale}">Tech Titans Software</a>
<nav aria-label="${ja ? 'メインナビゲーション' : 'Main navigation'}">
<a href="/solutions.html${locale}">${ja ? 'サービス' : 'Solutions'}</a>
<a href="/templates${locale}" aria-current="page">${ja ? 'テンプレート' : 'Templates'}</a>
<a href="/contact.html${locale}">${ja ? 'お問い合わせ' : 'Contact'}</a>
<a href="${e(path)}${ja ? '?lang=en' : '?lang=ja'}" lang="${ja ? 'en' : 'ja'}">${ja ? 'English' : '日本語'}</a>
</nav></header>
<main class="frame" id="template-main" tabindex="-1">${content}</main>
<footer id="tt-shared-footer"></footer>
<script src="/js/tt-shell.js"></script>
<script src="/js/tt-templates.js"></script>
<script type="module" src="/i18n.js"></script>
</body></html>`;
}

templates.get('/templates', async c => {
  c.header('Vary', 'Cookie, Accept-Language');
  c.header('Cache-Control', 'no-store');
  const ja = language(c.req.raw) === 'ja';
  const title = ja ? 'ウェブサイトテンプレート' : 'Website templates';
  const intro = ja ? '事業に合うウェブサイトデザインを探しましょう。' : 'Explore website designs for your business.';
  const term = (c.req.query('q') || '').trim().slice(0, 100);
  const category = (c.req.query('category') || '').trim().slice(0, 120);
  const page = Math.max(1, Math.min(10000, Number.parseInt(c.req.query('page') || '', 10) || 1));
  const filters = [published];
  const values: (string | number)[] = [];
  if (term) {
    const searchable = ['title', 'title_ja', 'description', 'description_ja', 'category', 'category_ja'];
    filters.push('(' + searchable.map(field => `instr(lower(${field}), lower(?)) > 0`).join(' OR ') + ')');
    values.push(...searchable.map(() => term));
  }
  if (category) {
    filters.push('category = ?');
    values.push(category);
  }

  const results = await c.env.DB.batch<Row>([
    query(c.env.DB, `SELECT slug, title, title_ja, category, category_ja, poster_url, desktop_url, featured, description, description_ja,
      preview_video_url, mobile_video_url, demo_url, features, features_ja, COUNT(*) OVER() AS total
      FROM website_templates WHERE ${filters.join(' AND ')}
      ORDER BY featured DESC, display_order, id LIMIT ? OFFSET ?`, [...values, pageSize + 1, (page - 1) * pageSize]),
    query(c.env.DB, `SELECT category, MIN(category_ja) AS category_ja FROM website_templates
      WHERE ${published} GROUP BY category ORDER BY category`),
    query(c.env.DB, `SELECT * FROM website_templates WHERE ${published} AND featured = 1 ORDER BY display_order, id LIMIT 1`),
  ]).catch(() => null);
  if (!results) {
    const error = ja ? 'テンプレートを読み込めませんでした。しばらくしてからお試しください。' : 'Templates are temporarily unavailable. Please try again shortly.';
    return c.html(await document(c, title, intro, '/templates', ja, `<h1>${title}</h1><p role="status">${error}</p>`), 503);
  }

  const [catalogue, categories, featured] = results;
  const records = catalogue?.results ?? [];
  const locale = ja ? '?lang=ja' : '?lang=en';
  const categoryList = categories?.results ?? [];
  const options = categoryList.map(row => `<option value="${e(row.category)}"${row.category === category ? ' selected' : ''}>${e(localize(row, 'category', ja))}</option>`).join('');
  const cards = records.slice(0, pageSize).map(row => card(row, ja, locale, c.env)).join('');
  const feature = featured?.results[0];
  const featureCard = feature ? card(feature, ja, locale, c.env, true) : '';
  const count = Number(records[0]?.total ?? 0);
  function pageLink(number: number, label: string) {
    const params = new URLSearchParams();
    params.set('lang', ja ? 'ja' : 'en');
    if (term) params.set('q', term);
    if (category) params.set('category', category);
    params.set('page', String(number));
    return `<a href="/templates?${e(params.toString())}">${label}</a>`;
  }
  const empty = ja ? '条件に合うテンプレートはありません。' : 'No templates match. Try another search or category.';
  return c.html(await document(c, title, intro, '/templates', ja, `<section class="catalogue-hero">
<div><p class="eyebrow">Tech Titans / ${ja ? 'テンプレート' : 'Templates'}</p>
<h1>${title}</h1><p>${ja ? 'お好みのデザインを選び、あなたの事業に合わせてカスタマイズできます。' : 'Choose a design you like. We’ll tailor it to your business.'}</p>
<a class="button" href="/templates${locale}#catalogue">${ja ? 'デザインを見る' : 'Browse designs'} ↓</a></div>
${featureCard}</section>
<section id="catalogue"><div class="section-heading"><h2>${ja ? 'デザインを探す' : 'Explore designs'}</h2>
<button type="button" id="catalogue-motion" hidden aria-pressed="false"
  data-pause="${ja ? '自動再生を停止' : 'Pause autoplay'}"
  data-resume="${ja ? '自動再生を再開' : 'Resume autoplay'}">${ja ? '自動再生を停止' : 'Pause autoplay'}</button></div>
<form id="template-filters" action="/templates" method="get">
<input type="hidden" name="lang" value="${ja ? 'ja' : 'en'}">
<label>${ja ? 'テンプレートを検索' : 'Search templates'} <input type="search" name="q" maxlength="100" value="${e(term)}" placeholder="${ja ? 'キーワードを入力…' : 'Search designs…'}"></label>
<label>${ja ? 'カテゴリー' : 'Category'} <select name="category"><option value="">${ja ? 'すべて' : 'All categories'}</option>${options}</select></label>
<button type="submit">${ja ? '検索' : 'Search'}</button>
</form>
<div id="template-results"><div class="results-meta"><p role="status">${ja ? `${count} 件` : `${count} ${count === 1 ? 'design' : 'designs'}`}</p>
${term || category ? `<a class="clear-filters" href="/templates${locale}#catalogue">${ja ? '絞り込みを解除' : 'Clear filters'}</a>` : ''}</div>
${cards ? `<section class="cards" aria-label="${title}">${cards}</section>` : `<div class="empty"><p>${empty}</p><a href="/contact.html${locale}">${ja ? 'デザインをご相談ください' : 'Talk to us about your design'}</a></div>`}
<nav class="pager" aria-label="${ja ? 'ページ移動' : 'Catalogue pages'}">${page > 1 ? pageLink(page - 1, ja ? '前へ' : 'Previous') : ''}
${records.length > pageSize && page < 10000 ? pageLink(page + 1, ja ? '次へ' : 'Next') : ''}</nav></div></section>`));
});

templates.get('/templates/:slug', async c => {
  c.header('Vary', 'Cookie, Accept-Language');
  c.header('Cache-Control', 'no-store');
  const ja = language(c.req.raw) === 'ja';
  const slug = c.req.param('slug');
  if (slug.length > 80 || !templateSlugPattern.test(slug)) return c.notFound();
  const row = await query(c.env.DB, `SELECT * FROM website_templates WHERE slug = ? AND ${published}`, [slug]).first<Row>();
  const locale = ja ? '?lang=ja' : '?lang=en';
  const back = `<a href="/templates${locale}">${ja ? 'テンプレート一覧' : 'Back to templates'}</a>`;
  if (!row) {
    const title = ja ? 'テンプレートが見つかりません' : 'Template not found';
    return c.html(await document(c, title, title, '/templates', ja, `<h1>${title}</h1>${back}`), 404);
  }
  const title = String(localize(row, 'title', ja));
  const description = String(localize(row, 'description', ja));
  const desktopLabel = ja ? 'デスクトッププレビュー' : 'Desktop preview';
  const mobileLabel = ja ? 'モバイルプレビュー' : 'Mobile preview';
  const desktop = preview(row.desktop_url || row.poster_url, row.preview_video_url, desktopLabel, ja);
  const mobile = row.mobile_url || row.mobile_video_url ? preview(row.mobile_url || row.poster_url, row.mobile_video_url || row.preview_video_url, mobileLabel, ja) : '';
  const related = await rows(c.env.DB, `SELECT * FROM website_templates WHERE ${published}
    AND category = ? AND slug != ? ORDER BY featured DESC, display_order, id LIMIT 3`, [row.category, slug]);
  const sections = [
    ['overview', ja ? '概要' : 'Overview'],
    ['business_types', ja ? '対象の業種' : 'Suitable businesses'],
    ['included_pages', ja ? '含まれるページ' : 'Included pages'],
    ['features', ja ? '主な機能' : 'Key features'],
    ['customization', ja ? 'カスタマイズ' : 'Customization'],
  ].map(([field, label]) => {
    const copy = localize(row, field!, ja);
    return copy ? `<section><h2>${label}</h2><p class="description">${e(copy)}</p></section>` : '';
  }).join('');
  const screenshots = [1, 2, 3].map(number => {
    const value = row['screenshot_' + number + '_image_url'];
    const picture = image(value, (ja ? 'スクリーンショット ' : 'Screenshot ') + number);
    return picture ? `<figure>${picture}<figcaption>${expandLink(value, ja)}</figcaption></figure>` : '';
  }).join('');
  const seoTitle = String(localize(row, 'seo_title', ja) || title);
  const seoDescription = String(localize(row, 'seo_description', ja) || description);
  return c.html(await document(c, seoTitle, seoDescription, '/templates/' + slug, ja, `<nav aria-label="${ja ? 'パンくずリスト' : 'Breadcrumb'}">${back}</nav>
<p class="eyebrow">${e(localize(row, 'category', ja))}</p><h1>${e(title)}</h1><p class="description">${e(description)}</p>
<div class="detail-layout"><div>
${mobile ? `<div class="device-actions" hidden><button type="button" data-device="desktop-preview" aria-controls="desktop-preview" aria-pressed="true">${desktopLabel}</button>
<button type="button" data-device="mobile-preview" aria-controls="mobile-preview" aria-pressed="false">${mobileLabel}</button></div>` : ''}
<figure id="desktop-preview">${desktop}<figcaption>${expandLink(row.desktop_url || row.poster_url, ja)}</figcaption></figure>
${mobile ? `<figure id="mobile-preview">${mobile}<figcaption>${expandLink(row.mobile_url, ja)}</figcaption></figure>` : ''}
</div><div class="detail-info"><div class="actions">
<a class="button" href="/contact.html${locale}&amp;template=${e(slug)}">${ja ? 'このテンプレートを相談する' : 'Request this template'}</a>
${demoLink(row.demo_url, ja, c.env)}</div>${sections}</div></div>
${screenshots ? `<section class="related"><h2>${ja ? 'スクリーンショット' : 'Screenshots'}</h2><div class="cards screenshot-gallery">${screenshots}</div></section>` : ''}
${related.length ? `<section class="related"><h2>${ja ? '関連テンプレート' : 'Related templates'}</h2><div class="cards">${related.map(item => card(item, ja, locale, c.env)).join('')}</div></section>` : ''}`, row.poster_url || row.desktop_url));
});

export async function publishedTemplatePaths(db: D1Database) {
  const records = await rows(db, `SELECT slug FROM website_templates WHERE ${published} ORDER BY slug`);
  return records.map(record => '/templates/' + record.slug);
}
