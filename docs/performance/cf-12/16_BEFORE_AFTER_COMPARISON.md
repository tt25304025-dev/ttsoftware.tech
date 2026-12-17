# 16 — Before / After Comparison

## 1. API & HTML Latency (30-Request Local Benchmark)

| Endpoint | Before p95 | After p95 | Improvement | Before p99 | After p99 | Improvement |
|---|---|---|---|---|---|---|
| `/` | `67.60 ms` | `39.30 ms` | **-41.9%** | `84.95 ms` | `80.96 ms` | **-4.7%** |
| `/solutions.html` | `19.23 ms` | `19.59 ms` | ~flat | `38.06 ms` | `20.12 ms` | **-47.1%** |
| `/api/solutions-catalogue` | `18.32 ms` | `13.81 ms` | **-24.6%** | `19.68 ms` | `14.60 ms` | **-25.8%** |
| `/api/company-statistics` | `15.59 ms` | `14.31 ms` | **-8.2%** | `15.60 ms` | `14.81 ms` | **-5.1%** |
| `/api/services` | `14.50 ms` | `14.22 ms` | **-1.9%** | `14.96 ms` | `20.81 ms` | variance |

## 2. D1 Query Plan & Cache Impact

- **Full-table scans eliminated**: `5` public list queries converted from `SCAN ... USE TEMP B-TREE FOR ORDER BY` to `SEARCH ... USING INDEX`.
- **D1 queries on warm isolate hits**: Reduced from `1–6` queries per request to **`0` queries** within the `15s` (API) / `30s` (`seo_*`) TTL window.
- **Static R2 Video Cache-Control**: Increased from `3600s` (1h) to `86400s` (24h) + `stale-while-revalidate=604800` (7d).
