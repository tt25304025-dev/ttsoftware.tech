# Cloudflare Free Tier analysis

Official limits reviewed on 16 December 2026.

| Scope | Free Tier and impact |
| --- | --- |
| Workers account | 100,000 requests/day shared across Free Workers, and five Cron Triggers. CF-01 configures no schedule. |
| Worker invocation and version | 10 ms CPU per HTTP or Cron invocation, 128 MB memory, 50 subrequests per invocation, 64 MiB uncompressed bundle, one-second startup. Local dry-run bundle below 1 MiB. |
| Static Assets per version | 20,000 files, 25 MiB each. Requests served directly by Static Assets are free and unlimited. Worker-routed HTML and media use Worker quota. |
| D1 account | Ten databases, 5 GB total, five million rows read and 100,000 rows written per day. |
| D1 database | 500 MB capacity and seven days of Time Travel. Free invocation limit 50 D1 queries and 100 bound parameters per statement. |
| R2 Standard account | 10 GB-month, one million Class A and ten million Class B requests per month, free egress. Requires a subscription checkout and overages are billable. |
| Access | Free plan for teams up to 50 users. Owner action needed for application and identity policy. |
| Email | Verified destinations only on Cloudflare Free. External customer addresses require Workers Paid for Cloudflare Email Sending or an approved alternate provider. |

Static files and local data fit published storage limits. Real Worker CPU, startup time, row and operation use remain CF-03 measurements. Keep off-platform recovery exports beyond the D1 Free Time Travel window.

[Workers limits](https://developers.cloudflare.com/workers/platform/limits/) · [Static Assets](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/) · [D1 limits](https://developers.cloudflare.com/d1/platform/limits/) · [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/) · [R2 pricing](https://developers.cloudflare.com/r2/pricing/) · [R2 activation](https://developers.cloudflare.com/r2/get-started/) · [Zero Trust plans](https://www.cloudflare.com/plans/zero-trust-services/)
