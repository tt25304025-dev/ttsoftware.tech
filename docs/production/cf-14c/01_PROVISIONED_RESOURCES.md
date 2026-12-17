# 01 — Provisioned Production Resources

- **Cloudflare Account ID**: `ab1b767ed8ca3e4a99cfee764a2dc833` (`rttthushan2@gmail.com`)
- **Account / Zone Plan**: Free Plan (`ttsoftware.tech` Zone ID `7999623f8f60edeb43827735769cef60`, `Active`); Zero Trust Free ($0/month, 2/50 seats).
- **Production Worker**: `ttsoftware-cf01-prod` (configured in `wrangler.cicd.jsonc` `env.production`, pre-launch `APP_ORIGIN=https://ttsoftware-cf01-prod.rttthushan2.workers.dev`, `preview_urls=false`).
- **Production D1 Database**: `ttsoftware-cf01-prod-db`
  - **Database ID**: `cfa90349-9266-47e8-b60b-24f8134ce7ec`
  - **Region**: `APAC`
- **Production R2 Bucket**: `ttsoftware-cf01-prod-media`
  - **Location Hint**: `APAC`
  - **Storage Class**: `Standard`
- **Production Cloudflare Access Application**: `Tech Titans Production Admin`
  - **App ID**: `bbfe68b3-502c-4ebe-8321-7f67bd47998d`
  - **Team Domain**: `royal-night-4983.cloudflareaccess.com`
  - **AUD Tag**: `c21531cc653aa02616f4410162a4a456b63d4cd6259c6042957bec5be5370004`
  - **Protected Destinations**: `ttsoftware-cf01-prod.rttthushan2.workers.dev/admin`, `ttsoftware-cf01-prod.rttthushan2.workers.dev/api/admin`
  - **Policy**: `Allow Owner Admin` (`rttthushan2@gmail.com`, 8h session)

Status: **PASS** (Worker deployment pending GitHub `production` gate approval).
