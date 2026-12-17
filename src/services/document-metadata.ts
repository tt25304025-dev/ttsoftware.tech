import { rows } from '../db/repository';
import { safeUrl } from '../security';
import { normalizeWhatsAppNumber, publicList } from './public-content';

const editable = ['title', 'description', 'keywords', 'og_image'];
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

function safeJsonLd(data: unknown) {
  return JSON.stringify(data).replaceAll('<', '\\u003c');
}

function buildPageSchema(page: string, canonicalUrl: string, title: string, description: string) {
  const meta = PAGE_DEFAULTS[page];
  if (!meta?.breadcrumb) return null;

  const breadcrumb = {
    '@type': 'BreadcrumbList',
    '@id': `${canonicalUrl}#breadcrumb`,
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${PRODUCTION_ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: meta.breadcrumb, item: canonicalUrl },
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
    inLanguage: 'en',
  };

  return {
    '@context': 'https://schema.org',
    '@graph': [webPage, breadcrumb, ...(page === 'about' || page === 'contact' ? [org] : [])],
  };
}

function buildHomeFaqItemHtml(item: Record<string, unknown>, index: number) {
  const q = escapeHtml(String(item.question ?? ''));
  const a = escapeHtml(String(item.answer ?? '')).replace(/\r?\n/g, '<br>');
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

export async function documentMetadata(
  request: Request,
  assets: Fetcher,
  db: D1Database,
  page: string,
  appOrigin?: string,
) {
  const isProd = isProductionOrigin(appOrigin);
  const allSeoKeys = ['Home', 'About', 'Contact', 'Services', 'Projects', 'Solutions', 'Process', 'Privacy-Policy', 'Cookie-Policy', 'Terms-And-Conditions']
    .flatMap(p => editable.map(f => 'seo_' + p.toLowerCase() + '_' + f))
    .concat(editable.map(f => 'seo_' + f))
    .concat(['ga4_measurement_id', 'whatsapp_number', 'whatsapp_message']);
  const uniqueKeys = [...new Set(allSeoKeys)];
  const [foundSettings, homeFaqs] = await Promise.all([
    rows(db, 'SELECT setting_key, setting_value FROM site_settings WHERE setting_key IN (' +
      uniqueKeys.map(() => '?').join(', ') + ')', uniqueKeys).catch(() => []),
    page === 'home' ? publicList(db, 'faq', 'home').catch(() => []) : Promise.resolve([]),
  ]);
  const settings = new Map(foundSettings.map(row => [row.setting_key, String(row.setting_value ?? '').trim()]));
  const setting = (field: string) => settings.get('seo_' + page + '_' + field) || settings.get('seo_' + field);
  const hasSeoOverrides = editable.some(field => setting(field));
  const rawGa4 = settings.get('ga4_measurement_id') ?? '';
  const ga4Id = isProd && /^G-[A-Z0-9]{6,16}$/.test(rawGa4) ? rawGa4 : '';
  const waNormalized = normalizeWhatsAppNumber(settings.get('whatsapp_number') ?? '') ?? '';
  const waMsg = settings.get('whatsapp_message') || "Hi! I'm interested in your services.";
  const waUrl = waNormalized ? `https://wa.me/${waNormalized.slice(1)}?text=${encodeURIComponent(waMsg)}` : '';
  const needsEnrichment = true;

  if (!hasSeoOverrides && isProd && !needsEnrichment) return assets.fetch(request);

  const headers = new Headers(request.headers);
  for (const name of ['If-None-Match', 'If-Modified-Since', 'Range']) headers.delete(name);
  const response = await assets.fetch(new Request(request, { headers }));
  if (!response.ok || !response.body || !response.headers.get('Content-Type')?.includes('text/html')) return response;

  const canonicalPath = page === 'home' ? '/' : `/${page}.html`;
  const canonicalUrl = `${PRODUCTION_ORIGIN}${canonicalPath}`;
  const defaults = PAGE_DEFAULTS[page] ?? PAGE_DEFAULTS.home!;
  const resolvedTitle = setting('title') || defaults.title;
  const resolvedDesc = setting('description') || defaults.description;
  const resolvedOgImage = safeUrl(setting('og_image'), { relative: true }) || DEFAULT_OG_IMAGE;
  const absoluteOgImage = resolvedOgImage.startsWith('/') ? `${PRODUCTION_ORIGIN}${resolvedOgImage}` : resolvedOgImage;

  let sawRobotsMeta = false;
  let sawCanonical = false;
  const sawOg = new Set<string>();
  const sawTw = new Set<string>();
  let jsonLdCount = 0;

  const rewriter = new HTMLRewriter();
  rewriter.on('meta[name="robots"]', {
    element(el) {
      sawRobotsMeta = true;
      if (!isProd) el.setAttribute('content', 'noindex, nofollow');
    },
  });
  rewriter.on('link[rel="canonical"]', {
    element() { sawCanonical = true; },
  });
  rewriter.on('meta[property^="og:"]', {
    element(el) {
      const prop = el.getAttribute('property');
      if (prop) sawOg.add(prop);
    },
  });
  rewriter.on('meta[name^="twitter:"]', {
    element(el) {
      const name = el.getAttribute('name');
      if (name) sawTw.add(name);
    },
  });
  rewriter.on('script[type="application/ld+json"]', {
    element() { jsonLdCount++; },
  });
  if (page === 'home') {
    if (homeFaqs.length === 0) {
      rewriter.on('#brxe-ibzzry', {
        element(el) {
          el.setAttribute('hidden', '');
          el.setAttribute('style', 'display:none');
        },
      });
    } else {
      const faqHtml = homeFaqs.map((item, idx) => buildHomeFaqItemHtml(item, idx)).join('');
      rewriter.on('#brxe-dmjelm', {
        element(el) {
          el.removeAttribute('data-script-id');
          el.setAttribute('data-tt-cms-faq', 'home');
          el.setInnerContent(faqHtml, { html: true });
        },
      });
    }
  }
  if (!waUrl) {
    rewriter.on('a[href*="wa.me"]', {
      element(el) {
        el.removeAttribute('href');
        el.setAttribute('data-tt-wa-hidden', '1');
        el.setAttribute('hidden', '');
        el.setAttribute('aria-hidden', 'true');
        el.setAttribute('style', 'display:none');
      },
    });
    rewriter.on('.ct-wa-card', {
      element(el) {
        el.setAttribute('data-tt-wa-hidden', '1');
        el.setAttribute('hidden', '');
        el.setAttribute('aria-hidden', 'true');
        el.setAttribute('style', 'display:none');
      },
    });
  } else {
    rewriter.on('a[href*="wa.me"]', {
      element(el) { el.setAttribute('href', waUrl); },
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

  rewriter.on('head', {
    element(el) {
      el.onEndTag(end => {
        const extra: string[] = [];
        if (!isProd && !sawRobotsMeta) {
          extra.push('<meta name="robots" content="noindex, nofollow" />');
        }
        if (!sawCanonical) {
          extra.push(`<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`);
        }
        const ogEntries: [string, string][] = [
          ['og:type', 'website'],
          ['og:site_name', 'Tech Titans Software'],
          ['og:url', canonicalUrl],
          ['og:title', resolvedTitle],
          ['og:description', resolvedDesc],
          ['og:image', absoluteOgImage],
        ];
        for (const [prop, content] of ogEntries) {
          if (!sawOg.has(prop)) {
            extra.push(`<meta property="${prop}" content="${escapeHtml(content)}" />`);
          }
        }
        const twEntries: [string, string][] = [
          ['twitter:card', 'summary_large_image'],
          ['twitter:title', resolvedTitle],
          ['twitter:description', resolvedDesc],
          ['twitter:image', absoluteOgImage],
        ];
        for (const [name, content] of twEntries) {
          if (!sawTw.has(name)) {
            extra.push(`<meta name="${name}" content="${escapeHtml(content)}" />`);
          }
        }
        const shouldInjectSchema = jsonLdCount === 0 || page === 'solutions';
        if (shouldInjectSchema) {
          const schema = buildPageSchema(page, canonicalUrl, resolvedTitle, resolvedDesc);
          if (schema) {
            extra.push(`<script type="application/ld+json">${safeJsonLd(schema)}</script>`);
          }
        }
        if (page === 'home' && homeFaqs.length > 0) {
          extra.push(`<script type="application/ld+json" id="tt-faq-jsonld">${safeJsonLd(buildHomeFaqSchema(homeFaqs))}</script>`);
        }
        if (!waUrl) {
          extra.push('<style>.ct-info-item:has([data-tt-wa-hidden]),li:has([data-tt-wa-hidden]),[data-tt-wa-hidden]{display:none!important}</style>');
        }
        if (ga4Id) {
          extra.push(
            `<script async src="https://www.googletagmanager.com/gtag/js?id=${ga4Id}"></script>`,
            `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga4Id}',{anonymize_ip:true});</script>`,
          );
        }
        if (extra.length) end.before(extra.join('\n'), { html: true });
      });
    },
  });

  const rewritten = rewriter.transform(response);
  for (const validator of ['Content-Length', 'ETag', 'Last-Modified']) rewritten.headers.delete(validator);
  // A document edit can precede an asset deployment; the original static validator cannot represent it.
  rewritten.headers.set('Cache-Control', 'no-store');
  if (!isProd) rewritten.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return rewritten;
}
