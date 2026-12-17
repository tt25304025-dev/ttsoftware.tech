# 03 — Media Verification

- **Bucket**: `ttsoftware-cf01-prod-media` (APAC, Standard storage class, private — no public bucket URL)
- **Uploaded Production Objects**:
  - `static/new.mp4` (`2,038,549` bytes, `video/mp4`, SHA-256 `05f53ba4dccf04a3639cf273cadbc9c7bd866359a46f8966367462945eadb909`)
  - `static/new.mov` (`2,039,556` bytes, `video/quicktime`, SHA-256 `2a3cd6e7a2cc116db48f7c40ed4932636d81d7f4b7da0ecfbb7c7a87b7fe8336`)
  - `static/sl-last.webm` (`18,262,425` bytes, `video/webm`, SHA-256 `889e6c497a77f31e4b9ebc964c3ff443a8099ff0ae3ef30813e6f9247bccfde5`)
  - `static/last-samu-alpha.webm` (`15,715,105` bytes, `video/webm`, SHA-256 `3fdfbb31114d3b19d97697d0217e6d07b1731b619234e9bdfc37d486b46bd406`)
- **Cache-Control**: `public, max-age=31536000, immutable`
- **Local Runtime Media & Favicon Verification**: **PASS** (200/206/304/416 byte-range & favicon fallback tests pass in `tests/worker.test.ts` and `tests/prod-seed.test.ts`).
- **Live Candidate R2 Delivery & Admin Upload/Delete**: **NOT_VERIFIED** (pending `ttsoftware-cf01-prod` deployment).

Status: **PARTIAL** (R2 upload **PASS**; live Worker HTTP range/upload verification **NOT_VERIFIED**)
