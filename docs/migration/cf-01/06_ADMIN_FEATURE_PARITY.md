# Admin feature parity

| Feature | Worker implementation and evidence |
| --- | --- |
| Login/logout | Access design for configured environments, local expiring D1 sessions. Local sign-in/out passed on desktop and mobile. Actual Access provisioning is pending. |
| Dashboard | Summary, recent inbox, original dark palette, sidebar and card styles. Browser smoke passed. |
| Services, Projects and internal products | CRUD, EN/JA, order and publication reviewed. Vitest Admin-to-API workflow passed. Solutions hardcoded catalogue remains disconnected. |
| Team, Testimonials, Statistics and Technologies | CRUD and ordering. Hidden team detail test passed. Technology icon editing uses a URL field rather than the old dedicated picker. |
| Hero and FAQ | CRUD, page and active states, FAQ publication filtering. Default hero and draft FAQ tested. |
| Process, Navigation, Footer and Settings | Admin forms and API responses for approved values. Protected shell still owns some layout and content. |
| Media | Library metadata, upload, link and reference-aware delete. Verified PNG and deletion with local R2. |
| Inquiries and customer replies | Inbox, read/archive/delete actions, status and recorded replies. Mock and idempotent submissions verified. |
| Email settings | Provider status and local mock test. Worker bindings replace the SMTP-settings editor. |
| Budgets | Forms and existing REST methods, order up/down, currencies. Formatting, writes and sorting checked. |
| Homepage stories | CRUD and ordering; legacy string/object highlights supported. |
| SEO | Forms and approved API values. Existing public document metadata stays embedded in the protected frontend. |
| Clients and social profiles | CRUD for two existing tables. Relationship-junction records are preserved without dedicated Admin editors. |

Admin was rebuilt with Hono HTML and carried-over styling. The authentication flow, some form controls, and the mobile sidebar differ from the earlier MVC templates. Desktop/mobile captures include both login designs.
