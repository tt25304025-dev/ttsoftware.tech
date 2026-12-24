ALTER TABLE contact_messages ADD COLUMN template_id INTEGER REFERENCES website_templates(id) ON DELETE SET NULL;
ALTER TABLE contact_messages ADD COLUMN template_slug TEXT;
ALTER TABLE contact_messages ADD COLUMN template_title TEXT;
ALTER TABLE contact_messages ADD COLUMN template_locale TEXT;
CREATE INDEX contact_messages_template ON contact_messages(template_id);
