# 07. Team, Testimonials, and Clients Integration (CF-15)

## Team (`/about.html`)
- **D1 Table:** `team_members` (`public_visible = 1`, `active = 1`, `ORDER BY display_order, id`).
- **Frontend:** `cms-frontend.js` `loadTeam()` renders `.ab-founders-grid` dynamically for any number of active public members, supporting `name`, `role`/`roleJa`, `bio`/`bioJa`, `imageUrl`, `expertise`, and social/professional links.

## Testimonials (`/`)
- **D1 Table:** `testimonials` (`active = 1`, `ORDER BY display_order, id`).
- **Frontend:** Added `#tt-testimonials-section` and `#tt-testimonials-grid` in `index.html`, styled in the site's dark-glass visual language, rendered by `loadTestimonials()` in `cms-frontend.js`.
- **Empty-State Rule:** `#tt-testimonials-section` is hidden (`hidden` + `display: none`) when 0 active testimonials exist; no fake testimonials or ratings are generated.

## Clients
- **D1 Table:** `clients`.
- **Privacy:** Individual client records remain private (`INTENTIONALLY_PRIVATE`) and are never exposed on public APIs or HTML. Only aggregate verified counts feed `/api/company-statistics` where configured.
