-- Add optional metadata without rewriting legacy references.
ALTER TABLE media_files ADD COLUMN title TEXT;
ALTER TABLE media_files ADD COLUMN width INTEGER CHECK (width IS NULL OR width > 0);
ALTER TABLE media_files ADD COLUMN height INTEGER CHECK (height IS NULL OR height > 0);
ALTER TABLE media_files ADD COLUMN updated_at TEXT;
ALTER TABLE media_files ADD COLUMN uploaded_by TEXT;
ALTER TABLE media_files ADD COLUMN archived_at TEXT;
CREATE INDEX idx_media_files_library_date ON media_files (archived_at, id DESC);
CREATE INDEX idx_media_files_library_size ON media_files (archived_at, file_size DESC, id DESC);

-- A stale editor must not publish an image after it has been archived.
CREATE TRIGGER media_guard_services_insert
BEFORE INSERT ON services
WHEN EXISTS (SELECT 1 FROM media_files WHERE archived_at IS NOT NULL AND (instr(lower(NEW.image_url), lower(ltrim(file_path, '/'))) > 0))
BEGIN
  SELECT RAISE(ABORT, 'archived media reference');
END;
CREATE TRIGGER media_guard_services_update
BEFORE UPDATE OF image_url ON services
WHEN EXISTS (SELECT 1 FROM media_files WHERE archived_at IS NOT NULL AND (instr(lower(NEW.image_url), lower(ltrim(file_path, '/'))) > 0))
BEGIN
  SELECT RAISE(ABORT, 'archived media reference');
END;
CREATE TRIGGER media_guard_projects_insert
BEFORE INSERT ON projects
WHEN EXISTS (SELECT 1 FROM media_files WHERE archived_at IS NOT NULL AND (instr(lower(NEW.image_url), lower(ltrim(file_path, '/'))) > 0))
BEGIN
  SELECT RAISE(ABORT, 'archived media reference');
END;
CREATE TRIGGER media_guard_projects_update
BEFORE UPDATE OF image_url ON projects
WHEN EXISTS (SELECT 1 FROM media_files WHERE archived_at IS NOT NULL AND (instr(lower(NEW.image_url), lower(ltrim(file_path, '/'))) > 0))
BEGIN
  SELECT RAISE(ABORT, 'archived media reference');
END;
CREATE TRIGGER media_guard_team_members_insert
BEFORE INSERT ON team_members
WHEN EXISTS (SELECT 1 FROM media_files WHERE archived_at IS NOT NULL AND (instr(lower(NEW.image_url), lower(ltrim(file_path, '/'))) > 0))
BEGIN
  SELECT RAISE(ABORT, 'archived media reference');
END;
CREATE TRIGGER media_guard_team_members_update
BEFORE UPDATE OF image_url ON team_members
WHEN EXISTS (SELECT 1 FROM media_files WHERE archived_at IS NOT NULL AND (instr(lower(NEW.image_url), lower(ltrim(file_path, '/'))) > 0))
BEGIN
  SELECT RAISE(ABORT, 'archived media reference');
END;
CREATE TRIGGER media_guard_process_steps_insert
BEFORE INSERT ON process_steps
WHEN EXISTS (SELECT 1 FROM media_files WHERE archived_at IS NOT NULL AND (instr(lower(NEW.image_url), lower(ltrim(file_path, '/'))) > 0))
BEGIN
  SELECT RAISE(ABORT, 'archived media reference');
END;
CREATE TRIGGER media_guard_process_steps_update
BEFORE UPDATE OF image_url ON process_steps
WHEN EXISTS (SELECT 1 FROM media_files WHERE archived_at IS NOT NULL AND (instr(lower(NEW.image_url), lower(ltrim(file_path, '/'))) > 0))
BEGIN
  SELECT RAISE(ABORT, 'archived media reference');
END;
CREATE TRIGGER media_guard_technologies_insert
BEFORE INSERT ON technologies
WHEN EXISTS (SELECT 1 FROM media_files WHERE archived_at IS NOT NULL AND (instr(lower(NEW.logo_url), lower(ltrim(file_path, '/'))) > 0))
BEGIN
  SELECT RAISE(ABORT, 'archived media reference');
