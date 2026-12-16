/**
 * Tech Titans Software — Integrated Solutions Page Controller
 * Continuous customer journey: Hero -> 7 Consolidated Services -> Our Work ->
 * Sri Lanka x Japan Global Presence -> FAQ -> Discuss Your Project.
 * Preserves GSAP + ScrollTrigger animations, particle canvas, sakura petals,
 * project detail modal, on-demand service panel imagery, and EN/JA localization.
 */
(function () {
  'use strict';

  /* ── BILINGUAL UI DICTIONARY ─────────────────────────────────────────── */
  var UI_COPY = {
    en: {
      metaTitle: 'Solutions | Tech Titans Software',
      metaDesc: 'Custom software, web and mobile applications, e-commerce, business systems, AI automation, cloud support, and digital design from Tech Titans Software.',
      skipToContent: 'Skip to main content',
      breadcrumbHome: 'Home',
      breadcrumbCurrent: 'Solutions',
      titlePrefix: 'Custom Software & Digital Solutions for ',
      titleAccent1: 'Business',
      titleAccent2: 'Growth',
      heroSubtitle: 'From web and mobile apps to AI, cloud and digital marketing — we build practical, scalable solutions that solve real business problems and create long-term value.',
      ctaPrimary: 'Start Your Project',
      ctaSecondary: 'Talk to Our Team',
      propTailoredTitle: 'Tailored Solutions',
      propTailoredDesc: 'Built for your goals',
      propSupportTitle: 'End-to-End Support',
      propSupportDesc: 'Plan · Build · Deploy · Maintain',
      propSecureTitle: 'Secure & Reliable',
      propSecureDesc: 'Industry best practices',
      propBusinessTitle: 'Business Focused',
      propBusinessDesc: 'Real results that grow',
      servicesEyebrow: 'OUR SERVICES',
      servicesHeading: 'Seven core services for real business growth',
      servicesSub: 'Explore our seven core service areas, key capabilities, and how each solution supports your business.',
      overviewLabel: 'Service Overview',
      needsLabel: 'Target Customer Needs',
      benefitsLabel: 'Business Benefits',
      capabilitiesLabel: 'Main Capabilities',
      relatedProjectsLabel: 'Related Projects',
      consultCta: 'Discuss Your Project',
      workEyebrow: 'OUR WORK',
      workHeading: 'Client delivery & internal products',
      workSub: 'A mix of client projects and our own products, built with real-world experience and care.',
      viewDetails: 'View Details',
      visitSite: 'Visit Website',
      conceptBadge: 'Concept Preview',
      moreTitle: 'More Projects',
      moreDesc: 'More client work and products coming soon.',
      moreCta: 'Discuss your project',
      globalHeading: 'Built in Sri Lanka. Connected to Japan. Open to the World.',
      globalSub: 'Digital solutions for businesses and entrepreneurs across cultures and borders.',
      globalCommunitiesLabel: 'Welcoming Businesses Across Cultures',
      flagSlAlt: 'National flag of Sri Lanka',
      flagJpAlt: 'National flag of Japan',
      flagNpAlt: 'National flag of Nepal',
      flagBdAlt: 'National flag of Bangladesh',
      flagMmAlt: 'National flag of Myanmar',
      flagVnAlt: 'National flag of Vietnam',
      flagCnAlt: 'National flag of China',
      flagPhAlt: 'National flag of the Philippines',
      flagPkAlt: 'National flag of Pakistan',
      flagInAlt: 'National flag of India',
      flagIdAlt: 'National flag of Indonesia',
      flagKrAlt: 'National flag of South Korea',
      flagThAlt: 'National flag of Thailand',
      flagBrAlt: 'National flag of Brazil',
      flagMnAlt: 'National flag of Mongolia',
      flagKhAlt: 'National flag of Cambodia',
      flagNgAlt: 'National flag of Nigeria',
      flagKeAlt: 'National flag of Kenya',
      flagGhAlt: 'National flag of Ghana',
      countrySriLanka: 'Sri Lanka',
      countryJapan: 'Japan',
      countryNepal: 'Nepal',
      countryBangladesh: 'Bangladesh',
      countryMyanmar: 'Myanmar',
      countryVietnam: 'Vietnam',
      countryChina: 'China',
      countryPhilippines: 'Philippines',
      countryPakistan: 'Pakistan',
      countryIndia: 'India',
      countryIndonesia: 'Indonesia',
      countrySouthKorea: 'South Korea',
      countryThailand: 'Thailand',
      countryBrazil: 'Brazil',
      countryMongolia: 'Mongolia',
      countryCambodia: 'Cambodia',
      countryNigeria: 'Nigeria',
      countryKenya: 'Kenya',
      countryGhana: 'Ghana',
      countryWorldwide: 'Worldwide',
      benefitMultilingualTitle: 'Multilingual Solutions',
      benefitMultilingualDesc: 'Software and websites designed for multilingual audiences.',
      benefitIntlTitle: 'International Collaboration',
      benefitIntlDesc: 'Working with businesses across cultures and borders.',
      benefitCultureTitle: 'Cross-Cultural Understanding',
      benefitCultureDesc: 'Connecting Japanese business expectations with international perspectives.',
      benefitBusinessTitle: 'Business-Focused Solutions',
      benefitBusinessDesc: 'Custom technology for startups, small businesses and growing companies.',
      benefitFlexibleTitle: 'Flexible Collaboration',
      benefitFlexibleDesc: 'Development and communication adapted to project requirements.',
      benefitPartnerTitle: 'Long-Term Partnership',
      benefitPartnerDesc: 'Maintenance, support and continuous improvement.',
      faqEyebrow: 'FAQ',
      faqHeading: 'Straight answers',
      faqSub: 'Common questions about our services, process and projects.',
      ctaEyebrow: 'DISCUSS YOUR PROJECT',
      ctaHeading: 'Tell us what you are building next',
      ctaSub: "Share your idea, requirements or challenges. We'll review it and get back to you soon.",
      ctaBtnPrimary: 'Contact Us',
      ctaBtnSecondary: 'Explore Services'
    },
    ja: {
      metaTitle: 'サービス | Tech Titans Software',
      metaDesc: 'Web・モバイルアプリ、ECサイト、業務システム、AI活用・業務自動化、クラウド・運用保守、デザイン・デジタルマーケティングを提供するTech Titans Softwareのサービス一覧。',
      skipToContent: 'メインコンテンツへスキップ',
      breadcrumbHome: 'ホーム',
      breadcrumbCurrent: 'サービス',
      titlePrefix: 'ビジネスの成長を支える',
      titleAccent1: 'カスタム開発',
      titleAccent2: 'デジタルソリューション',
      heroSubtitle: 'Web・モバイルアプリからAI、クラウド、デジタルマーケティングまで。現場の課題を解決し、長期的な価値を生む実践的でスケーラブルなシステムを構築します。',
      ctaPrimary: 'プロジェクトを相談する',
      ctaSecondary: 'チームに相談',
      propTailoredTitle: '最適なカスタム設計',
      propTailoredDesc: '目的に合わせた柔軟な開発',
      propSupportTitle: '一貫した伴走支援',
      propSupportDesc: '企画 · 開発 · 公開 · 保守',
      propSecureTitle: '安全性と信頼性',
      propSecureDesc: 'ベストプラクティス準拠',
      propBusinessTitle: 'ビジネス成果重視',
      propBusinessDesc: '成長につながる実践的価値',
      servicesEyebrow: 'サービス紹介',
      servicesHeading: '事業成長を支える7つの主要サービス',
      servicesSub: '7つの専門領域、対応可能な技術・機能、ビジネスへの導入効果をご確認いただけます。',
      overviewLabel: 'サービス概要',
      needsLabel: '想定される課題・ニーズ',
      benefitsLabel: '導入メリット',
      capabilitiesLabel: '主な対応領域・機能',
      relatedProjectsLabel: '関連プロジェクト',
      consultCta: 'プロジェクトを相談する',
      workEyebrow: '開発実績',
      workHeading: '開発実績・自社開発プロダクト',
      workSub: 'クライアント案件と自社開発プロダクトの両輪で、実務に根ざしたものづくりを行っています。',
      viewDetails: '詳細を見る',
      visitSite: '公開サイトを見る',
      conceptBadge: '開発中',
      moreTitle: 'その他の実績',
      moreDesc: '新たなクライアント実績や自社製品を順次公開予定です。',
      moreCta: 'プロジェクトについて相談',
      globalHeading: 'スリランカから日本へ、そして世界へ。',
      globalSub: '文化や国境を越え、企業や起業家のビジネスを支えるデジタルソリューションを提供します。',
      globalCommunitiesLabel: '多様な国・文化のビジネスをサポート',
      flagSlAlt: 'スリランカ国旗',
      flagJpAlt: '日本国旗',
      flagNpAlt: 'ネパール国旗',
      flagBdAlt: 'バングラデシュ国旗',
      flagMmAlt: 'ミャンマー国旗',
      flagVnAlt: 'ベトナム国旗',
      flagCnAlt: '中国国旗',
      flagPhAlt: 'フィリピン国旗',
      flagPkAlt: 'パキスタン国旗',
      flagInAlt: 'インド国旗',
      flagIdAlt: 'インドネシア国旗',
      flagKrAlt: '韓国国旗',
      flagThAlt: 'タイ国旗',
      flagBrAlt: 'ブラジル国旗',
      flagMnAlt: 'モンゴル国旗',
      flagKhAlt: 'カンボジア国旗',
      flagNgAlt: 'ナイジェリア国旗',
      flagKeAlt: 'ケニア国旗',
      flagGhAlt: 'ガーナ国旗',
      countrySriLanka: 'スリランカ',
      countryJapan: '日本',
      countryNepal: 'ネパール',
      countryBangladesh: 'バングラデシュ',
      countryMyanmar: 'ミャンマー',
      countryVietnam: 'ベトナム',
      countryChina: '中国',
      countryPhilippines: 'フィリピン',
      countryPakistan: 'パキスタン',
      countryIndia: 'インド',
      countryIndonesia: 'インドネシア',
      countrySouthKorea: '韓国',
      countryThailand: 'タイ',
      countryBrazil: 'ブラジル',
      countryMongolia: 'モンゴル',
      countryCambodia: 'カンボジア',
      countryNigeria: 'ナイジェリア',
      countryKenya: 'ケニア',
      countryGhana: 'ガーナ',
      countryWorldwide: '世界各地',
      benefitMultilingualTitle: '多言語対応',
      benefitMultilingualDesc: '多言語ユーザーを想定したWebサイトやソフトウェアを設計・開発します。',
      benefitIntlTitle: '国際的なビジネス連携',
      benefitIntlDesc: '文化や国境を越えて、多様な企業と連携しながら開発を進めます。',
      benefitCultureTitle: '異文化理解',
      benefitCultureDesc: '日本のビジネス品質への期待と国際的な視点を結びつけます。',
      benefitBusinessTitle: 'ビジネスに合わせたシステム開発',
      benefitBusinessDesc: 'スタートアップから中小・成長企業まで、事業に最適な技術を提供します。',
      benefitFlexibleTitle: '柔軟な協業体制',
      benefitFlexibleDesc: 'プロジェクトの要件や進行に合わせて、柔軟な開発・連絡体制を構築します。',
      benefitPartnerTitle: '長期的な技術支援',
      benefitPartnerDesc: '公開後の保守・サポートから継続的な機能改善まで伴走します。',
      faqEyebrow: 'よくあるご質問',
      faqHeading: 'よくあるご質問',
      faqSub: 'サービス内容、開発の流れ、対応体制についてのよくあるご質問です。',
      ctaEyebrow: '開発のご相談',
      ctaHeading: '次のプロジェクトについてお聞かせください',
      ctaSub: '構想段階のアイデアや現在の課題をお送りください。内容を確認の上、担当者よりご連絡いたします。',
      ctaBtnPrimary: 'お問い合わせ',
      ctaBtnSecondary: 'サービス一覧を見る'
    }
  };

  /* ── 7 CONSOLIDATED SERVICES (ALL 14 CAPABILITIES PRESERVED) ─────────── */
  var SERVICES = window.ttServiceCatalogue;

  /* ── 5 APPROVED PORTFOLIO PROJECTS ───────────────────────────────────── */
  var PROJECTS = [
    {
      id: 'nijo-tours',
      classification: 'client',
      image: 'wp-content/uploads/2026/projects/project-nijo.png',
      isPreviewIllustration: false,
      externalUrl: 'https://www.nijotours.com/',
      en: {
        name: 'Nijo Tours',
        badge: 'Client Project',
        shortDescription: 'Travel booking platform for Japan tourism.',
        details: 'A multilingual tourism and itinerary booking platform designed for international travelers exploring Japan, featuring curated tour discovery and streamlined inquiry flows.',
        tags: ['Web', 'Booking', 'Multilingual'],
        imageAlt: 'Nijo Tours Japan travel booking platform screenshot'
      },
      ja: {
        name: 'Nijo Tours',
        badge: 'クライアント案件',
        shortDescription: '日本観光向けの旅行予約プラットフォーム。',
        details: '訪日旅行者向けに設計された多言語対応のツアー検索・予約プラットフォーム。直感的なプラン閲覧とスムーズな予約導線を備えています。',
        tags: ['Web', '予約システム', '多言語'],
        imageAlt: 'Nijo Tours 日本旅行予約プラットフォームの画面'
      }
    },
    {
      id: 'dragon-sha-pos',
      classification: 'client',
      image: 'wp-content/uploads/2026/projects/project-dragon.png',
      isPreviewIllustration: false,
      externalUrl: 'https://dragonshaa.lk/',
      en: {
        name: 'Dragon Sha',
        badge: 'Client Project',
        shortDescription: 'Restaurant POS and order management system.',
        details: 'A custom point-of-sale and order management system built for fast table service, menu categorization, inventory tracking, and daily sales reporting.',
        tags: ['POS', 'Inventory', 'Reporting'],
        imageAlt: 'Dragon Sha restaurant POS and order management interface screenshot'
      },
      ja: {
        name: 'Dragon Sha',
        badge: 'クライアント案件',
        shortDescription: '飲食店向けPOS・注文管理システム。',
        details: 'スピーディーなテーブル注文処理、メニュー管理、在庫連携、日次売上レポートを一元化するカスタムPOS・注文管理システムです。',
        tags: ['POS', '在庫管理', 'レポート'],
        imageAlt: 'Dragon Sha 飲食店向け注文管理システムの画面'
      }
    },
    {
      id: 'tron-ai',
      classification: 'internal',
      image: 'assets/solutions/projects/tron-ai.svg',
      isPreviewIllustration: true,
      externalUrl: '',
      en: {
        name: 'TRON AI',
        badge: 'Internal Product',
        shortDescription: 'AI interview practice and skill evaluation platform.',
        details: 'An internal Tech Titans product providing interactive AI-guided interview practice, structured competency evaluation, and downloadable PDF feedback reports.',
        tags: ['AI', 'Interview', 'PDF Report'],
        imageAlt: 'TRON AI interview practice platform UI illustration'
      },
      ja: {
        name: 'TRON AI',
        badge: '自社開発プロダクト',
        shortDescription: 'AI面接練習・スキル評価プラットフォーム。',
        details: '対話型AIによる模擬面接、スキル・適性の構造化評価、およびPDFフィードバックレポート出力を備えた自社開発プラットフォームです。',
        tags: ['AI', '面接対策', 'PDFレポート'],
        imageAlt: 'TRON AI 面接練習・評価プラットフォームのUIコンセプト画像'
      }
    },
    {
      id: 'never-lost-japan',
      classification: 'internal',
      image: 'assets/solutions/projects/never-lost-japan.svg',
      isPreviewIllustration: true,
      externalUrl: '',
      en: {
        name: 'Never Lost Japan',
        badge: 'Internal Product',
        shortDescription: 'Japanese learning platform for JLPT & daily use.',
        details: 'A structured Japanese language learning product combining JLPT-aligned study modules, practical daily conversation, and video-assisted lessons.',
        tags: ['Education', 'JLPT', 'Video'],
        imageAlt: 'Never Lost Japan Japanese learning platform UI illustration'
      },
      ja: {
        name: 'Never Lost Japan',
        badge: '自社開発プロダクト',
        shortDescription: 'JLPT対策・日常会話向けの日本語学習プラットフォーム。',
        details: 'JLPTレベル別カリキュラム、実践的な日常会話表現、動画レッスンを組み合わせた日本語学習プラットフォームです。',
        tags: ['教育', 'JLPT', '動画学習'],
        imageAlt: 'Never Lost Japan 日本語学習プラットフォームのUIコンセプト画像'
      }
    },
    {
      id: 'sakura-todo',
      classification: 'internal',
      image: 'assets/solutions/projects/sakura-todo.svg',
      isPreviewIllustration: true,
      externalUrl: '',
      en: {
        name: 'Sakura Todo',
        badge: 'Internal Product',
        shortDescription: 'Modern PWA todo app for study and daily life.',
        details: 'A lightweight, offline-capable Progressive Web App crafted with a calm aesthetic for organizing daily tasks, study goals, and personal routines.',
        tags: ['PWA', 'Productivity', 'Offline'],
        imageAlt: 'Sakura Todo PWA task management UI illustration'
      },
      ja: {
        name: 'Sakura Todo',
        badge: '自社開発プロダクト',
        shortDescription: '学習や日々のタスク管理に最適なモダンPWAアプリ。',
        details: 'オフライン動作に対応した軽量なプログレッシブウェブアプリ（PWA）。日々のタスクや学習目標を心地よく整理できます。',
        tags: ['PWA', 'タスク管理', 'オフライン'],
        imageAlt: 'Sakura Todo タスク管理PWAアプリのUIコンセプト画像'
      }
    }
  ];

  var FAQS = [
    {
      id: 'project-types',
      en: {
        question: 'What types of projects do you take on?',
        answer: 'We build custom business websites, web and mobile applications, e-commerce storefronts, POS/CRM/ERP operational systems, AI-assisted tools, and cloud deployment setups. We also support UI/UX design, SEO/AEO/GEO, and digital brand growth.'
      },
      ja: {
        question: 'どのようなプロジェクトに対応していますか？',
        answer: 'コーポレートサイトやWeb・モバイルアプリ、ECサイト、POS・CRM・ERPなどの業務システム、AI活用ツール、クラウド環境構築まで幅広く対応しています。UI/UXデザインやSEO/AEO/GEO、デジタルマーケティング支援も可能です。'
      }
    },
    {
      id: 'japan-sri-lanka',
      en: {
        question: 'Can you work with clients in Japan and Sri Lanka?',
        answer: 'Yes. Our engineering base is in Sri Lanka and we collaborate with clients in both Sri Lanka and Japan, as well as international teams. We support English and Japanese communication and structure workflows smoothly across time zones.'
      },
      ja: {
        question: '日本およびスリランカのクライアントと取引できますか？',
        answer: 'はい、可能です。スリランカの開発拠点をベースに、スリランカおよび日本、さらに海外のクライアントとも連携しています。英語・日本語でのコミュニケーションに対応し、時差を踏まえたスムーズな進行体制を整えています。'
      }
    },
    {
      id: 'project-timeline',
      en: {
        question: 'How long does a project usually take?',
        answer: 'Timelines depend on scope and complexity. A focused business website or MVP typically takes a few weeks, while custom operational systems or multi-platform applications take longer. After reviewing your requirements, we provide a clear milestone plan before starting.'
      },
      ja: {
        question: '開発期間は通常どのくらいかかりますか？',
        answer: '規模や要件によって異なります。小規模なWebサイトやMVPは数週間程度、カスタム業務システムやマルチプラットフォーム開発は数ヶ月単位となることが一般的です。要件をヒアリングした上で、着手前に明確なスケジュールをご提示します。'
      }
    },
    {
      id: 'maintenance-support',
      en: {
        question: 'Do you provide ongoing maintenance and support?',
        answer: 'Yes. Beyond initial delivery, we offer ongoing hosting management, security updates, performance monitoring, bug fixes, and iterative feature enhancements scoped to your operational needs.'
      },
      ja: {
        question: '公開後の保守・運用サポートはありますか？',
        answer: 'はい、提供しています。納品・公開後も、ご契約のサポート範囲に応じて、サーバー・クラウド運用、セキュリティアップデート、稼働監視、不具合対応、および機能改善を継続的にサポートします。'
      }
    },
    {
      id: 'get-quote',
      en: {
        question: 'How can we get a quote?',
        answer: 'Reach out through our contact page with a brief overview of your goals, challenges, or reference ideas. Even if your requirements are still early-stage, we can schedule an initial consultation to help scope the right solution and prepare a tailored estimate.'
      },
      ja: {
        question: '見積もりはどのように依頼できますか？',
        answer: 'お問い合わせページより、実現したいことや課題の概要をお送りください。要件がまだ固まっていない段階でも、初回ヒアリングを通じて最適な構成を整理し、お見積りをご提案いたします。'
      }
    }
  ];

  var SPRITE = '/assets/icons/carbon/sprite.svg';
  function cIcon(name, size, extra) {
    var s = size || 20;
    var cls = 'tt-icon tt-icon--' + s + (extra ? ' ' + extra : '');
    return '<svg class="' + cls + '" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" focusable="false"><use href="' + SPRITE + '#carbon-' + name + '"></use></svg>';
  }

  var ICON_MAP = {
    code: cIcon('code', 24),
    mobile: cIcon('mobile', 24),
    cart: cIcon('shopping-cart', 24),
    layers: cIcon('application', 24),
    ai: cIcon('machine-learning', 24),
    cloud: cIcon('cloud', 24),
    design: cIcon('color-palette', 24)
  };

  var openServiceId = null;
  var openFaqIds = new Set();

  function getLang() {
    if (window.TT_I18N && window.TT_I18N.getLang) {
      return window.TT_I18N.getLang() === 'ja' ? 'ja' : 'en';
    }
    return document.documentElement.lang === 'ja' ? 'ja' : 'en';
  }

  function ui(key) {
    var lang = getLang();
    return (UI_COPY[lang] && UI_COPY[lang][key]) || UI_COPY.en[key] || '';
  }

  function applySolTranslations() {
    var lang = getLang();
    document.documentElement.setAttribute('data-lang', lang);
    document.title = ui('metaTitle');
    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', ui('metaDesc'));

    document.querySelectorAll('[data-sol-i18n]').forEach(function (el) {
      var val = ui(el.getAttribute('data-sol-i18n'));
      if (val) el.textContent = val;
    });

    document.querySelectorAll('[data-sol-i18n-alt]').forEach(function (el) {
      var val = ui(el.getAttribute('data-sol-i18n-alt'));
      if (val) el.setAttribute('alt', val);
    });
  }

  function getProjectName(projectId) {
    var lang = getLang();
    var found = PROJECTS.find(function (p) { return p.id === projectId; });
    if (!found) return '';
    return (found[lang] || found.en).name;
  }

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /* ── RENDER 7 CONSOLIDATED SERVICES ──────────────────────────────────── */
  function renderServices() {
    var container = document.getElementById('tt-sol-services-list');
    if (!container) return;

    var lang = getLang();

    container.innerHTML = SERVICES.map(function (service, idx) {
      var copy = service[lang] || service.en;
      var isOpen = openServiceId === service.id;
      var panelId = 'tt-sol-svc-panel-' + service.id;
      var accentClass = service.accent ? 'tt-sol-service-card__icon--' + service.accent : '';
      var numLabel = '0' + (idx + 1);

      var relatedHtml = (service.relatedProjects || []).map(function (pid) {
        var name = getProjectName(pid);
        return name
          ? '<a href="#our-work" class="tt-sol-related-chip" data-open-project="' + pid + '">' + name + '</a>'
          : '';
      }).join('');

      var mediaHtml = service.image
        ? '<div class="tt-sol-service-panel__media" aria-hidden="true">' +
            '<img class="tt-sol-service-panel__img" data-bg-src="' + service.image + '" alt="" decoding="async" />' +
            '<div class="tt-sol-service-panel__scrim"></div>' +
          '</div>'
        : '<div class="tt-sol-service-panel__media tt-sol-service-panel__media--fallback" aria-hidden="true">' +
            '<div class="tt-sol-service-panel__fallback-glow"></div>' +
            '<div class="tt-sol-service-panel__scrim"></div>' +
          '</div>';

      return (
        '<article class="tt-sol-service-card ' + (isOpen ? 'is-open' : '') + ' tt-sol-service-card--' + (service.accent || 'cyan') + '" data-service-id="' + service.id + '">' +
          '<button type="button" class="tt-sol-service-card__trigger" aria-expanded="' + isOpen + '" aria-controls="' + panelId + '">' +
            '<span class="tt-sol-service-card__icon ' + accentClass + '" aria-hidden="true">' + (ICON_MAP[service.icon] || ICON_MAP.code) + '</span>' +
            '<span class="tt-sol-service-card__title-wrap">' +
              '<span class="tt-sol-service-card__title">' + copy.title + '</span>' +
            '</span>' +
            '<span class="tt-sol-service-card__summary">' + copy.shortDescription + '</span>' +
            '<span class="tt-sol-service-card__toggle" aria-hidden="true">' +
              '<span class="tt-sol-service-card__toggle-bar tt-sol-service-card__toggle-bar--h"></span>' +
              '<span class="tt-sol-service-card__toggle-bar tt-sol-service-card__toggle-bar--v"></span>' +
            '</span>' +
          '</button>' +
          '<div class="tt-sol-service-card__panel" id="' + panelId + '">' +
            '<div class="tt-sol-service-card__panel-inner">' +
              '<div class="tt-sol-service-panel__showcase">' +
                mediaHtml +
                '<div class="tt-sol-service-panel__content">' +
                  '<div class="tt-sol-service-panel__header tt-sol-anim-item">' +
                    '<span class="tt-sol-service-panel__num">' + numLabel + ' · ' + ui('overviewLabel') + '</span>' +
                    '<h3 class="tt-sol-service-panel__title">' + copy.title + '</h3>' +
                    '<p class="tt-sol-service-card__desc">' + copy.overview + '</p>' +
                  '</div>' +
                  '<div class="tt-sol-service-card__cols">' +
                    '<div class="tt-sol-anim-item">' +
                      '<h4 class="tt-sol-service-card__subhead">' + ui('needsLabel') + '</h4>' +
                      '<ul class="tt-sol-service-card__list">' +
                        copy.needs.map(function (n) { return '<li>' + n + '</li>'; }).join('') +
                      '</ul>' +
                    '</div>' +
                    '<div class="tt-sol-anim-item">' +
                      '<h4 class="tt-sol-service-card__subhead">' + ui('benefitsLabel') + '</h4>' +
                      '<ul class="tt-sol-service-card__list tt-sol-service-card__list--benefits">' +
                        copy.benefits.map(function (b) { return '<li>' + b + '</li>'; }).join('') +
                      '</ul>' +
                    '</div>' +
                  '</div>' +
                  '<div class="tt-sol-service-panel__caps tt-sol-anim-item">' +
                    '<h4 class="tt-sol-service-card__subhead">' + ui('capabilitiesLabel') + '</h4>' +
                    '<div class="tt-sol-tag-row">' +
                      copy.capabilities.map(function (c) { return '<span class="tt-sol-tag tt-sol-cap-item">' + c + '</span>'; }).join('') +
                    '</div>' +
                  '</div>' +
                  '<div class="tt-sol-service-card__footer tt-sol-anim-item">' +
                    '<div class="tt-sol-service-card__related">' +
                      (relatedHtml ? '<span>' + ui('relatedProjectsLabel') + ':</span> ' + relatedHtml : '') +
                    '</div>' +
                    '<a href="contact.html" class="tt-sol-btn tt-sol-btn--primary tt-sol-btn--sm tt-sol-service-panel__cta">' +
                      '<span>' + ui('consultCta') + '</span>' +
                      '<span aria-hidden="true">→</span>' +
                    '</a>' +
                  '</div>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');

    if (openServiceId) {
      var activeCard = container.querySelector('[data-service-id="' + openServiceId + '"]');
      if (activeCard) loadServicePanelImage(activeCard);
    }
  }

  function loadServicePanelImage(card) {
    var img = card.querySelector('.tt-sol-service-panel__img');
    if (!img) return;
    var src = img.getAttribute('data-bg-src');
    if (!src) return;

    if (!img.getAttribute('src')) {
      img.addEventListener('load', function () {
        img.classList.add('is-loaded');
      }, { once: true });
      img.addEventListener('error', function () {
        var media = img.closest('.tt-sol-service-panel__media');
        if (media) media.classList.add('tt-sol-service-panel__media--fallback');
        img.remove();
      }, { once: true });
      img.setAttribute('src', src);
    } else if (img.complete) {
      img.classList.add('is-loaded');
    }
  }

  function animatePanelOpen(card) {
    loadServicePanelImage(card);
    if (prefersReducedMotion() || !window.gsap) return;

    var animItems = card.querySelectorAll('.tt-sol-anim-item');
    var capTags = card.querySelectorAll('.tt-sol-cap-item');
    var img = card.querySelector('.tt-sol-service-panel__img');

    window.gsap.killTweensOf(animItems);
    window.gsap.killTweensOf(capTags);

    window.gsap.fromTo(animItems,
      { y: 14, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.42, stagger: 0.06, delay: 0.08, ease: 'power2.out', clearProps: 'transform,opacity' }
    );

    if (capTags.length) {
      window.gsap.fromTo(capTags,
        { y: 8, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.32, stagger: 0.03, delay: 0.18, ease: 'power2.out', clearProps: 'transform,opacity' }
      );
    }

    if (img) {
      window.gsap.killTweensOf(img);
      window.gsap.fromTo(img,
        { scale: 1.06 },
        { scale: 1, duration: 0.75, ease: 'power2.out', clearProps: 'transform' }
      );
    }
  }

  function toggleServiceCard(serviceId) {
    var container = document.getElementById('tt-sol-services-list');
    if (!container) return;

    var wasOpen = openServiceId === serviceId;
    var prevId = openServiceId;
    openServiceId = wasOpen ? null : serviceId;

    if (prevId) {
      var prevCard = container.querySelector('[data-service-id="' + prevId + '"]');
      if (prevCard) {
        prevCard.classList.remove('is-open');
        var prevBtn = prevCard.querySelector('.tt-sol-service-card__trigger');
        if (prevBtn) prevBtn.setAttribute('aria-expanded', 'false');
      }
    }

    if (!wasOpen) {
      var nextCard = container.querySelector('[data-service-id="' + serviceId + '"]');
      if (nextCard) {
        nextCard.classList.add('is-open');
        var nextBtn = nextCard.querySelector('.tt-sol-service-card__trigger');
        if (nextBtn) nextBtn.setAttribute('aria-expanded', 'true');
        animatePanelOpen(nextCard);
      }
    }
  }

  /* ── RENDER PROJECTS ─────────────────────────────────────────────────── */
  function renderProjects() {
    var grid = document.getElementById('tt-sol-projects-grid');
    if (!grid) return;

    var lang = getLang();

    var cardsHtml = PROJECTS.map(function (project) {
      var copy = project[lang] || project.en;
      var badgeClass = project.classification === 'client' ? 'tt-sol-badge--client' : 'tt-sol-badge--internal';
      var previewBadge = project.isPreviewIllustration
        ? '<span class="tt-sol-project-card__preview-pill">' + ui('conceptBadge') + '</span>'
        : '';

      return (
        '<article class="tt-sol-project-card" data-project-id="' + project.id + '">' +
          '<div class="tt-sol-project-card__media">' +
            '<img src="' + project.image + '" alt="' + copy.imageAlt + '" loading="lazy" />' +
            previewBadge +
          '</div>' +
          '<div class="tt-sol-project-card__body">' +
            '<div class="tt-sol-project-card__header">' +
              '<h3 class="tt-sol-project-card__title">' + copy.name + '</h3>' +
              '<span class="tt-sol-badge ' + badgeClass + '">' + copy.badge + '</span>' +
            '</div>' +
            '<p class="tt-sol-project-card__desc">' + copy.shortDescription + '</p>' +
            '<div class="tt-sol-project-card__footer">' +
              '<div class="tt-sol-tag-row">' +
                copy.tags.map(function (tag) { return '<span class="tt-sol-tag">' + tag + '</span>'; }).join('') +
              '</div>' +
              '<button type="button" class="tt-sol-project-card__action" data-open-project="' + project.id + '" aria-label="' + copy.name + ' — ' + ui('viewDetails') + '">' +
                cIcon('launch', 16) +
              '</button>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');

    var moreCardHtml =
      '<article class="tt-sol-project-card tt-sol-project-card--more">' +
        '<div class="tt-sol-project-card__more-icon" aria-hidden="true">' +
          cIcon('portfolio', 24) +
        '</div>' +
        '<h3 class="tt-sol-project-card__title">' + ui('moreTitle') + '</h3>' +
        '<p class="tt-sol-project-card__desc" style="flex:0;">' + ui('moreDesc') + '</p>' +
        '<a href="contact.html" class="tt-sol-discovery__helper-link" aria-label="' + ui('moreCta') + '">' +
          '<span>' + ui('moreCta') + '</span> <span aria-hidden="true">→</span>' +
        '</a>' +
      '</article>';

    grid.innerHTML = cardsHtml + moreCardHtml;
  }

  function openProjectModal(projectId) {
    var modal = document.getElementById('tt-sol-project-modal');
    var body = document.getElementById('tt-sol-modal-body');
    if (!modal || !body) return;

    var project = PROJECTS.find(function (p) { return p.id === projectId; });
    if (!project) return;

    var lang = getLang();
    var copy = project[lang] || project.en;
    var badgeClass = project.classification === 'client' ? 'tt-sol-badge--client' : 'tt-sol-badge--internal';

    body.innerHTML =
      '<img src="' + project.image + '" alt="' + copy.imageAlt + '" class="tt-sol-modal__img" />' +
      '<div class="tt-sol-project-card__header">' +
        '<h3 id="tt-sol-modal-title" class="tt-sol-project-card__title">' + copy.name + '</h3>' +
        '<span class="tt-sol-badge ' + badgeClass + '">' + copy.badge + '</span>' +
      '</div>' +
      '<p class="tt-sol-service-card__desc">' + copy.details + '</p>' +
      '<div class="tt-sol-tag-row" style="margin-bottom: 18px;">' +
        copy.tags.map(function (tag) { return '<span class="tt-sol-tag">' + tag + '</span>'; }).join('') +
      '</div>' +
      '<div class="tt-sol-service-card__footer">' +
        '<a href="contact.html" class="tt-sol-btn tt-sol-btn--primary tt-sol-btn--sm" data-modal-close>' +
          '<span>' + ui('ctaBtnPrimary') + '</span>' +
          '<span aria-hidden="true">→</span>' +
        '</a>' +
        (project.externalUrl
          ? '<a href="' + project.externalUrl + '" target="_blank" rel="noopener noreferrer" class="tt-sol-btn tt-sol-btn--glass tt-sol-btn--sm">' + ui('visitSite') + ' ↗</a>'
          : '') +
      '</div>';

    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    var closeBtn = modal.querySelector('.tt-sol-modal__close');
    if (closeBtn) closeBtn.focus();
  }

  function closeProjectModal() {
    var modal = document.getElementById('tt-sol-project-modal');
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = '';
  }

  /* ── RENDER FAQ ──────────────────────────────────────────────────────── */
  function renderFaq() {
    var container = document.getElementById('tt-sol-faq-list');
    if (!container) return;

    var lang = getLang();
    container.innerHTML = FAQS.map(function (item) {
      var copy = item[lang] || item.en;
      var isOpen = openFaqIds.has(item.id);
      var panelId = 'tt-sol-faq-panel-' + item.id;

      return (
        '<article class="tt-sol-faq-item ' + (isOpen ? 'is-open' : '') + '" data-faq-id="' + item.id + '">' +
          '<button type="button" class="tt-sol-faq-item__trigger" aria-expanded="' + isOpen + '" aria-controls="' + panelId + '">' +
            '<span>' + copy.question + '</span>' +
            cIcon('chevron-down', 20, 'tt-sol-faq-item__chevron') +
          '</button>' +
          '<div class="tt-sol-faq-item__panel" id="' + panelId + '">' +
            '<div class="tt-sol-faq-item__panel-inner">' +
              '<p class="tt-sol-faq-item__answer">' + copy.answer + '</p>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  /* ── LEGACY HASH & QUERY COMPATIBILITY ───────────────────────────────── */
  function openLegacyCategory(cat) {
    if (!cat || cat === 'all') return;
    var match = SERVICES.find(function (s) {
      return (s.legacyCategories || []).indexOf(cat) !== -1 || s.id === cat;
    });
    if (match && openServiceId !== match.id) {
      toggleServiceCard(match.id);
    }
  }

  function handleInitialHashAndQuery() {
    var params = new URLSearchParams(window.location.search);
    var cat = params.get('cat');
    if (cat) openLegacyCategory(cat);

    var h = (window.location.hash || '').replace('#', '').toLowerCase();
    var service = SERVICES.find(function (entry) { return entry.id === h; });
    if (service) {
      openLegacyCategory(service.id);
      var card = document.querySelector('[data-service-id="' + service.id + '"]');
      if (card) requestAnimationFrame(function () {
        card.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
      });
    } else if (h === 'work' || h === 'our-work') {
      var workEl = document.getElementById('our-work');
      if (workEl) setTimeout(function () { workEl.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' }); }, 120);
    } else if (h === 'services' || h === 'our-services') {
      var svcEl = document.getElementById('our-services');
      if (svcEl) setTimeout(function () { svcEl.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' }); }, 120);
    }
  }

  /* ── ANIMATIONS (GSAP + Particles + Sakura Petals) ───────────────────── */
  function initHeroParticles() {
    var canvas = document.getElementById('tt-sol-hero-particles');
    var hero = document.getElementById('top');
    if (!canvas || !hero) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var width = 0, height = 0, rafId = null, isHeroVisible = true;
    var particles = [];
    for (var i = 0; i < 34; i += 1) {
      particles.push({
        x: Math.random(),
        y: Math.random(),
        r: Math.random() * 1.8 + 0.7,
        vx: (Math.random() - 0.5) * 0.00025,
        vy: -Math.random() * 0.00035 - 0.0001,
        hue: Math.random() > 0.45 ? '0, 229, 255' : '192, 132, 252',
        alpha: Math.random() * 0.55 + 0.2
      });
    }

    function resize() {
      var rect = hero.getBoundingClientRect();
      width = canvas.width = Math.max(1, Math.floor(rect.width));
      height = canvas.height = Math.max(1, Math.floor(rect.height));
    }

    function step() {
      if (!isHeroVisible) { rafId = null; return; }
      ctx.clearRect(0, 0, width, height);
      for (var j = 0; j < particles.length; j += 1) {
        var p = particles[j];
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -0.02) p.y = 1.02;
        if (p.x < -0.02) p.x = 1.02;
        if (p.x > 1.02) p.x = -0.02;
        ctx.beginPath();
        ctx.arc(p.x * width, p.y * height, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + p.hue + ', ' + p.alpha + ')';
        ctx.fill();
      }
      rafId = requestAnimationFrame(step);
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });
    if ('IntersectionObserver' in window) {
      var obs = new IntersectionObserver(function (entries) {
        isHeroVisible = entries[0] ? entries[0].isIntersecting : true;
        if (isHeroVisible && !rafId) rafId = requestAnimationFrame(step);
      }, { threshold: 0.05 });
      obs.observe(hero);
    }
    rafId = requestAnimationFrame(step);
  }

  function initSakuraPetals() {
    var container = document.getElementById('tt-sol-hero-petals');
    if (!container) return;
    for (var i = 0; i < 10; i += 1) {
      var img = document.createElement('img');
      img.src = 'assets/solutions/effects/sakura-petal.svg';
      img.alt = '';
      img.className = 'tt-sol-petal';
      img.style.left = (8 + Math.random() * 84) + '%';
      img.style.animationDuration = (9 + Math.random() * 7) + 's';
      img.style.animationDelay = (-Math.random() * 10) + 's';
      var sz = (12 + Math.random() * 10) + 'px';
      img.style.width = sz;
      img.style.height = sz;
      container.appendChild(img);
    }
  }

  function initAnimations() {
    if (prefersReducedMotion()) return;
    try {
      initHeroParticles();
      initSakuraPetals();

      if (window.gsap) {
        if (window.ScrollTrigger) window.gsap.registerPlugin(window.ScrollTrigger);

        window.gsap.from('.tt-sol-hero__content > *', {
          y: 22, opacity: 0, duration: 0.75, stagger: 0.09, ease: 'power3.out', clearProps: 'transform'
        });
        window.gsap.from('.tt-sol-prop-item', {
          y: 16, opacity: 0, duration: 0.6, stagger: 0.08, delay: 0.25, ease: 'power2.out', clearProps: 'transform'
        });

        if (window.ScrollTrigger) {
          var parallaxEl = document.querySelector('[data-parallax]');
          if (parallaxEl) {
            window.gsap.to(parallaxEl, {
              yPercent: 10, ease: 'none',
              scrollTrigger: { trigger: '#top', start: 'top top', end: 'bottom top', scrub: true }
            });
          }
          window.gsap.utils.toArray('.tt-sol-section-head').forEach(function (head) {
            window.gsap.from(head, {
              y: 22, opacity: 0, duration: 0.65, ease: 'power2.out', clearProps: 'transform',
              scrollTrigger: { trigger: head, start: 'top 86%', once: true }
            });
          });
          window.gsap.from('.tt-sol-service-card', {
            y: 16, opacity: 0, duration: 0.5, stagger: 0.055, ease: 'power2.out', clearProps: 'transform',
            scrollTrigger: { trigger: '.tt-sol-services-list', start: 'top 86%', once: true }
          });
          window.gsap.from('.tt-sol-flag-card', {
            y: 14, opacity: 0, duration: 0.45, stagger: 0.03, ease: 'power2.out', clearProps: 'transform',
            scrollTrigger: { trigger: '.tt-sol-global__flags-grid', start: 'top 86%', once: true }
          });
          window.gsap.from('.tt-sol-benefit-card', {
            y: 18, opacity: 0, duration: 0.55, stagger: 0.07, ease: 'power2.out', clearProps: 'transform',
            scrollTrigger: { trigger: '.tt-sol-global__benefits-grid', start: 'top 86%', once: true }
          });
        }
      }
    } catch (err) {
      console.warn('Solutions animations skipped:', err);
    }
  }

  /* ── INIT ────────────────────────────────────────────────────────────── */
  function init() {
    applySolTranslations();
    renderServices();
    renderProjects();
    renderFaq();
    handleInitialHashAndQuery();
    window.addEventListener('hashchange', handleInitialHashAndQuery);
    initAnimations();

    /* Service expand/collapse (single expanded panel at a time, in-place DOM toggle) */
    var svcContainer = document.getElementById('tt-sol-services-list');
    if (svcContainer) {
      svcContainer.addEventListener('click', function (e) {
        var trigger = e.target.closest('.tt-sol-service-card__trigger');
        if (!trigger) return;
        var card = trigger.closest('.tt-sol-service-card');
        if (!card) return;
        var id = card.getAttribute('data-service-id');
        if (!id) return;
        toggleServiceCard(id);
      });
    }

    /* FAQ expand/collapse */
    var faqContainer = document.getElementById('tt-sol-faq-list');
    if (faqContainer) {
      faqContainer.addEventListener('click', function (e) {
        var trigger = e.target.closest('.tt-sol-faq-item__trigger');
        if (!trigger) return;
        var item = trigger.closest('.tt-sol-faq-item');
        if (!item) return;
        var id = item.getAttribute('data-faq-id');
        if (!id) return;
        if (openFaqIds.has(id)) openFaqIds.delete(id);
        else openFaqIds.add(id);
        renderFaq();
      });
    }

    /* Project Modal & Legacy Footer Links */
    document.addEventListener('click', function (e) {
      var openBtn = e.target.closest('[data-open-project]');
      if (openBtn) {
        var pid = openBtn.getAttribute('data-open-project');
        if (pid) openProjectModal(pid);
        return;
      }
      if (e.target.closest('[data-modal-close]')) {
        closeProjectModal();
        return;
      }
      var fl = e.target.closest('[data-filter-link]');
      if (fl) {
        var cat = fl.getAttribute('data-filter-link');
        if (cat) openLegacyCategory(cat);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeProjectModal();
    });

    /* Sync with site-wide EN/JA switcher */
    document.addEventListener('click', function (e) {
      if (e.target.closest('.tt-lang-btn')) {
        setTimeout(function () {
          applySolTranslations();
          renderServices();
          renderProjects();
          renderFaq();
        }, 10);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
