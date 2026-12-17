# Solutions integration

The live page performs one GET /api/solutions-catalogue call. The Worker returns ordered services, projects and FAQ in one D1 batch, applies publication and visibility predicates, and includes project links only when both sides remain eligible. The existing renderer still mounts Our Services and Our Work. Internal products use the Work card and modal with their existing badge. Existing category deep links read the service category code. There is no separate new filter toolbar.

| Reconciliation | Action |
| --- | --- |
| Five matching services | Map approved presentation data onto existing IDs. |
| Two additional services | Create the approved mobile development and design/marketing services. |
| Two client projects | Reuse the already-published business rows for the approved public presentations. The second Nijo draft row remains private and excluded from the Solutions view to prevent a duplicate card. |
| Three internal products | Preserve approved presentation copy, assets and IDs. Keep existing DRAFT states. |
| Five existing Solutions FAQs | Import approved English/Japanese text into the Solutions FAQ scope. |
| Other legacy entries | One legacy service and four legacy projects remain in their tables and existing API scope. The Solutions visibility flag excludes them from this curated view. |

The external SQL was generated from the verified baseline source and its exact CF-01 dataset. It was run against an isolated integrated-state copy, not the original database or any Cloudflare account. Local Admin relations use transactional D1 batches and validate distinct selected project IDs.

On slow or failed API responses, the existing page shell and static CTA remain available. The catalogue arrays start empty, so static cards cannot reappear after a draft or deletion. Successful empty arrays are authoritative. Optional image failures do not replace the card structure.
