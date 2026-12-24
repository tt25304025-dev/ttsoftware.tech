import { safeUrl } from '../security';
import { normalizeWhatsAppNumber } from './public-content';
import { language, pageData, renderSections } from './sections';
import { templateInquiry } from './template-inquiry';
import { homeBackgroundCss } from './image-settings';
import { localizeStatic } from './static-i18n';

const PRODUCTION_ORIGIN = 'https://ttsoftware.tech';
const DEFAULT_OG_IMAGE = `${PRODUCTION_ORIGIN}/wp-content/uploads/2026/03/logo2.png`;

const PAGE_DEFAULTS: Record<string, { title: string; description: string; breadcrumb?: string; schemaType?: string }> = {
  home: {
    title: 'Tech Titans Software — Modern Software Solutions',
    description: 'Modern software solutions connecting innovation between Japan and Sri Lanka. Tech Titans Software builds secure, scalable systems for businesses.',
  },
  solutions: {
    title: 'Solutions | Tech Titans Software',
    description: 'Custom software, web and mobile applications, business systems, AI automation, and digital solutions for business growth.',
    breadcrumb: 'Solutions',
  },
  process: {
    title: 'Our Development Process | Tech Titans Software',
    description: 'Explore our structured software development process from discovery and design to engineering, testing, launch, and support.',
    breadcrumb: 'Process',
    schemaType: 'WebPage',
  },
  about: {
    title: 'About Tech Titans | Japanese Precision. Sri Lankan Creativity.',
    description: 'Tech Titans Software connects Japan and Sri Lanka to build reliable, scalable digital systems and custom software for global businesses.',
    breadcrumb: 'About',
    schemaType: 'AboutPage',
  },
  contact: {
    title: 'Contact Us | Tech Titans Software',
    description: 'Start a conversation with Tech Titans Software about custom web applications, business systems, AI automation, or digital solutions.',
    breadcrumb: 'Contact',
    schemaType: 'ContactPage',
  },
  'privacy-policy': {
    title: 'Privacy Policy | Tech Titans Software',
    description: 'Privacy Policy for Tech Titans Software explaining how personal information is collected, used, and protected.',
    breadcrumb: 'Privacy Policy',
    schemaType: 'WebPage',
  },
  'cookie-policy': {
    title: 'Cookie Policy | Tech Titans Software',
    description: 'Cookie Policy for Tech Titans Software detailing essential storage and analytics preferences.',
    breadcrumb: 'Cookie Policy',
    schemaType: 'WebPage',
  },
  'terms-and-conditions': {
    title: 'Terms and Conditions | Tech Titans Software',
    description: 'Terms and Conditions governing the use of the Tech Titans Software website and digital services.',
    breadcrumb: 'Terms and Conditions',
    schemaType: 'WebPage',
  },
};

export function isProductionOrigin(appOrigin?: string) {
  return appOrigin === PRODUCTION_ORIGIN;
}

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function safeJsonLd(data: unknown) {
  return JSON.stringify(data).replaceAll('<', '\\u003c');
}

function buildPageSchema(page: string, canonicalUrl: string, title: string, description: string, lang: string) {
  const meta = PAGE_DEFAULTS[page];
  if (!meta?.breadcrumb) return null;

  const breadcrumb = {
    '@type': 'BreadcrumbList',
    '@id': `${canonicalUrl}#breadcrumb`,
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: lang === 'ja' ? 'ホーム' : 'Home', item: `${PRODUCTION_ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: lang === 'ja' ? jaPages[page]![0] : meta.breadcrumb, item: canonicalUrl },
    ],
  };

  if (page === 'solutions') {
    return { '@context': 'https://schema.org', ...breadcrumb };
  }

  const org = {
    '@type': 'Organization',
    '@id': `${PRODUCTION_ORIGIN}/#organization`,
    name: 'Tech Titans Software',
    url: `${PRODUCTION_ORIGIN}/`,
    logo: { '@type': 'ImageObject', url: DEFAULT_OG_IMAGE, width: 512, height: 512 },
    ...(page === 'contact'
      ? {
          contactPoint: {
            '@type': 'ContactPoint',
            contactType: 'Customer Service',
            areaServed: ['JP', 'LK'],
            availableLanguage: ['English', 'Japanese'],
          },
        }
      : {}),
  };

  const webPage = {
    '@type': meta.schemaType ?? 'WebPage',
    '@id': `${canonicalUrl}#webpage`,
    url: canonicalUrl,
    name: title,
    description,
    isPartOf: { '@id': `${PRODUCTION_ORIGIN}/#website` },
    about: { '@id': `${PRODUCTION_ORIGIN}/#organization` },
    breadcrumb: { '@id': `${canonicalUrl}#breadcrumb` },
    inLanguage: lang,
  };

  return {
    '@context': 'https://schema.org',
    '@graph': [webPage, breadcrumb, ...(page === 'about' || page === 'contact' ? [org] : [])],
  };
}

