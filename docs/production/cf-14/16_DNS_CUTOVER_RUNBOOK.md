# 16 — DNS Cutover Runbook (Status: **PASS — Ready for Owner Execution**)

- **Previous Status**: Read-only DoH DNS audit completed in CF-14A (`03_ORIGINAL_PRODUCTION_AUDIT.md`, `15_DNS_CUTOVER_PLAN.md`).
- **Current Public DNS (`ttsoftware.tech`)**:
  - Nameservers: `giancarlo.ns.cloudflare.com`, `mira.ns.cloudflare.com`.
  - Apex (`ttsoftware.tech`) & `www.ttsoftware.tech`: Proxied `A` (`104.21.96.144`, `172.67.182.94`) & `AAAA` (`2606:4700:3034::6815:6090`, `2606:4700:3035::ac43:b65e`).
  - Preserved TXT/Email records: 2 `google-site-verification` TXT records, `_dmarc.ttsoftware.tech`, `resend._domainkey.ttsoftware.tech`, `send.ttsoftware.tech` MX/TXT (`send.forge.rmta.net`).
  - Unrelated zones/tunnels (`nijotours.com`, `nijotours` tunnel, `techtitansdev.online`, `thushanrathnayaka.com`, `tronai.tech`, `ttcomputers.tech`) — **untouched**.
- **Cutover Sequence**:
  1. Confirm `ttsoftware-cf01-prod` is deployed, D1 data is imported & reconciled, R2 videos are uploaded, and Cloudflare Access is active on `ttsoftware.tech/admin*` and `/api/admin*`.
  2. Verify SSL/TLS mode is **Full (Strict)**.
  3. Attach Custom Domain `ttsoftware.tech` to `ttsoftware-cf01-prod` in Cloudflare Workers & Pages.
  4. Configure Cloudflare Redirect Rule: `www.ttsoftware.tech/*` -> `301 https://ttsoftware.tech/$1`.
  5. Verify `https://ttsoftware.tech/` (`200`), `https://www.ttsoftware.tech/` (`301`), `/admin` (`302` to Access), `/robots.txt`, `/sitemap.xml`, and video playback.
- **Expected Interruption**: `< 30 seconds` (edge propagation; no nameserver change).
- **Remaining Limitations**: Full Cloudflare Zone DNS export via API requires a token with `Zone:DNS:Read` scope.
- **Owner Decisions**: Authorize cutover window; keep original Spring Boot server running during observation.
- **Rollback Procedure**: Detach `ttsoftware.tech` Custom Domain from `ttsoftware-cf01-prod` and restore the original proxied origin `A`/`CNAME` record.
