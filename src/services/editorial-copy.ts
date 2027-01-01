// Exact legacy strings only. Changes in Admin immediately supersede these fallbacks.
// Never rewrite the owner's records or infer translations from position or ID.
const legacy: Record<string,string> = {
  "We follow a structured 6-step process: Discovery → Design → Development → Testing → Launch → Support. Each phase has clear deliverables and sign-offs.": "We follow a structured process from discovery and design through development, testing, launch and support.",
  "Timelines vary by scope. A standard web application takes 4–8 weeks; complex enterprise systems can take 3–6 months. We always provide detailed project plans upfront.": "Timelines vary by scope and requirements. Please discuss milestones with us before work begins.",
  "You'll have a dedicated project manager and direct Slack/WhatsApp access. We hold weekly progress calls and provide live progress dashboards.": "Please agree on communication channels, progress updates and meeting frequency with us before kickoff.",
  "Yes — all projects include a 30-day bug-fix warranty, and we offer ongoing maintenance and support packages.": "Please discuss maintenance options, coverage and duration with us before launch.",
  "Wireframes and high-fidelity prototypes reviewed and approved before any code is written.": "Wireframes and prototypes are reviewed with you before implementation begins.",
  "Agile sprints with weekly demos. Clean, documented, and test-covered code.": "We share progress in short development cycles and document and test the code.",
  "Manual and automated testing across all devices and browsers.": "We use manual and automated testing on the agreed devices and browsers.",
  "Zero-downtime deployment to your preferred cloud or server.": "We plan deployment to your preferred cloud or server.",
  "30-day warranty plus ongoing monitoring, updates, and feature additions.": "Discuss monitoring, maintenance, updates and additional features with us.",
  "Founder & CEO of Tech Titans Software Solutions. Passionate full stack developer focused on building modern web applications, business systems, AI-powered solutions, and scalable digital experiences with Japanese precision and Sri Lankan creativity.": "Founder and CEO of Tech Titans Software, focused on web applications, business systems and AI solutions.",
  "POS System Successfully Delivered Website Launch Coming Soon": "POS system delivered"
};

