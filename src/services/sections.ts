import { rows } from '../db/repository';
import { budgets, companyStatistics, hero, publicList, resolvedSettings, stories } from './public-content';

type Item = Record<string, unknown>;
const html = { html: true };
export const escapeHtml = (value: unknown) => String(value ?? '').replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const e = escapeHtml;
const icon = (name: string) => `<svg class="tt-icon tt-icon--20" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><use href="/assets/icons/carbon/sprite.svg#carbon-${name}"></use></svg>`;
const img = (src: unknown, alt: unknown, cls = '') => src
  ? `<img class="${cls}" src="${e(src)}" alt="${e(alt)}" loading="lazy" decoding="async">` : '';

export function language(request: Request) {
  const param = new URL(request.url).searchParams.get('lang');
  if (param === 'ja' || param === 'en') return param;
  return request.headers.get('Cookie')?.match(/(?:^|;\s*)tt_lang=(en|ja)(?:;|$)/)?.[1] ||
    (/^ja\b/i.test(request.headers.get('Accept-Language') ?? '') ? 'ja' : 'en');
}

export async function pageData(db: D1Database, page: string) {
  const home = page === 'home', about = page === 'about', process = page === 'process', contact = page === 'contact';
  const unavailable: string[] = [];
  function optional<T>(key: string, task: Promise<T>, fallback: T) {
    return task.catch(() => { unavailable.push(key); return fallback; });
  }
  const [settings, navbar, disabled, banner, stats, extra, faq, services, technologies, testimonials, showcase, team, steps, ranges] =
    await Promise.all([
      optional('settings', resolvedSettings(db), {} as Record<string, string>),
      optional('navbar', publicList(db, 'navbar'), []),
      optional('slots', rows(db, 'SELECT menu_slot FROM navbar_items WHERE active = 0 AND parent_id IS NULL'), []),
      optional('hero', hero(db, page), null),
      home || about ? optional('statistics', companyStatistics(db), null) : null,
      about ? optional('stats', publicList(db, 'stats', 'about'), []) : [],
      home || process ? optional('faq', publicList(db, 'faq', page), []) : [],
      home || contact ? optional('services', publicList(db, 'services'), []) : [],
      home ? optional('technologies', publicList(db, 'technologies'), []) : [],
      home ? optional('testimonials', publicList(db, 'testimonials'), []) : [],
      home ? optional('stories', stories(db), []) : [],
      about ? optional('team', publicList(db, 'team'), []) : [],
      process ? optional('process', publicList(db, 'process-steps'), []) : [],
      contact ? optional('budget', budgets(db), []) : [],
    ]);
  const disabledSlots = disabled.map(row => row.menu_slot).filter(slot => slot && !navbar.some(n => n.menuSlot === slot));
  return { settings, navbar, disabledSlots, banner, stats, extra, faq, services, technologies, testimonials,
    showcase, team, steps, ranges, unavailable };
}

