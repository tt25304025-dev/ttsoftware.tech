# 07 — Image & Font Analysis (Non-Destructive)

## 1. Static Asset Size Breakdown (`298` files, `161.39 MiB`)

- **PNG (`79` files)**: `88.55 MB` (`52.3%` of total static size) — largest include `footer-partnership-hero.png` (`2.86 MB`), `hero-duel.png` (`2.84 MB`), `philosophy-unified-bg.png` (`2.60 MB`), `sakura-fuji.png` (`2.40 MB`).
- **WebP (`29` files)**: `25.08 MB` — `sl-last-ios-v2.webp` (`6.39 MB`) and `sl-last-ios.webp` (`5.75 MB`) exceed `5 MiB`.
- **WebM (`2` files)**: `33.98 MB` (`sl-last.webm` `17.42 MiB`, `last-samu-alpha.webm` `14.99 MiB`).
- **JPG/JPEG (`14` files)**: `11.87 MB`.
- **GIF (`1` file)**: `3.07 MB` (`2.93 MiB`).
- **Fonts (`6` files)**: `InterTight-Light.woff` (`154.5 KB`), `InterTight-Regular.woff` (`150.8 KB`), `fa-brands-400.woff2` (`114.6 KB`), `fa-regular-400.woff2` (`24.9 KB`), `ionicons.woff2` (`49.4 KB`), `themifyd41d.woff` (`54.8 KB`).

## 2. Recommendations Requiring Owner Approval (Deferred)

Per Phase 02 & Phase 08 rules, **no original images, fonts, or HTML/CSS were modified**:
1. Convert oversized background PNGs (`>1 MB`, e.g., `footer-partnership-hero.png`, `hero-duel.png`) to losslessly/visually-equivalent WebP/AVIF derivatives (expected `60–80%` size reduction, saving `~50+ MB`).
2. Serve `sl-last-ios-v2.webp` (`6.39 MiB`) and `sl-last-ios.webp` (`5.75 MiB`) via R2 `static/` (matching `sl-last.webm`).
3. Convert `InterTight-Light.woff` and `InterTight-Regular.woff` to `.woff2` (`~30–40%` smaller font payload).
