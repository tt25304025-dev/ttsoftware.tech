# 18 — Remaining Bottlenecks

1. **Large Uncompressed PNGs & WebPs (`88.55 MB` PNGs, `25.08 MB` WebPs)**:
   - Dominates initial page transfer (`3.4–6.6 MB`) and throttled mobile LCP (`9.3s` Fast 4G, `34.3s` Slow 4G). Deferred to owner approval for WebP/AVIF derivative replacement.
2. **Legacy `.woff` Fonts**:
   - `InterTight-Light.woff` (`154.5 KB`) and `InterTight-Regular.woff` (`150.8 KB`) are `.woff` rather than `.woff2`.
3. **Homepage Hero Video & GSAP Initialization TBT**:
   - `344 ms` desktop TBT (`2,133 ms` under 4x CPU throttle) on `/` due to synchronous JS execution and hero video startup. Preserved per Phase 02 frontend protection rules.
4. **Static Assets vs R2 Duplication**:
   - `sl-last.webm` (`17.42 MiB`) and `last-samu-alpha.webm` (`14.99 MiB`) remain in `src/main/resources/static/` for local dev/rollback compatibility until an `.assetsignore` CI packaging step is approved.