type Data = Awaited<ReturnType<typeof pageData>>;
export function renderSections(r: HTMLRewriter, page: string, lang: string, data: Data) {
  const ja = lang === 'ja';
  const text = (a: unknown, b: unknown) => e(ja && b || a);
  const bi = (a: unknown, b: unknown, tag = 'span', cls = '') =>
    `<${tag} class="${cls}" data-en="${e(a)}" data-ja="${e(b || a)}">${text(a,b)}</${tag}>`;
  const field = (row: Item, name: string, tag?: string, cls?: string) => bi(row[name], row[name+'Ja'], tag, cls);
  const content = (selector: string, value: string) => r.on(selector, { element(el) { el.setInnerContent(value, html); } });
  function section(selector: string, count: number) {
    r.on(selector, { element(el) {
      if (!count) el.remove();
      else el.removeAttribute('hidden');
    } });
  }
  const { settings, stats, extra, services, technologies, testimonials, showcase, team, steps, ranges } = data;
  if (page === 'home' || page === 'about') {
    const definitions = [
      ['years_of_service','Years of Service','事業年数','time','zclrix','mdoemx','ijdmpk'],
      ['completed_projects','Completed Projects','完了した案件','checkmark','bvcdby','blpanh','ettuqh'],
      ['internal_products','Internal Products','自社プロダクト','code','dsrwim','cdpqyj','dycpsl'],
      ['team_members','Team Members','チームメンバー','user','tmstat','tmcnt','tmlbl'],
    ] as const;
    const cards = definitions.flatMap(([key,en,jp,symbol,id,num,label], i) => {
      const metric = (stats as Record<string,{ visible: boolean; value: number | null }> | null)?.[key];
      if (!metric?.visible || !metric.value) return [];
      const suffix = i < 2 ? '+' : '';
      return page === 'home' ?
        `<div id="brxe-${id}" class="brxe-block u-pad-60 u-border--primary" data-stat-key="${key}">
          <div id="brxe-${num}" class="brxe-counter"><span class="count">${metric.value}</span><span class="suffix">${suffix}</span></div>
          <h3 id="brxe-${label}" class="brxe-heading counter-primary" data-en="${en}" data-ja="${jp}">${text(en,jp)}</h3></div>` :
        `<div class="ab-stat-card tt-reveal" data-stat-key="${key}"><div class="ab-stat-icon">${icon(symbol)}</div>
          <span class="ab-stat-num">${metric.value}${suffix}</span>${bi(en,jp,'span','ab-stat-label')}</div>`;
    });
    if (page === 'home') content('#brxe-rkkamd', cards.join(''));
    else {
      section('#ab-global', cards.length + extra.length);
      content('.ab-stats-grid', cards.join('') + extra.map(row =>
        `<div class="ab-stat-card"><span class="ab-stat-num">${e(row.value)}${e(row.suffix)}</span>${field(row,'label','span','ab-stat-label')}${field(row,'description','p')}</div>`).join(''));
    }
  }
  if (page === 'home') {
    section('#tt-services-section', services.length);
    content('#ts-grid', services.map((v,i) => {
      const features = String(v.features ?? '').split(/\r?\n/).filter(Boolean).slice(0,3);
      const jp = String(v.featuresJa || '').split(/\r?\n/);
      const key = v.solutionKey || 'service-' + v.id;
      return `<article class="ts-card ts-in" data-c="${e(v.accentColor || ['blue','teal','cyan','purple','pink'][i%5])}" data-d="${i%4*85}">
        ${v.imageUrl ? `<div class="ts-card-media">${img(v.imageUrl,v.title)}</div>` : ''}
        ${field(v,'title','h3','ts-card-title')}${bi(v.cardSummary || v.description,v.cardSummaryJa || v.descriptionJa,'p','ts-card-desc')}
        <div class="ts-sep"></div><ul class="ts-feats">${features.map((f,n) => bi(f,jp[n],'li')).join('')}</ul>
        <a class="ts-link" href="solutions.html#${e(key)}">${bi('Explore Service','サービスを見る')} ${icon('arrow-right')}</a></article>`;
    }).join(''));
    section('#brxe-jcsybt', technologies.length);
    const half = Math.ceil(technologies.length/2);
    for (const [i,items] of [technologies.slice(0,half),technologies.slice(half)].entries()) {
      const itemsHtml = items.map(t => `<div class="tt-tc" style="--tg:rgba(0,229,255,.28)">${img(t.logoUrl,'','tt-icon-img')}<span class="tt-tn">${e(t.name)}</span></div>`).join('');
      content('#tt-tr'+(i+1),itemsHtml.repeat(2));
    }
    const attributed = testimonials.filter(t => t.clientName && t.content);
    section('#tt-testimonials-section',attributed.length);
    content('#tt-testimonials-grid',attributed.map(t => `<article class="tt-testi-card">
      <div class="tt-testi-stars">${'★'.repeat(Math.min(5, Math.max(0,Number(t.rating)||0)))}</div>
      ${field(t,'content','blockquote','tt-testi-quote')}<div class="tt-testi-author">${img(t.avatarUrl,'','tt-testi-avatar')}
      <div><p class="tt-testi-name">${e(t.clientName)}</p><p class="tt-testi-role">${field(t,'clientTitle')} ${e(t.clientCompany)}</p></div></div></article>`).join(''));
    section('#tt-showcase',showcase.length);
    content('#tw-slides-wrap',showcase.map((story,i) => {
      const v: Item = story;
      const url = v.buttonLink || v.websiteUrl;
      return `<div class="tw-showcase${i ? '' : ' tw-slide-active'}" id="tw-slide-${i}">
        <div class="tw-left" id="tw-left-${i}"><div class="tw-orb tw-orb--1"></div><div class="tw-orb tw-orb--2"></div>
        <div class="tw-img-wrap" id="tw-img-wrap-${i}">${img(v.mainImageUrl,v.title)}</div>
        ${v.statusBadge ? `<div style="position:absolute;bottom:24px;left:24px">${field(v,'statusBadge','span','tw-live-badge')}</div>` : ''}</div>
        <div class="tw-right"><div class="tw-proj-header"><div>${field(v,'title','h3','tw-proj-title')}${field(v,'subtitle','p','tw-proj-cat')}</div>
        <div class="tw-proj-icon" style="overflow:hidden">${img(v.logoImageUrl,'') || icon('globe')}</div></div>
        <ul class="tw-info-list">${[['clientName','Client','クライアント','user'],['industry','Industry','業種','portfolio'],['serviceName','Service','サービス','code']].map(([k,en,jp,sym]) =>
          `<li class="tw-info-row"><div class="tw-info-icon">${icon(sym!)}</div><div class="tw-info-body">${bi(en,jp,'span','tw-info-lbl')}${field(v,k!,'span','tw-info-val')}</div></li>`).join('')}</ul>
        <div class="tw-divider"></div>${bi('Project Highlights','プロジェクトの特徴','p','tw-hl-heading')}
        <div class="tw-highlights">${story.highlights.map((h,j) => `<div class="tw-hl-card"><span class="tw-hl-dot" style="background:${h.dotColor || '#00e5ff'}"></span>${bi(h.text,story.highlightsJa[j]?.text,'span','tw-hl-text')}</div>`).join('')}</div>
        ${url ? `<a href="${e(url)}" rel="noopener noreferrer" target="_blank" class="tw-cta-btn">${bi(v.buttonText || 'View Project',v.buttonTextJa || (v.buttonText ? null : 'プロジェクトを見る'))}${icon('arrow-right')}</a>` : ''}</div></div>`;
    }).join(''));
  }
  if (page === 'about') {
    section('#ab-founders', team.length);
    content('.ab-founders-grid',team.map((v,i) => {
      const portfolio = v.portfolioUrl || v.professionalUrl;
      return `<article class="ab-founder-card tt-reveal"><div class="ab-founder-img ab-founder-img--zoom-in">${img(v.imageUrl,v.name) || icon('user')}</div>
        <div class="ab-founder-info">${field(v,'name','h3','ab-founder-name')}${field(v,'role','span','ab-founder-role ab-founder-role--'+(i%2?'purple':'cyan'))}
        <p>${field(v,'department')} ${e(v.expertise)}</p>${field(v,'bio','p')}
        ${v.linkedinUrl ? `<a href="${e(v.linkedinUrl)}">LinkedIn</a> ` : ''}${v.twitterUrl ? `<a href="${e(v.twitterUrl)}">X</a>` : ''}
        ${portfolio ? `<a class="ab-founder-portfolio-hint" href="${e(portfolio)}">${bi('View Portfolio','ポートフォリオを見る')} →</a>` : ''}</div><div class="ab-founder-glow"></div></article>`;
    }).join(''));
  }
  if (page === 'process') {
    section('#pr-timeline', steps.length);
    content('.pr-timeline-wrap','<div class="pr-timeline-line" aria-hidden="true"><div class="pr-timeline-progress"></div></div>' + steps.map((v,i) => {
      const n = String(v.stepNumber || i+1);
      const padded = n.padStart(2,'0');
      return `<article class="pr-tl-step"><div class="pr-tl-card"><div class="pr-tl-card-top"><div class="pr-tl-card-head">
        <div class="pr-tl-icon">${icon('code')}</div>${bi('Step '+padded, 'ステップ '+padded,'span','pr-tl-step-label')}</div></div>
        ${field(v,'title','h3')}${field(v,'description','p')}${field(v,'duration','div','pr-tl-duration')}</div>
        <div class="pr-tl-indicator"><div class="pr-tl-num">${e(n)}</div></div>
        <div class="pr-tl-media" aria-hidden="true"><div class="pr-tl-media-art">${img(v.imageUrl,'','pr-tl-media-img') || `<strong style="font-size:clamp(6rem,12vw,18rem);color:var(--tt-cyan,#00e5ff)">${e(padded)}</strong>`}</div></div></article>`;
    }).join(''));
  }
  if (page === 'contact') {
    r.on('#ct-budget',{element(el) {
      el.after(bi('Currency conversions are estimates.','換算額は目安です。','small'),html);
    }});
    const types = settings.contact_project_types?.split(/[\n,]/).map(x => x.trim()).filter(Boolean);
    const choices = types?.length ? types.map(title => ({title,titleJa:''})) : services;
    content('#ct-project-type', bi('Select a project type','プロジェクトの種類を選択','option').replace('<option ','<option value="" selected disabled ') +
      [...choices,{title:'Other',titleJa:'その他'}].map(v => `<option value="${e(v.title)}" data-en="${e(v.title)}" data-ja="${e(v.titleJa || v.title)}">${text(v.title,v.titleJa)}</option>`).join(''));
    content('#ct-budget','<option value="" data-en="Select budget range" data-ja="ご予算を選択">'+text('Select budget range','ご予算を選択')+'</option>'+
      ranges.map(v => `<option value="${e(v.displayText)}" data-range-type="${e(v.rangeType)}" data-en="${e(v.displayText)}" data-ja="${e(v.displayTextJa)}">${text(v.displayText,v.displayTextJa)}</option>`).join(''));
    if (settings.contact_address) r.on('[data-i18n="contact.regionText"]',{element(el) {
      el.removeAttribute('data-i18n'); el.setInnerContent(settings.contact_address!);
    }});
  }
  for (const [prefix,value] of [['mailto:',settings.contact_email],['tel:',settings.contact_phone]] as const) {
    if (value) r.on(`a[href^="${prefix}"]`,{element(el) {
      el.setAttribute('href',prefix + (prefix === 'tel:' ? value.replace(/[^\d+]/g,'') : value));
      if (!el.getAttribute('class')) el.setInnerContent(value);
    }});
  }
  if (!data.banner) return;
  const hero: Item = data.banner;
  const set = (selector: string, key: string, highlight = false) => {
    if (hero[key]) r.on(selector,{element(el) {
      el.removeAttribute('data-i18n'); el.removeAttribute('data-i18n-html'); el.removeAttribute('data-sol-i18n');
      el.setAttribute('data-tt-editorial',''); el.setAttribute('style','white-space:pre-line');
      el.setInnerContent(field(hero,key) + (highlight && hero.titleHighlight ? ' '+field(hero,'titleHighlight','span','tt-grad') : ''),html);
    }});
  };
  set('#hero-paragraph > p:first-child,.ab-hero-eyebrow,.ct-hero-eyebrow,.pr-hero-eyebrow','eyebrow');
  set('#hero-text-left','title');
  set('#hero-text-right','titleHighlight');
  set('.ab-hero-title,.ct-hero-title,.pr-hero-title,#tt-sol-hero-title','title',true);
  set('#tt-hero-subtitle,.ab-hero-sub,.ct-hero-sub,.pr-hero-sub,.tt-sol-hero__subtitle','subtitle');
  const buttons = ['Primary','Secondary'].map((kind,i) => {
    const key = 'cta'+kind, url = hero[key+'Url'];
    if (!url || !hero[key+'Text']) return '';
    return `<a class="tt-btn tt-btn--${i?'outline':'primary'}" href="${e(url)}">${field(hero,key+'Text')}</a>`;
  }).join('');
  if (buttons) {
    r.on('#tt-home-hero-cta,.ab-hero-actions,.pr-hero-actions,.tt-sol-hero__ctas,.ct-hero-actions',{element(el) {
      el.setAttribute('style','display:flex;gap:1rem;justify-content:center;flex-wrap:wrap;position:relative;z-index:5');
      el.setInnerContent(buttons,html);
    }});
    if (page === 'contact') r.on('.ct-hero-content',{element(el) { el.append(buttons,html); }});
  }
  r.on('.tt-hero-bg-video',{element(el) {
    const src = String(hero.backgroundVideo || '').replace(/^\/?new\.mov$/, 'new.mp4').replace(/^\/new\.mp4$/, 'new.mp4');
    if (src && !/^https?:/i.test(src)) el.setAttribute('src',src);
    if (hero.backgroundImage) el.setAttribute('poster',String(hero.backgroundImage));
  }});
}
