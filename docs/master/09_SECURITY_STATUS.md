# 09 — Security Status

- **Dependency Audit:** `pnpm audit --prod` -> **0 known vulnerabilities**.
- **Access Control:** Admin routes fail closed (`401` API / `302` UI); JWT verification enforces `RS256`, `issuer`, `audience`, `exp`, `iat`, `type === 'app'`, and `admin_users` DB check.
- **CSRF & Origin Protection:** `sameOrigin` middleware checks `Origin` and `Sec-Fetch-Site: cross-site`; `POST /api/contact` also enforces `Sec-Fetch-Site: cross-site` rejection (`403`).
- **CSP & Headers:** Strict nonce-based CSP on `/admin/*`; `object-src 'none'` on public pages; `Cache-Control: no-store` on API/Admin.
- **Repository Hygiene:** `docs/private` and `docs/audit` archived externally in `TechTitans-Private-Evidence`.