const japanese: Record<string,string> = {
  "What technologies do you specialise in?": "どのような技術を得意としていますか？",
  "We specialise in Java/Spring Boot, React, Vue.js, Node.js, Python, MySQL, PostgreSQL, Docker, Kubernetes, and cloud platforms like AWS and GCP.": "Java（Spring Boot）、React、Vue.js、Node.js、Python、MySQL、PostgreSQL、Docker、Kubernetes、AWS、GCP などに対応しています。",
  "What is your development process?": "開発はどのように進みますか？",
  "Do you build mobile apps as well?": "モバイルアプリの開発も依頼できますか？",
  "Yes — we build cross-platform mobile apps using React Native and Flutter alongside our web application services.": "はい。ウェブアプリに加え、React Native や Flutter を使ったクロスプラットフォームアプリも開発しています。",
  "How long does a typical project take?": "開発期間はどのくらいですか？",
  "How do you handle project communication?": "プロジェクト中の連絡方法を教えてください。",
  "Do you provide post-launch support?": "公開後のサポートはありますか？",
  "Can you work with our existing codebase?": "既存のシステムも改修できますか？",
  "Absolutely. We regularly modernise and extend legacy systems, conduct code audits, and migrate applications to modern stacks.": "はい。既存のコードを確認し、機能拡張や新しい技術への移行をお手伝いします。",
  "Discovery & Planning": "ヒアリングと計画",
  "We analyse your requirements, map business logic, and define technical architecture.": "ご要望と業務の流れを整理し、システムの構成を検討します。",
  "UI/UX Design": "UI・UX 設計",
  "Development": "開発",
  "Quality Assurance": "品質保証",
  "Launch & Deployment": "公開・導入",
  "Support & Maintenance": "運用・保守",
  "Founder & CEO": "創業者・最高経営責任者（CEO）",
  "Co-Founder & CTO": "共同創業者・最高技術責任者（CTO）",
  "Co-Founder and Chief Technology Officer at Tech Titans Software Solutions, leading system architecture, cloud infrastructure, scalable backend engineering, and advanced technology innovation.": "Tech Titans Software の共同創業者。システム設計、クラウド基盤、拡張性の高いバックエンドの開発を統括しています。",
  "leadership": "経営チーム",
  "Ongoing": "継続対応",
  "1 week": "1週間",
  "1-2 weeks": "1〜2週間",
  "4-12 weeks": "4〜12週間",
  "Restaurant POS System": "飲食店向けPOSシステム",
  "Food & Restaurant": "飲食業",
  "POS System Development": "POSシステム開発",
  "Modern Dashboard": "管理ダッシュボード",
  "Mobile Management": "モバイル端末での管理",
  "Upcoming Website": "ウェブサイト",
  "Travel & Tour Guide Web App": "旅行・観光ガイドのウェブアプリ",
  "Travel & Tourism": "旅行・観光業",
  "Travel Web Application Development": "旅行予約ウェブアプリ開発",
  "Live Project": "公開中",
  "Visit Website": "サイトを見る",
  "Travel Booking Platform": "旅行予約プラットフォーム",
  "Modern UI/UX": "使いやすい画面設計",
  "Responsive Design": "レスポンシブデザイン",
  "Japan Tour Showcase": "日本国内ツアーの紹介",
  "Tech Titans is a premium software engineering company connecting innovation between Japan and Sri Lanka.": "Tech Titans Software は日本とスリランカをつなぐソフトウェア開発会社です。",
  "We follow a structured process from discovery and design through development, testing, launch and support.": "要件整理、設計、開発、テスト、公開、運用支援の各段階で成果物と確認事項を共有します。",
  "Timelines vary by scope and requirements. Please discuss milestones with us before work begins.": "開発期間は規模や要件によって異なります。スケジュールは着手前にご相談ください。",
  "Please agree on communication channels, progress updates and meeting frequency with us before kickoff.": "連絡手段や進捗の共有方法、打ち合わせの頻度については、事前にご相談ください。",
  "Please discuss maintenance options, coverage and duration with us before launch.": "保守や運用支援をご希望の場合は、対応範囲と期間について事前にご相談ください。",
  "Wireframes and prototypes are reviewed with you before implementation begins.": "画面構成と試作画面をご確認いただいてから実装に進みます。",
  "We share progress in short development cycles and document and test the code.": "短い開発サイクルで進捗を共有し、テストと文書化を進めます。",
  "We use manual and automated testing on the agreed devices and browsers.": "対象の端末やブラウザーで手動テストと自動テストを行います。",
  "We plan deployment to your preferred cloud or server.": "ご希望のクラウド環境やサーバーへの導入を計画します。",
  "Discuss monitoring, maintenance, updates and additional features with us.": "監視、更新、機能追加などの支援内容は個別にご相談ください。",
  "Founder and CEO of Tech Titans Software, focused on web applications, business systems and AI solutions.": "Tech Titans Software の創業者。ウェブアプリ、業務システム、AI を活用したサービスを手がけるフルスタック開発者です。",
  "Co-founder and CTO of Tech Titans Software, leading system architecture, cloud infrastructure and backend engineering.": "Tech Titans Software の共同創業者。システム設計、クラウド基盤、拡張性の高いバックエンドの開発を統括しています。",
  "POS system delivered": "POSシステム納品済み"
};

export function translated(value: unknown) {
  return typeof value === 'string' && Object.hasOwn(japanese,value) ? japanese[value] : undefined;
}

export function editorialCopy<T extends Record<string,unknown>>(source: T, keys: string[]) {
  const result: Record<string,unknown> = { ...source };
  for (const key of keys) {
    const raw = source[key];
    if (typeof raw !== 'string') continue;
    const text = Object.hasOwn(legacy,raw) ? legacy[raw]! : raw;
    result[key] = text;
    if (!source[key+'Ja'] && translated(text)) result[key+'Ja'] = translated(text);
  }
  return result as T;
}