END;
CREATE TRIGGER media_guard_technologies_update
BEFORE UPDATE OF logo_url ON technologies
WHEN EXISTS (SELECT 1 FROM media_files WHERE archived_at IS NOT NULL AND (instr(lower(NEW.logo_url), lower(ltrim(file_path, '/'))) > 0))
BEGIN
  SELECT RAISE(ABORT, 'archived media reference');
END;
CREATE TRIGGER media_guard_testimonials_insert
BEFORE INSERT ON testimonials
WHEN EXISTS (SELECT 1 FROM media_files WHERE archived_at IS NOT NULL AND (instr(lower(NEW.avatar_url), lower(ltrim(file_path, '/'))) > 0))
BEGIN
  SELECT RAISE(ABORT, 'archived media reference');
END;
CREATE TRIGGER media_guard_testimonials_update
BEFORE UPDATE OF avatar_url ON testimonials
WHEN EXISTS (SELECT 1 FROM media_files WHERE archived_at IS NOT NULL AND (instr(lower(NEW.avatar_url), lower(ltrim(file_path, '/'))) > 0))
BEGIN
  SELECT RAISE(ABORT, 'archived media reference');
END;
CREATE TRIGGER media_guard_hero_sections_insert
BEFORE INSERT ON hero_sections
WHEN EXISTS (SELECT 1 FROM media_files WHERE archived_at IS NOT NULL AND (instr(lower(NEW.background_image), lower(ltrim(file_path, '/'))) > 0 OR instr(lower(NEW.background_video), lower(ltrim(file_path, '/'))) > 0))
BEGIN
  SELECT RAISE(ABORT, 'archived media reference');
END;
CREATE TRIGGER media_guard_hero_sections_update
BEFORE UPDATE OF background_image, background_video ON hero_sections
WHEN EXISTS (SELECT 1 FROM media_files WHERE archived_at IS NOT NULL AND (instr(lower(NEW.background_image), lower(ltrim(file_path, '/'))) > 0 OR instr(lower(NEW.background_video), lower(ltrim(file_path, '/'))) > 0))
BEGIN
  SELECT RAISE(ABORT, 'archived media reference');
END;
CREATE TRIGGER media_guard_home_success_stories_insert
BEFORE INSERT ON home_success_stories
WHEN EXISTS (SELECT 1 FROM media_files WHERE archived_at IS NOT NULL AND (instr(lower(NEW.main_image_url), lower(ltrim(file_path, '/'))) > 0 OR instr(lower(NEW.logo_image_url), lower(ltrim(file_path, '/'))) > 0))
BEGIN
  SELECT RAISE(ABORT, 'archived media reference');
END;
CREATE TRIGGER media_guard_home_success_stories_update
BEFORE UPDATE OF main_image_url, logo_image_url ON home_success_stories
WHEN EXISTS (SELECT 1 FROM media_files WHERE archived_at IS NOT NULL AND (instr(lower(NEW.main_image_url), lower(ltrim(file_path, '/'))) > 0 OR instr(lower(NEW.logo_image_url), lower(ltrim(file_path, '/'))) > 0))
BEGIN
  SELECT RAISE(ABORT, 'archived media reference');
END;
CREATE TRIGGER media_guard_site_settings_insert
BEFORE INSERT ON site_settings
WHEN EXISTS (SELECT 1 FROM media_files WHERE archived_at IS NOT NULL AND (instr(lower(NEW.setting_value), lower(ltrim(file_path, '/'))) > 0))
BEGIN
  SELECT RAISE(ABORT, 'archived media reference');
END;
CREATE TRIGGER media_guard_site_settings_update
BEFORE UPDATE OF setting_value ON site_settings
WHEN EXISTS (SELECT 1 FROM media_files WHERE archived_at IS NOT NULL AND (instr(lower(NEW.setting_value), lower(ltrim(file_path, '/'))) > 0))
BEGIN
  SELECT RAISE(ABORT, 'archived media reference');
END;
