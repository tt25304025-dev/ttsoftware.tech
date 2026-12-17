-- Forward-compatible composite indexes to eliminate full table scans and temp B-tree sorts on public read queries.
CREATE INDEX IF NOT EXISTS idx_home_success_stories_public_order ON home_success_stories (active, display_order, id);
CREATE INDEX IF NOT EXISTS idx_budget_ranges_public_order ON budget_ranges (active, display_order, id);
CREATE INDEX IF NOT EXISTS idx_technologies_public_order ON technologies (active, display_order, id);
CREATE INDEX IF NOT EXISTS idx_process_steps_public_order ON process_steps (active, display_order, id);
CREATE INDEX IF NOT EXISTS idx_navbar_items_public_order ON navbar_items (active, parent_id, display_order, id);
CREATE INDEX IF NOT EXISTS idx_global_stats_public_order ON global_stats (active, display_order, id);
CREATE INDEX IF NOT EXISTS idx_testimonials_public_order ON testimonials (active, display_order, id);
CREATE INDEX IF NOT EXISTS idx_media_files_path ON media_files (file_path);
