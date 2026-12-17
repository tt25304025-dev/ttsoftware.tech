# Security regression report

Public Solutions data is selected from explicit fields. Active/publication and inclusion checks guard visible records. Associations only expose currently public projects. Both API and renderer validate supported URLs, and the renderer escapes fields interpolated into existing card/modal markup. Known static team and project story copies were removed from HTML so they cannot show before an authoritative response or after failure. Metadata uses HTMLRewriter text and attributes with database bindings.

Admin requires its existing authenticated and same-origin middleware. Related-content writes are transactional and reject invalid IDs, excessive selection sizes and nonexistent foreign-key targets. Active and publicly visible are both required for team detail and list. SEO settings and navigation slots use explicit allowlists. Mail credentials, inquiry details and internal settings remain outside public responses.

No live email, unauthorized requests to external systems, production access or billing activation occurred. Existing Access, rate, browser, and edge policies still require CF-02/CF-03 validation and separate authorization.
