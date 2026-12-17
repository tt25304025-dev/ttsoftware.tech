# Test results

| Check | Evidence |
| --- | --- |
| Original Java | Offline package in isolated backup, all 20 tests passed. |
| TypeScript and build | Strict typecheck, local Worker startup and Wrangler dry run passed. Final bundle 944.11 KiB uncompressed and 166.62 KiB gzip. |
| Data | Two D1 migrations, local MySQL dump restore, 120 rows across 21 business tables matched, sequence and integrity checks passed. |
| Vitest | Six integration scenarios using disposable Wrangler Workers, D1 and R2. API, auth, CSRF, CRUD, validation, filtering, Japanese, inquiry deduplication, mock replies, upload/delete and video byte ranges. |
| Playwright | Eight desktop and mobile cases covering eight documents, Solutions sections, navigation, Japanese, video decoding/seeking, GSAP, mobile doors and Admin login/logout. |
| Assets and URLs | 297 of 297 hashes, 295 matching HTTP bodies and two aliases verified. |
| Screenshots | 36 captures, 16 public and two Admin paired comparisons. Pixel metrics saved externally. |

The first browser test used a hidden mobile control and exposed Admin overflow. The test was corrected to use the approved mobile bottom navigation, and the Admin mobile layout was fixed before the successful rerun. No one-to-one port exists for all 20 Java tests. Real Cloudflare bindings, external email, edge CPU and actual device playback remain unverified.