function buildFaq(item: Record<string, unknown>, index: number, home: boolean, lang: string) {
  function copy(key: string) {
    const en = escapeHtml(String(item[key] ?? ''));
    const ja = item[key+'Ja'] ? escapeHtml(String(item[key+'Ja'])) : en;
    return `<span style="white-space:pre-line" data-en="${en}" data-ja="${ja}">${lang === 'ja' ? ja : en}</span>`;
  }
  const q = copy('question'), a = copy('answer');
  if (!home) return `<div class="tt-faq-item" data-faq-id="${Number(item.id)}">
    <button class="tt-faq-q" type="button" aria-controls="answer-${index}" aria-expanded="false">${q}<span class="tt-faq-icon" aria-hidden="true">+</span></button>
    <div class="tt-faq-a" id="answer-${index}"><p>${a}</p></div></div>`;
  const panelId = `panel-accordion-dmjelm-${index}`;
  const btnId = `accordion-dmjelm-${index}`;
  return (
    `<li class="accordion-item" data-faq-id="${Number(item.id) || index}">` +
      `<div class="accordion-title-wrapper" aria-controls="${panelId}" aria-expanded="false" id="${btnId}" role="button" tabindex="0">` +
        `<div class="accordion-title icon-left">` +
          `<h3 class="title">${q}</h3>` +
          `<svg class="tt-icon tt-icon--20 tt-faq-chevron" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" focusable="false"><use href="/assets/icons/carbon/sprite.svg#carbon-chevron-down"></use></svg>` +
        `</div>` +
      `</div>` +
      `<div class="accordion-content-wrapper" role="region" aria-labelledby="${btnId}" id="${panelId}">` +
        `<p>${a}</p>` +
      `</div>` +
    `</li>`
  );
}

function buildHomeFaqSchema(faqs: Record<string, unknown>[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(item => ({
      '@type': 'Question',
      name: String(item.question ?? ''),
      acceptedAnswer: {
        '@type': 'Answer',
        text: String(item.answer ?? ''),
      },
    })),
  };
}

const jaPages: Record<string,[string,string]> = {
  home: ['ソフトウェア開発','日本とスリランカを拠点に、業務システムやウェブ・モバイルアプリを開発します。'],
  about: ['私たちについて','Tech Titans Software のチームと開発への取り組みをご紹介します。'],
  contact: ['お問い合わせ','システム開発や業務改善のご相談はこちらからお寄せください。'],
  process: ['開発の流れ','要件の整理から設計、開発、テスト、公開、運用支援までの流れをご紹介します。'],
  solutions: ['サービスと開発実績','ウェブ・モバイルアプリ、業務システム、AI活用などのサービスと開発実績をご紹介します。'],
  'privacy-policy': ['プライバシーポリシー','個人情報の取得、利用および管理についてご説明します。'],
  'terms-and-conditions': ['利用規約','本ウェブサイトのご利用条件をご確認ください。'],
  'cookie-policy': ['Cookieポリシー','Cookieとアクセス解析の利用についてご説明します。'],
};

