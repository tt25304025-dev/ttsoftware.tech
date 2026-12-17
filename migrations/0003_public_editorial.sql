ALTER TABLE services ADD COLUMN solution_key TEXT;
ALTER TABLE services ADD COLUMN solutions_visible INTEGER NOT NULL DEFAULT 1 CHECK (solutions_visible IN (0, 1));
ALTER TABLE services ADD COLUMN card_summary TEXT;
ALTER TABLE services ADD COLUMN card_summary_ja TEXT;
ALTER TABLE services ADD COLUMN presentation_json TEXT;
CREATE UNIQUE INDEX ux_services_solution_key ON services (solution_key);

ALTER TABLE projects ADD COLUMN solution_key TEXT;
ALTER TABLE projects ADD COLUMN solutions_visible INTEGER NOT NULL DEFAULT 1 CHECK (solutions_visible IN (0, 1));
ALTER TABLE projects ADD COLUMN card_summary TEXT;
ALTER TABLE projects ADD COLUMN card_summary_ja TEXT;
ALTER TABLE projects ADD COLUMN presentation_json TEXT;
CREATE UNIQUE INDEX ux_projects_solution_key ON projects (solution_key);

ALTER TABLE faq_items ADD COLUMN solution_key TEXT;
CREATE UNIQUE INDEX ux_faq_solution_key ON faq_items (solution_key);
ALTER TABLE process_steps ADD COLUMN title_ja TEXT;
ALTER TABLE process_steps ADD COLUMN description_ja TEXT;
ALTER TABLE team_members ADD COLUMN role_ja TEXT;
ALTER TABLE hero_sections ADD COLUMN eyebrow_ja TEXT;
ALTER TABLE hero_sections ADD COLUMN title_ja TEXT;
ALTER TABLE hero_sections ADD COLUMN title_highlight_ja TEXT;
ALTER TABLE hero_sections ADD COLUMN subtitle_ja TEXT;
ALTER TABLE navbar_items ADD COLUMN menu_slot TEXT CHECK (menu_slot IN ('home', 'solutions', 'process', 'about', 'contact'));
ALTER TABLE navbar_items ADD COLUMN label_ja TEXT;
CREATE UNIQUE INDEX ux_navbar_menu_slot ON navbar_items (menu_slot);
