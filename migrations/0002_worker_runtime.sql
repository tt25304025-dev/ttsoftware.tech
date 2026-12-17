CREATE INDEX idx_services_public_order ON services (active, publication_status, display_order, id);
CREATE INDEX idx_projects_public_order ON projects (active, publication_status, display_order, id);
CREATE INDEX idx_team_public_order ON team_members (active, public_visible, display_order, id);
CREATE INDEX idx_faq_public_order ON faq_items (active, publication_status, display_order, id);
CREATE INDEX idx_hero_public_page ON hero_sections (page, active, display_order, id);
CREATE INDEX idx_inquiry_duplicate ON contact_messages (email, created_at);

CREATE TABLE worker_rate_limits (
    bucket TEXT PRIMARY KEY,
    expires INTEGER NOT NULL,
    attempts INTEGER NOT NULL
);
CREATE INDEX idx_worker_rate_limits_expiry ON worker_rate_limits (expires);

CREATE TABLE worker_admin_sessions (
    token_hash TEXT PRIMARY KEY,
    expires INTEGER NOT NULL
);
CREATE INDEX idx_worker_admin_sessions_expiry ON worker_admin_sessions (expires);

CREATE TABLE inquiry_replies (
    id TEXT PRIMARY KEY,
    message_id INTEGER NOT NULL REFERENCES contact_messages (id) ON DELETE CASCADE,
    reply_body TEXT NOT NULL,
    created_at TEXT NOT NULL,
    delivery_state TEXT NOT NULL CHECK (delivery_state IN ('queued', 'sending', 'mocked', 'accepted', 'failed', 'uncertain')),
    provider_id TEXT
);
CREATE INDEX idx_inquiry_replies_message ON inquiry_replies (message_id, created_at);