export async function documentMetadata(request: Request, assets: Fetcher, db: D1Database, page: string,
  appOrigin?: string, nonce = crypto.randomUUID() as string) {
  const headers = new Headers(request.headers);
  for (const name of ['If-None-Match','If-Modified-Since','Range']) headers.delete(name);
  const [response, data] = await Promise.all([assets.fetch(new Request(request,{headers})), pageData(db,page)]);
  if (!response.ok || !response.body || !response.headers.get('Content-Type')?.includes('text/html')) return response;
  const isProd = isProductionOrigin(appOrigin);
  const lang = language(request);
  const { settings, navbar, disabledSlots, unavailable, faq } = data;
  const base = PRODUCTION_ORIGIN + (page === 'home' ? '/' : '/' + page + '.html');
  const canonical = lang === 'ja' ? base+'?lang=ja' : base;
  const defaults = PAGE_DEFAULTS[page]!;
  const [jpTitle,jpDesc] = jaPages[page]!;
  const seo = (key: string, locale: string) => {
    const suffix = locale === 'ja' ? '_ja' : '';
    return settings['seo_'+page+'_'+key+suffix] || settings['seo_'+page+'_'+key] ||
      settings['seo_'+key+suffix] || settings['seo_'+key];
  };
  function metadata(locale: string) {
    return {
      title: seo('title',locale) || (locale === 'ja' ? jpTitle+' | Tech Titans Software' : defaults.title),
      description: seo('description',locale) || (locale === 'ja' ? jpDesc : defaults.description),
    };
  }
  const meta = { en:metadata('en'), ja:metadata('ja') };
  const {title, description} = lang === 'ja' ? meta.ja : meta.en;
  const image = new URL(safeUrl(seo('og_image',lang), {relative:true}) || DEFAULT_OG_IMAGE,PRODUCTION_ORIGIN).href;
  const r = new HTMLRewriter();
  const html = {html:true};
  localizeStatic(r,lang);
  const backgrounds = page === 'home' ? homeBackgroundCss(settings) : '';
  if (backgrounds) r.on('head', { element(el) {
    el.append(`<style nonce="${nonce}">${backgrounds}</style>`, html);
  }});
  if (page === 'home' && settings.home_hero_background_image) {
    r.on('.tt-hero-bg-video', { element(el) { el.remove(); } });
  }
  if (page === 'contact') {
    const slug = new URL(request.url).searchParams.get('template');
    if (slug !== null) {
      const selected = await templateInquiry(db, slug, lang).catch(() => null);
      const caption = lang === 'ja' ? '選択したテンプレート' : 'Selected template';
      const unavailable = lang === 'ja' ? 'このテンプレートは現在ご利用いただけません。通常のご相談として送信できます。' :
        'This template is unavailable. You can still send a general inquiry.';
      r.on('#ct-contact-form', { element(el) {
        el.prepend(selected ? `<div class="ct-template-summary">${selected.poster ? `<img src="${escapeHtml(selected.poster)}" alt="" width="96" height="60">` : ''}
          <p>${caption}<br><strong>${escapeHtml(selected.title)}</strong></p></div>
          <input name="templateSlug" type="hidden" value="${escapeHtml(selected.slug)}">` : `<p role="status">${unavailable}</p>`, html);
      }});
    }
    for (const [filename, image] of [
      ['workspace-visual.png', settings.contact_workspace_image_url],
      ['city-cta.png', settings.contact_city_image_url],
    ] as const) {
      if (image) r.on('img[src$="/' + filename + '"]', { element(el) { el.setAttribute('src', image); } });
    }
  }
  renderSections(r,page,lang,data);
  r.on('html',{element(el) {
    el.setAttribute('data-tt-lang',lang); el.setAttribute('lang',lang);
    if (!settings.whatsapp_number) el.setAttribute('data-tt-wa-hidden','1');
    if (unavailable.length) el.setAttribute('data-tt-unavailable',unavailable.join(' '));
  }});
  r.on('script',{element(el) { el.setAttribute('nonce',nonce); }});
  r.on('link[onload]',{element(el) { el.removeAttribute('onload'); el.removeAttribute('media'); }});
  for (const selector of ['meta[property^="og:"]','meta[name^="twitter:"]','link[rel="canonical"]',
    'meta[name="description"]','meta[name="keywords"]','script[type="application/ld+json"]','meta[name="robots"]']) {
    r.on(selector,{element(el) { el.remove(); }});
  }
  r.on('title',{element(el) { el.setAttribute('data-tt-cms-seo',''); el.setInnerContent(title); }});
  const number = normalizeWhatsAppNumber(settings.whatsapp_number);
  const message = settings.whatsapp_message || "Hi! I'm interested in your services.";
  if (number) r.on('a[href*="wa.me"]',{element(el) {
    el.setAttribute('href',`https://wa.me/${number.slice(1)}?text=${encodeURIComponent(message)}`);
  }});
  else r.on('a[href*="wa.me"],.ct-wa-card,.ct-info-item--wa',{element(el) { el.remove(); }});
  if (page === 'home' || page === 'process') {
    const home = page === 'home';
    r.on(home ? '#brxe-ibzzry' : '#tt-process-faq-section',{element(el) {
      if (!faq.length) el.remove();
      else el.removeAttribute('hidden');
    }});
    r.on(home ? '#brxe-dmjelm' : '#tt-process-faq-list',{element(el) {
      el.removeAttribute('data-script-id');
      el.setAttribute('data-tt-cms-faq',page);
      el.setInnerContent(faq.map((v,i) => buildFaq(v,i,home,lang)).join(''),html);
    }});
  }
  const siteName = settings.site_name || 'Tech Titans Software';
  const schema = buildPageSchema(page,canonical,title,description,lang) || {
    '@context':'https://schema.org','@graph':[
      { '@type':'Organization','@id':PRODUCTION_ORIGIN+'/#organization',name:siteName,url:PRODUCTION_ORIGIN+'/',logo:DEFAULT_OG_IMAGE },
      { '@type':'WebSite','@id':PRODUCTION_ORIGIN+'/#website',name:siteName,url:canonical,inLanguage:lang },
    ],
  };
  const tags: string[] = [
    `<meta name="description" data-tt-cms-seo="" content="${escapeHtml(description)}">`,
    `<link rel="canonical" href="${canonical}">`,
    `<link rel="alternate" hreflang="ja" href="${base}?lang=ja">`,
    `<link rel="alternate" hreflang="en" href="${base}?lang=en">`,
    `<link rel="alternate" hreflang="x-default" href="${base}">`,
    `<script type="application/ld+json">${safeJsonLd(schema)}</script>`,
  ];
  if (!isProd) tags.push('<meta name="robots" content="noindex, nofollow">');
  if (seo('keywords',lang)) tags.push(`<meta name="keywords" content="${escapeHtml(seo('keywords',lang)!)}">`);
  for (const [key,value] of Object.entries({
    'og:type':'website','og:site_name':siteName,'og:url':canonical,'og:title':title,'og:description':description,
    'og:image':image,'og:locale':lang === 'ja' ? 'ja_JP' : 'en_GB',
    'twitter:card':'summary_large_image','twitter:title':title,'twitter:description':description,'twitter:image':image,
  })) tags.push(`<meta ${key.startsWith('og')?'property':'name'}="${key}" content="${escapeHtml(value)}">`);
  if (faq.length) {
    const localized = faq.map(v => ({question: lang === 'ja' && v.questionJa || v.question,answer:lang === 'ja' && v.answerJa || v.answer}));
    tags.push(`<script type="application/ld+json" id="tt-faq-jsonld">${safeJsonLd(buildHomeFaqSchema(localized))}</script>`);
  }
  const {ga4_measurement_id:ga,...shellSettings} = settings;
  const shell = {lang,navbar,disabledSlots,settings:shellSettings,meta,base};
  if (isProd && ga && /^G-[A-Z0-9]{6,16}$/.test(ga)) tags.push(
    `<script async nonce="${nonce}" src="https://www.googletagmanager.com/gtag/js?id=${ga}"></script>`,
    `<script nonce="${nonce}">window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${ga}',{anonymize_ip:true});</script>`);
  r.on('head',{element(el) {
    el.prepend(`<script nonce="${nonce}">window.TT_PUBLIC=${safeJsonLd(shell)}</script>`,html);
    el.append(tags.join('\n'),html);
  }});
  const rewritten = r.transform(response);
  for (const key of ['Content-Length','ETag','Last-Modified']) rewritten.headers.delete(key);
  rewritten.headers.set('Content-Type','text/html; charset=utf-8');
  rewritten.headers.set('Content-Language',lang);
  rewritten.headers.set('Cache-Control','no-store');
  if (!isProd) rewritten.headers.set('X-Robots-Tag','noindex, nofollow');
  return rewritten;
}
