CREATE TABLE website_templates (
  id INTEGER PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE CHECK (
    length(slug) BETWEEN 1 AND 80 AND slug NOT GLOB '*[^a-z0-9-]*'
    AND substr(slug, 1, 1) GLOB '[a-z0-9]' AND substr(slug, -1, 1) GLOB '[a-z0-9]'
    AND instr(slug, '--') = 0
  ),
  title TEXT NOT NULL,
  title_ja TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  description_ja TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL,
  category_ja TEXT NOT NULL,
  poster_url TEXT,
  preview_video_url TEXT,
  desktop_url TEXT,
  mobile_url TEXT,
  featured INTEGER NOT NULL DEFAULT 0 CHECK (featured IN (0, 1)),
  display_order INTEGER NOT NULL DEFAULT 0,
  publication_status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (publication_status IN ('DRAFT', 'PUBLISHED', 'ARCHIVED'))
);

CREATE INDEX website_templates_catalogue ON website_templates (publication_status, featured DESC, display_order, id);
CREATE INDEX website_templates_category ON website_templates (publication_status, category, featured DESC, display_order, id);
