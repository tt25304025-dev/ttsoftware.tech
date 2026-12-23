# Media architecture

Before the upgrade, the Admin rendered a limited datalist alongside image URL fields. A separate page wrote one file to R2 and its record to D1. After the upgrade, the same storage and origin serve a searchable library, single-field picker and batch workflow.

~~~mermaid
flowchart LR
Editor[Admin editor and media grid] --> Auth[Access and origin check]
Auth --> Upload[Bounded upload validation]
Upload --> Objects[R2 immutable object key]
Upload --> Metadata[D1 media_files]
Editor --> CMS[Existing content and site_settings]
CMS --> Render[Worker HTML and public DTOs]
Render --> Objects
Render --> Assets[Static fallbacks]
~~~

Use the HTML routes for write confirmation and the JSON routes for upload progress and image selection.

| Method | Route | Purpose |
|---|---|---|
| GET | /admin/media | Search, type/status filters, date/size sorts and pages |
| GET | /admin/media/:id | Preview, metadata and reference counts |
| POST | /admin/media/upload | Single-file form fallback for image and legacy video formats |
| GET | /api/admin/media | Paginated JSON. images=1 limits results to selectable images |
| POST | /api/admin/uploads/image | Image-only upload via the existing API |
| POST | /api/admin/media/upload | Upload used by the sequential batch UI |
| POST | /admin/media/metadata/:id | Edit title and library alternative text |
| POST | /admin/media/replace/:id | Replace direct stored references with an active R2-backed image |
| POST | /admin/media/delete/:id | Archive an unreferenced object |
| POST | /admin/media/restore/:id | Restore archived media after checking R2 exists |
| GET | /uploads/cms/:filename | Existing public delivery. Archived items return 404 at origin |

Upload uses a random object key and never modifies an existing object. Delete marks the record archived and removes it from public delivery at origin while keeping R2 bytes recoverable. A browser or proxy can retain an earlier successful response until its cache expires. No automatic purge or paid image service. No stored derivative pipeline. Browser thumbnails reuse lazy-loaded originals.