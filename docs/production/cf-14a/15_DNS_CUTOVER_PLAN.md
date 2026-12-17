# 15 — DNS Cutover Plan (Read-Only Inventory & Sequence)

## 1. Current Public DNS Inventory (`ttsoftware.tech`)

- **Nameservers**: `giancarlo.ns.cloudflare.com`, `mira.ns.cloudflare.com`
- **Apex (`ttsoftware.tech`)**: Proxied `A` (`104.21.96.144`, `172.67.182.94`) & `AAAA` (`2606:4700:3034::6815:6090`, `2606:4700:3035::ac43:b65e`)
- **WWW (`www.ttsoftware.tech`)**: Proxied `A`/`AAAA` (same Cloudflare Proxy IPs)
- **Preserved TXT / Email / Verification Records**:
  - `ttsoftware.tech` TXT: `google-site-verification=4wONA10kkja5dhuUZK1ND8sNRRBjBis419eO2A2KL_E`
  - `ttsoftware.tech` TXT: `google-site-verification=7iBkR02opM4jtDTZw9k3m5Pg2XbHdu245TJf19WL4hs`
  - `_dmarc.ttsoftware.tech` TXT: `v=DMARC1; p=none;`
  - `resend._domainkey.ttsoftware.tech` TXT: `p=MIGfMA0G...`
  - `send.ttsoftware.tech` MX & TXT: `send.forge.rmta.net`
- **Unrelated Zones & Tunnels**: `nijotours.com`, `techtitansdev.online`, `thushanrathnayaka.com`, `tronai.tech`, `ttcomputers.tech`, and healthy tunnel `nijotours` (`22f04736-...`) — **NEVER modify**.

## 2. Canonical Domain & Worker Routing Plan

- **Canonical Primary Domain**: `https://ttsoftware.tech` (matches `APP_ORIGIN` and SEO canonicals).
- **WWW Redirect**: Configure Cloudflare Redirect Rule `www.ttsoftware.tech/*` -> `301 https://ttsoftware.tech/$1` (or attach Worker Custom Domain `ttsoftware.tech` + redirect rule for `www.ttsoftware.tech`).
- **Worker Custom Domains / Routes**: Attach `ttsoftware.tech` (and `www.ttsoftware.tech` redirect) to the production Worker (`ttsoftware-cf01`).
- **TLS**: Cloudflare Full (Strict) SSL/TLS mode.
- **Expected Cutover Interruption**: `< 30 seconds` (edge route propagation within Cloudflare); zero DNS nameserver change required.
- **Rollback**: Remove Worker Custom Domain / restore original proxied origin A/CNAME record.
