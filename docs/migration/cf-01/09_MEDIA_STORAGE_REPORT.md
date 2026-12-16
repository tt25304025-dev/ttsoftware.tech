# Media storage report

The protected tree has 297 files and 169,232,094 bytes. All meet the 25 MiB individual Static Assets limit. The largest is sl-last.webm at 18,262,425 bytes. The asset inventory found 15 duplicate files across six groups. All protected bytes were retained. The external static-asset-inventory.csv lists path, extension, size, hash, access, duplicate count, eligibility and usage candidates.

Four cinematic video paths use R2 to support HTTP Range, ETag, Last-Modified, 206, 304 and 416. The immutable original assets remain as a Static Assets fallback. Cloudflare Static Assets does not support partial range responses. Browser seeking needs seeded R2 keys on a deployed environment. The Worker streams video rather than buffering complete files.

Three 12-byte PNG-named objects existed in the local upload directory with zero media-library rows. The local rehearsal preserves them under their original URLs. These are incomplete files and need review before any remote media import. Local R2 ran without checkout. Staging and production bucket activation require owner approval.

[Static Assets pricing and range behavior](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/) · [R2 prerequisites](https://developers.cloudflare.com/r2/get-started/)
