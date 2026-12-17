# 08 — Responsive & Browser QA Report

## 1. Browser Engines Tested (Emulation vs Physical)

All browser tests were executed using **Playwright browser emulation** (real physical mobile devices were not tested):
- **Chromium**: `PASS` (all 8 pages across 13 widths + landscape mobile, `0` errors)
- **Firefox (v162.0 / Playwright firefox-1586)**: `PASS` (all 8 pages desktop `1440x950` + mobile `375x812`, `0` overflow, `0` errors)
- **WebKit (v27.2 / Playwright webkit-2405)**: `PASS` (all 8 pages desktop `1440x950` + mobile `375x812`, `0` overflow, `0` errors)
- **Microsoft Edge (`channel: 'msedge'`)**: `PASS` (all 8 pages desktop `1440x950` + mobile `375x812`, `0` overflow, `0` errors)

## 2. Representative Viewport Matrix (Chromium)

Tested all 8 public pages (`/`, `/solutions.html`, `/process.html`, `/about.html`, `/contact.html`, `/privacy-policy.html`, `/cookie-policy.html`, `/terms-and-conditions.html`) at:
`320, 360, 375, 390, 414, 430, 768, 820, 1024, 1280, 1440, 1920, 2560` px + landscape mobile (`844x390`).
- **Horizontal Overflow (`scrollWidth > innerWidth`)**: `0` overflows detected across all `14` viewport configurations.
- **Console / Page Errors**: `0` across all `14` viewport configurations.

## 3. Accessibility, Keyboard & Reduced Motion

- **Keyboard Navigation**: `Tab` moves focus to interactive anchor (`activeElement.tagName === 'A'`).
- **Reduced Motion**: `prefers-reduced-motion: reduce` emulated and detected cleanly (`matchMedia === true`) with `0` errors.
- **Language Persistence & History**: Switching to Japanese (`ja`) persists across navigation to `/about.html` and `page.goBack()` to `/`.
