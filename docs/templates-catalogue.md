# Templates catalogue

The Worker serves the public catalogue at `/templates` and published designs at
`/templates/:slug`. The existing Admin and Media Library serve the editor at
`/admin/templates`. Use the editor to create a draft, pick active images and
video from Media Library, then publish after reviewing both languages.
Additional screenshots have three optional slots. An archived template can
be restored as a draft. Duplicate creates a draft with a separate stable URL.

Search accepts `q`, `category`, `page`, and `lang` query parameters. English
and Japanese share one template identity and editorial status. External demos
require HTTPS, open in a new tab, and are never fetched by the Worker.

The Contact form accepts `template` in its URL. The current published template
is resolved when the inquiry is inserted. The inquiry stores the template ID,
slug, localized title snapshot, and locale. The slug and locale reconstruct the
original template link and identify the catalogue as the inquiry source.
A missing or archived template falls back to a general inquiry.

## Local verification

Run `pnpm db:local`, then `pnpm dev`. Create a sample in the local Admin or
use the local handoff preview database separately. Sample records and media
are intentionally excluded from migrations and production data. Tests run
against a fresh isolated local D1 and R2 state.

## Release and recovery

Apply migrations 0008 through 0011 before deploying the Worker that uses them.
They add the catalogue table, inquiry references, editorial fields, and
optional screenshot fields. Take and record the database bookmark specified
in the production workflow. The release does not need new Worker bindings.

If the Worker must be rolled back, use the previous Worker release and keep
the additive D1 schema. Existing inquiry and media records are preserved,
including new catalogue references. Use the documented D1 recovery workflow
only for a confirmed database incident. Archiving a design is the normal
editorial way to withdraw it from the catalogue, detail pages, and sitemap.
