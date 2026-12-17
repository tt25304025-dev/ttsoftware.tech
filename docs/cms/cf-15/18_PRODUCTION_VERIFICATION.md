# 18. Production Verification Plan & Pre-Release Checklist (CF-15)

## Pre-Release Verification
- Baseline `origin/main` SHA: `ccf81eb`
- External backup verified in `C:\Users\Thushan\Desktop\Thushan\TechTitans New\backups\cf-15-baseline\` (D1 export + Time Travel bookmark + Git bundle).
- Local quality gates (`pnpm run check`, `pnpm run test:browser`, `pnpm audit --audit-level=high`, `test-cicd-scenarios.mjs`) all passed prior to PR creation.

## Live Production Acceptance Scope (Post-Deploy)
- Run `node scripts/ci/post-deploy-smoke.mjs https://ttsoftware.tech`
- Verify `https://ttsoftware.tech`, `https://www.ttsoftware.tech` (canonical redirect), `/about.html`, `/solutions.html`, `/process.html`, `/contact.html`, `/admin`, `/health`
- Verify the 7 existing published Home FAQs in D1 render in `#brxe-dmjelm` and `#tt-faq-jsonld`
- Verify draft internal products (`Never Lost Japan`, `Sakura Todo`) remain hidden
- Verify WhatsApp empty-state hiding and R2 `206` range responses
