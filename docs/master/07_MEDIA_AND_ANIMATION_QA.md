# 07 — Media & Animation QA

- **Animations:** GSAP & ScrollTrigger verified loaded on `/`, `/solutions.html`, and `/process.html` across 8 viewports with 0 console/page errors.
- **Staging Video Playback (`/new.mp4`):**
  - `readyState: 4`, `duration: 8.01s`, `initialTime: 1.25s`, `error: null`.
  - HTTP Range probe (`Range: bytes=0-1023`) on `/new.mp4` and `/sl-last.webm` returned `200` from `ASSETS` (`Accept-Ranges` empty) because R2 is not activated on staging. Seeking in Chromium reset `currentTime` to `0.35s` due to non-206 `ASSETS` delivery. Full `206 Partial Content` seeking activates once R2 is enabled and seeded.
