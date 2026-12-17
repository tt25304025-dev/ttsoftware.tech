# 06 — Free-Tier Usage Verification

## Account-Wide 7-Day Consumption (Cloudflare GraphQL API)

Queried for account `ab1b767ed8ca3e4a99cfee764a2dc833` across all scripts and databases:

### Workers

| Script | Requests (7d) | Errors (7d) | Subrequests (7d) | CPU P50 | CPU P99 |
|---|---|---|---|---|---|
| `ttsoftware-cf01-staging` | `558` | `0` | `152` | `1.15 ms` | `16.72 ms` |
| `neverlost-japan` | `300` | `0` | `529` | `3.77 ms` | `21.22 ms` |
| **Account Total** | **`858`** | **`0`** | **`681`** | — | — |

- **Official Workers Free Tier**: `100,000` requests/day, `10 ms` CPU time per invocation, `$0` egress.
- **Note**: Worker cold-start initialization time is separate from per-request CPU execution time; P50 CPU time on `ttsoftware-cf01-staging` is `1.15 ms` (well within the `10 ms` limit).

### D1 Database

| Database | Read Queries (7d) | Write Queries (7d) | Rows Read (7d) | Rows Written (7d) | Storage |
|---|---|---|---|---|---|
| `ttsoftware-cf01-staging-db` | `590` | `57` | `6,497` | `125` | `274,432` bytes (`0.26 MB`) |

- **Official D1 Free Tier**: `5,000,000` rows read/day, `100,000` rows written/day, `5 GB` total storage, up to `10` databases.

### R2, Email & GitHub Actions

- **R2**: Not activated (`0` buckets, `0` storage, `0` operations; free tier: `10 GB`, `1M` Class A, `10M` Class B, `$0` egress).
- **Resend Email**: Disabled (`0` emails sent; free tier: `3,000/month`, `100/day`).
- **GitHub Actions**: Public repository (`tt25304025-dev/ttsoftware.tech`) — standard `ubuntu-latest` runners are free for public repositories.

## Estimated Cost & Overage Risk

- **Current Monthly Cost**: **`$0.00 / month`**.
- **Overage Risk**: Free tiers on Workers, D1, Zero Trust Access, and Resend enforce hard caps without automatic billing unless a paid plan or R2 payment method is activated.
