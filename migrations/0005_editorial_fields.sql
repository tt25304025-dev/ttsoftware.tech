-- Optional translations and per-step artwork. Existing records stay untouched.
ALTER TABLE budget_ranges ADD COLUMN label_ja TEXT;
ALTER TABLE process_steps ADD COLUMN image_url TEXT;
ALTER TABLE team_members ADD COLUMN name_ja TEXT;
ALTER TABLE testimonials ADD COLUMN content_ja TEXT;
ALTER TABLE testimonials ADD COLUMN client_title_ja TEXT;
ALTER TABLE hero_sections ADD COLUMN cta_primary_text_ja TEXT;
ALTER TABLE hero_sections ADD COLUMN cta_secondary_text_ja TEXT;
ALTER TABLE home_success_stories ADD COLUMN title_ja TEXT;
ALTER TABLE home_success_stories ADD COLUMN subtitle_ja TEXT;
ALTER TABLE home_success_stories ADD COLUMN industry_ja TEXT;
ALTER TABLE home_success_stories ADD COLUMN service_name_ja TEXT;
ALTER TABLE home_success_stories ADD COLUMN status_badge_ja TEXT;
ALTER TABLE home_success_stories ADD COLUMN button_text_ja TEXT;
ALTER TABLE home_success_stories ADD COLUMN highlights_json_ja TEXT;
ALTER TABLE global_stats ADD COLUMN label_ja TEXT;
ALTER TABLE global_stats ADD COLUMN description_ja TEXT;
