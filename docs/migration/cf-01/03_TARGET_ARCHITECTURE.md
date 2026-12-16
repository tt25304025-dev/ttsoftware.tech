# Target architecture

The Hono entry point mounts public API, Admin, auth and media routes. Typed bindings cover D1, R2, Static Assets and optional environment configuration. Request IDs and structured logs record area, method, status and duration. Centralized errors return a generic response with its request ID.

| Request | Worker path |
| --- | --- |
| Images, scripts, styles and fonts | Workers Static Assets directly |
| Public HTML | Worker reads original bytes from Static Assets and adds security headers |
| JSON | Hono → public content service → bound D1 SQL → explicit DTOs |
| Admin | Hono → Access or local authentication → allowlisted operations on D1/R2 |
| Video and uploaded media | R2 streaming, ranges, validators and caching. Protected videos have a Static Assets fallback. |
| Contact and replies | Atomic inquiry persistence, optional notification and a mock or HTTP mail provider |

Prepared SQL and a small repository preserve the original schema and query behavior without adding an ORM. The protected asset directory stays at the original path. The Wrangler configuration uses a placeholder D1 ID and a test bucket name.
