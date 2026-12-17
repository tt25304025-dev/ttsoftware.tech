# Data integrity and publishing

The copied CF-01 baseline matched all 120 business rows across 21 tables before edits. Schema migration 0003 adds public presentation fields and stable Solutions keys while preserving original IDs and relationships. Reconciliation adds two services and five FAQ rows and deliberately updates approved presentation copy in matched rows. Four legacy client rows and one legacy service are excluded from the Solutions view only. Existing draft statuses were not promoted.

The external evidence includes the exact SQL, source-to-target mapping JSON and original D1 state. Local business data was not modified during synthetic tests, which run against their own empty migrations and disposable media state. The integrated copy is kept separately under the restricted backup.

The integrated copy reported seven published Solutions services, two published Solutions projects, five published Solutions FAQs, 13 service-to-project links, and no foreign-key violations or duplicate project presentation keys. Three included project rows remain drafts. The older duplicate Nijo draft is excluded from Solutions. The local legacy inquiry count stayed at one.

Solutions checks active, published and page-visible status plus parent visibility in relationship rows. Team detail and list checks continue to require public visibility. Local artwork used for the approved import was checked for file existence. Admin can safely delete unlinked rows; linked projects require unlinking first. Optional remote image availability cannot be guaranteed at edit time.
