/* Bilingual public service catalogue shared by Home and Solutions. */
(function () {
  'use strict';
  window.ttServiceCatalogue = [
    {
      id: 'web-development',
      legacyCategories: ['web-mobile'],
      icon: 'code',
      accent: 'cyan',
      image: 'assets/solutions/services/service-web-development.webp',
      homeImage: 'assets/home/services/home-service-web-development.webp',
      homeAccent: 'blue',
      relatedProjects: ['nijo-tours', 'never-lost-japan'],
      en: {
        title: 'Web Development',
        shortDescription: 'Corporate websites, multilingual portals, booking platforms and custom web applications.',
        overview: 'We design and engineer fast, accessible corporate websites and tailored web applications built around your customer journeys, brand credibility, and long-term operational growth.',
        needs: [
          'Modernizing an outdated corporate website or launching bilingual EN/JA brand portals',
          'Building customer portals, reservation systems, or interactive booking platforms',
          'High-converting product landing pages with clean technical SEO foundations'
        ],
        benefits: [
          'Faster page loads, mobile-ready responsiveness, and stronger search visibility',
          'Maintainable architecture that scales smoothly from launch site to full web platform',
          'Streamlined inquiry, booking, and content management workflows'
        ],
        capabilities: [
          'Corporate & Business Websites',
          'Landing Pages',
          'Multilingual Websites (EN / JA)',
          'Custom Web Applications',
          'Customer Portals',
          'Booking Platforms',
          'Responsive Web Development',
          'Spring Boot & Modern Frontend'
        ],
        imageAlt: 'Modern web development workstation displaying clean corporate website layouts and code editor'
      },
      ja: {
        title: 'Webサイト・Webアプリ開発',
        shortDescription: 'コーポレートサイト、多言語ポータル、予約基盤、カスタムWebアプリの設計・開発。',
        overview: '企業の信頼性を高める高速でアクセシブルなコーポレートサイトから、予約システムや顧客ポータルなどのカスタムWebアプリケーションまで一貫して設計・開発します。',
        needs: [
          'コーポレートサイトの刷新や日英バイリンガル対応ポータルの立ち上げ',
          '顧客向けポータルサイト、会員機能、オンライン予約基盤の構築',
          '集客・コンバージョンを意識したランディングページと検索基盤の整備'
        ],
        benefits: [
          '高速な表示速度とレスポンシブ設計による快適なユーザー体験',
          'Webサイトから業務連携型Webアプリまで段階的に拡張できる堅牢な設計',
          '問い合わせ・予約・コンテンツ更新の運用負荷を軽減'
        ],
        capabilities: [
          'コーポレート・事業サイト',
          'ランディングページ',
          '多言語Webサイト (日英対応)',
          'カスタムWebアプリ開発',
          '顧客・会員ポータル',
          '予約プラットフォーム',
          'レスポンシブWeb設計',
          'Spring Boot / モダンフロントエンド'
        ],
        imageAlt: 'コーポレートWebサイトのレイアウトとコードエディタを表示したモダンなWeb開発環境'
      }
    },
    {
      id: 'mobile-app-development',
      legacyCategories: [],
      icon: 'mobile',
      accent: 'blue',
      image: 'assets/solutions/services/service-mobile-development.webp',
      homeImage: 'assets/home/services/home-service-mobile-development.webp',
      homeAccent: 'teal',
      relatedProjects: ['sakura-todo', 'never-lost-japan'],
      en: {
        title: 'Mobile App Development',
        shortDescription: 'Android, iOS, cross-platform applications and Progressive Web Apps (PWA).',
        overview: 'We build reliable, intuitive mobile experiences across Android, iOS, cross-platform codebases, and Progressive Web Apps—designed for smooth performance even in variable connectivity.',
        needs: [
          'Reaching customers on both iOS and Android without duplicating engineering effort',
          'Launching lightweight, installable Progressive Web Apps with offline support',
          'Equipping field teams or learners with clean, responsive mobile interfaces'
        ],
        benefits: [
          'Consistent user experience across smartphones, tablets, and mobile browsers',
          'Offline-capable data sync and fast, responsive touch interactions',
          'Faster time-to-market with maintainable cross-platform architecture'
        ],
        capabilities: [
          'Android Applications',
          'iOS Applications',
          'Cross-Platform Applications',
          'Progressive Web Apps (PWA)',
          'Mobile Application Interfaces',
          'Offline Sync & Storage'
        ],
        imageAlt: 'Two modern smartphones on a dark slate desk displaying clean mobile application interfaces'
      },
      ja: {
        title: 'モバイルアプリ開発',
        shortDescription: 'Android、iOS、クロスプラットフォーム、PWA対応のモバイルアプリ構築。',
        overview: 'Android・iOS向けアプリ、クロスプラットフォーム開発、プログレッシブウェブアプリ（PWA）まで、通信環境を問わず快適に動作するモバイル体験を提供します。',
        needs: [
          'iOSとAndroidの双方へ効率よくサービスを展開したい',
          'オフラインでも動作する軽量なPWA（プログレッシブウェブアプリ）を導入したい',
          '現場スタッフや学習者向けの直感的なモバイルUIを構築したい'
        ],
        benefits: [
          '端末やOSを問わない一貫した操作性と高い視認性',
          'オフライン同期やプッシュ通知による高い継続利用率',
          '保守しやすいクロスプラットフォーム構成による開発スピード向上'
        ],
        capabilities: [
          'Androidアプリ開発',
          'iOSアプリ開発',
          'クロスプラットフォーム開発',
          'プログレッシブウェブアプリ (PWA)',
          'モバイルUI設計',
          'オフライン同期・ローカル保存'
        ],
        imageAlt: 'ダークスレートデスク上に配置された2台のスマートフォンとモダンなモバイルアプリ画面'
      }
    },
    {
      id: 'ecommerce-development',
      legacyCategories: ['ecommerce'],
      icon: 'cart',
      accent: 'cyan',
      image: 'assets/solutions/services/service-ecommerce.webp',
      homeImage: 'assets/home/services/home-service-ecommerce.webp',
      homeAccent: 'cyan',
      relatedProjects: ['dragon-sha-pos', 'nijo-tours'],
      en: {
        title: 'E-commerce Development',
        shortDescription: 'Online stores, product catalogues, payment integration and retail commerce systems.',
        overview: 'End-to-end e-commerce platforms that connect clean digital storefronts with secure payment gateways, order management, customer accounts, and real-time retail inventory.',
        needs: [
          'Launching a branded online store with flexible product catalogues and variants',
          'Integrating local or international payment gateways and streamlined checkout flows',
          'Synchronizing online orders with physical store stock and fulfillment'
        ],
        benefits: [
          'Frictionless shopping cart and checkout experience that improves conversion',
          'Unified visibility across orders, customer accounts, and product inventory',
          'Reduced manual order entry between web storefronts and retail operations'
        ],
        capabilities: [
          'Online Stores',
          'Product Catalogues',
          'Payment Integration',
          'Order Management',
          'Customer Accounts',
          'Shopping Cart Systems',
          'Retail Commerce Solutions'
        ],
        imageAlt: 'E-commerce storefront and retail workspace'
      },
      ja: {
        title: 'ECサイト構築',
        shortDescription: 'オンラインストア、商品カタログ、決済連携、受注・顧客管理の統合構築。',
        overview: '魅力的なストアフロントから、決済ゲートウェイ連携、受注管理、会員アカウント、店舗在庫との同期まで、実務に即したEC・リテール基盤を構築します。',
        needs: [
          'ブランドの世界観に合ったオンラインストアや商品カタログを構築したい',
          '国内外の決済手段に対応したスムーズなチェックアウトを導入したい',
          'ECの受注データと実店舗の在庫・出荷管理を一元化したい'
        ],
        benefits: [
          '分かりやすいカート導線と決済体験による購入率の向上',
          '注文状況・顧客情報・商品在庫のリアルタイムな一元管理',
          '手作業による受注転記や在庫ズレの削減'
        ],
        capabilities: [
          'オンラインストア構築',
          '商品カタログ管理',
          '決済ゲートウェイ連携',
          '受注・配送管理',
          '顧客アカウント機能',
          'ショッピングカート設計',
          'リテール・店舗連携'
        ],
        imageAlt: 'ECサイト・オンラインリテール開発のイメージ'
      }
    },
    {
      id: 'business-software-development',
      legacyCategories: ['business-systems'],
      icon: 'layers',
      accent: 'purple',
      image: 'assets/solutions/services/service-business-software.webp',
      homeImage: 'assets/home/services/home-service-business-software.webp',
      homeAccent: 'purple',
      relatedProjects: ['dragon-sha-pos', 'tron-ai'],
      en: {
        title: 'Business Software Development',
        shortDescription: 'POS, inventory, CRM, ERP, SaaS platforms, dashboards and API integrations.',
        overview: 'Practical operational software tailored to how your organization actually works—replacing fragmented spreadsheets with connected POS, inventory, CRM, ERP, and SaaS platforms.',
        needs: [
          'Unifying retail POS billing, stock tracking, and daily shift reporting',
          'Building custom CRM/ERP hubs or multi-tenant SaaS products around specific workflows',
          'Connecting accounting, shipping, payment, and legacy systems via clean APIs'
        ],
        benefits: [
          'Eliminates manual spreadsheet reconciliation and duplicate data entry',
          'Real-time operational visibility through role-based dashboards and PDF/CSV reports',
          'Reliable system-to-system data synchronization with clear audit trails'
        ],
        capabilities: [
          'POS Systems',
          'Inventory Management',
          'CRM & ERP Systems',
          'Business Management Platforms',
          'SaaS Development',
          'Reporting Dashboards',
          'API & System Integration'
        ],
        imageAlt: 'Modern business operations environment with POS terminal and management dashboard'
      },
      ja: {
        title: '業務システム開発',
        shortDescription: 'POS、在庫管理、CRM/ERP、SaaS構築、管理ダッシュボード、API連携。',
        overview: '現場の実務フローに合わせて設計するカスタム業務システム。POS・在庫管理、CRM/ERP、SaaS基盤、外部API連携により、表計算中心の属人化業務から脱却します。',
        needs: [
          '店舗のPOS会計・注文連携・在庫アラート・日次売上集計を一元化したい',
          '自社業務にフィットするCRM/ERPや、マルチテナント型SaaS製品を開発したい',
          '会計・配送・決済などの既存システムをAPIで安全に連携させたい'
        ],
        benefits: [
          '手作業による集計・転記ミスを削減し、現場の作業時間を短縮',
          '権限管理付きのダッシュボードや帳票出力で経営状況を即座に把握',
          '監査ログやリトライ制御を備えた安定したシステム間データ連携'
        ],
        capabilities: [
          'POSレジシステム',
          '在庫・発注管理',
          'CRM / ERP構築',
          '統合業務管理プラットフォーム',
          'SaaSプラットフォーム開発',
          '分析・レポートダッシュボード',
          'API・外部システム連携'
        ],
        imageAlt: 'POS端末と業務管理ダッシュボードを備えたビジネス運用環境'
      }
    },
    {
      id: 'ai-automation',
      legacyCategories: ['ai-automation'],
      icon: 'ai',
      accent: 'cyan',
      image: 'assets/solutions/services/service-ai-automation.webp',
      homeImage: 'assets/home/services/home-service-ai-automation.webp',
      homeAccent: 'pink',
      relatedProjects: ['tron-ai'],
      en: {
        title: 'AI & Automation',
        shortDescription: 'AI assistants, RAG search, document processing and workflow automation.',
        overview: 'Applied AI and deterministic workflow automation designed for measurable operational utility—combining knowledge-base retrieval, document processing, and automated pipelines with clear guardrails.',
        needs: [
          'Deploying internal AI assistants or customer chatbots grounded in verified company docs',
          'Automating repetitive lead routing, approvals, document summarization, and data sync',
          'Building structured AI evaluation, training, or intelligent decision-support tools'
        ],
        benefits: [
          'Frees teams from repetitive manual processing so they focus on higher-value work',
          'Faster, more accurate information retrieval across internal knowledge bases',
          'Predictable, auditable automation workflows with clear human-in-the-loop controls'
        ],
        capabilities: [
          'AI Assistants & Chatbots',
          'RAG Information Retrieval',
          'Document Processing',
          'Business Workflow Automation',
          'Intelligent Business Tools',
          'Repetitive Task Automation'
        ],
        imageAlt: 'Modern software workstation showing workflow automation and document processing'
      },
      ja: {
        title: 'AI活用・業務自動化',
        shortDescription: 'AIアシスタント、RAG検索、書類処理、業務ワークフロー自動化の実装。',
        overview: '社内ナレッジ検索（RAG）、書類処理、構造化評価などの応用AIと、確実性の高い業務ワークフロー自動化を組み合わせ、明確なガードレールのもとで実務効率を高めます。',
        needs: [
          '社内資料やマニュアルに基づくAIアシスタント・チャットボットを導入したい',
          '問い合わせ振り分け、書類要約、定型レポートなどの繰り返し作業を自動化したい',
          'AIによる面接練習・スキル評価など、業務特化型のインテリジェントツールを作りたい'
        ],
        benefits: [
          '定型的な手作業を削減し、担当者が付加価値の高い業務に集中可能',
          'RAG基盤により社内ドキュメントから必要な情報を迅速・正確に抽出',
          'ログ管理と確認フローを備えた安全で再現性の高い自動化'
        ],
        capabilities: [
          'AIアシスタント・チャットボット',
          'RAGナレッジ検索基盤',
          'ドキュメント処理・要約',
          '業務ワークフロー自動化',
          '業務特化型AIツール',
          '定型タスク・バッチ自動化'
        ],
        imageAlt: 'ワークフロー自動化とデジタル文書処理を行うモダンな開発ワークステーション'
      }
    },
    {
      id: 'cloud-technical-support',
      legacyCategories: ['cloud-devops'],
      icon: 'cloud',
      accent: 'blue',
      image: 'assets/solutions/services/service-cloud-support.webp',
      homeImage: 'assets/home/services/home-service-cloud-support.webp',
      homeAccent: 'blue',
      relatedProjects: ['nijo-tours', 'tron-ai'],
      en: {
        title: 'Cloud & Technical Support',
        shortDescription: 'Cloud deployment, Docker, CI/CD, monitoring, maintenance and ongoing support.',
        overview: 'Dependable cloud infrastructure, containerized deployment, automated CI/CD pipelines, and post-launch technical support tailored to your agreed operational scope.',
        needs: [
          'Setting up secure cloud hosting, SSL/CDN, and reproducible Docker environments',
          'Automating build, test, and staging/production release pipelines (CI/CD)',
          'Keeping live software healthy with monitoring, security updates, and bug fixes'
        ],
        benefits: [
          'Predictable, repeatable deployments with clean staging verification and rollback paths',
          'Proactive error monitoring, dependency patching, and structured backup routines',
          'Responsive technical support and iterative enhancements aligned to your support plan'
        ],
        capabilities: [
          'Cloud Deployment & Hosting Assistance',
          'Docker Deployment',
          'CI/CD Pipelines',
          'Software Maintenance',
          'Uptime & Error Monitoring',
          'Bug Fixes & Security Updates',
          'Ongoing Technical Support'
        ],
        imageAlt: 'Modern enterprise data center server racks with neatly routed fiber-optic networking'
      },
      ja: {
        title: 'クラウド・運用保守',
        shortDescription: 'クラウド構築、Docker・CI/CD整備、監視、セキュリティ更新・技術サポート。',
        overview: 'クラウド環境の構築、Dockerコンテナ化、CI/CDパイプライン整備から、公開後の稼働監視、セキュリティアップデート、不具合対応まで運用体制に合わせて支援します。',
        needs: [
          'クラウドサーバー、SSL/CDN、Dockerベースの再現性の高い環境を整えたい',
          'ステージング検証から本番反映までのビルド・デプロイ（CI/CD）を自動化したい',
          '公開後の障害監視、脆弱性パッチ適用、継続的な不具合修正・技術支援を受けたい'
        ],
        benefits: [
          '手順化された安全なリリースとロールバック体制による運用リスク低減',
          'エラー監視・定期バックアップ・依存関係更新による安定したシステム維持',
          'ご契約のサポート範囲に応じた迅速な技術対応と継続的改善'
        ],
        capabilities: [
          'クラウド構築・ホスティング支援',
          'Dockerコンテナ運用',
          'CI/CDパイプライン構築',
          'ソフトウェア保守',
          '稼働・エラー監視',
          '不具合修正・セキュリティ更新',
          '継続的テクニカルサポート'
        ],
        imageAlt: '整理された光ファイバー配線と青いステータスライトを備えたエンタープライズデータセンター'
      }
    },
    {
      id: 'design-digital-marketing',
      legacyCategories: ['design-marketing'],
      icon: 'design',
      accent: 'purple',
      image: 'assets/solutions/services/service-design-marketing.webp',
      homeImage: 'assets/home/services/home-service-design-marketing.webp',
      homeAccent: 'yellow',
      relatedProjects: ['sakura-todo', 'nijo-tours'],
      en: {
        title: 'Design & Digital Marketing',
        shortDescription: 'UI/UX & brand visual design paired with SEO, AEO, GEO and social marketing.',
        overview: 'We combine clear, accessible digital product design with structured search and social marketing—keeping interface craft and growth marketing distinct yet tightly aligned.',
        needs: [
          'Redesigning web or app interfaces for clarity across English and Japanese audiences',
          'Establishing a cohesive brand visual system, component library, and interactive prototypes',
          'Improving discoverability across search engines (SEO), answer engines (AEO/GEO), and social channels'
        ],
        benefits: [
          'Design: Intuitive, WCAG-conscious interfaces that reduce user friction and build trust',
          'Marketing: Structured Schema.org and content architecture built for modern AI & search discovery',
          'Consistent bilingual brand presence across web products and social campaigns'
        ],
        capabilities: [
          'Design · UI/UX & Digital Design',
          'Design · Brand Visual Design',
          'Design · Design Systems & Prototypes',
          'Marketing · Technical SEO',
          'Marketing · AEO & GEO Optimization',
          'Marketing · Social Media Management & Marketing',
          'Marketing · Digital Marketing Campaigns'
        ],
        imageAlt: 'Creative studio workspace with UI/UX design mockups and marketing previews'
      },
      ja: {
        title: 'デザイン・デジタルマーケティング',
        shortDescription: 'UI/UX・ブランドデザインと、SEO/AEO/GEO・SNSマーケティングを両立。',
        overview: '使いやすく洗練されたUI/UX・ブランドデザインと、検索・AI検索・SNSでの発見性を高めるデジタルマーケティングを、それぞれの専門性を明確に分けて提供します。',
        needs: [
          '英語・日本語双方のユーザーにとって見やすく直感的なUI/UXへ刷新したい',
          '統一感のあるブランドビジュアル、デザインシステム、プロトタイプを整備したい',
          '検索エンジン（SEO）やAI検索（AEO/GEO）、SNSを通じた認知・集客を強化したい'
        ],
        benefits: [
          'デザイン面：アクセシビリティと視認性に優れたUIで離脱を防ぎ信頼性を向上',
          'マーケティング面：Schema.org構造化データとAEO/GEO設計で現代の検索導線に対応',
          'WebプロダクトとSNS発信で一貫した日英ブランド体験を実現'
        ],
        capabilities: [
          'デザイン · UI/UX・デジタルデザイン',
          'デザイン · ブランドビジュアル設計',
          'デザイン · デザインシステム・試作',
          '集客 · テクニカルSEO',
          '集客 · AEO・GEO対策',
          '集客 · SNS運用・SNSマーケティング',
          '集客 · デジタルマーケティング支援'
        ],
        imageAlt: 'UI/UXデザインモックアップとSNSプレビューを扱うクリエイティブスタジオ'
      }
    }
  ];
})();
