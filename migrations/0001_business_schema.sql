-- Final application schema from the verified MySQL 8.4 restore, excluding Flyway metadata.

CREATE TABLE `admin_users` (
    `id` INTEGER PRIMARY KEY AUTOINCREMENT,
    `username` TEXT COLLATE NOCASE NOT NULL,
    `password` TEXT NOT NULL,
    `full_name` TEXT DEFAULT NULL,
    `email` TEXT COLLATE NOCASE DEFAULT NULL,
    `role` TEXT DEFAULT NULL,
    `enabled` INTEGER NOT NULL CHECK (`enabled` IN (0, 1)),
    `created_at` TEXT DEFAULT NULL,
    `last_login` TEXT DEFAULT NULL
);
CREATE UNIQUE INDEX `uk_admin_users_username` ON `admin_users` (`username`);
CREATE UNIQUE INDEX `uk_admin_users_email` ON `admin_users` (`email`);

CREATE TABLE `budget_ranges` (
    `id` INTEGER PRIMARY KEY AUTOINCREMENT,
    `label` TEXT NOT NULL,
    `range_type` TEXT NOT NULL,
    `min_price` INTEGER DEFAULT NULL,
    `max_price` INTEGER DEFAULT NULL,
    `currency` TEXT NOT NULL,
    `display_order` INTEGER NOT NULL,
    `active` INTEGER NOT NULL CHECK (`active` IN (0, 1))
);

CREATE TABLE `clients` (
    `id` INTEGER PRIMARY KEY AUTOINCREMENT,
    `name` TEXT NOT NULL,
    `country` TEXT COLLATE NOCASE DEFAULT NULL,
    `industry` TEXT DEFAULT NULL,
    `website_url` TEXT DEFAULT NULL,
    `notes` TEXT,
    `verified` INTEGER NOT NULL DEFAULT 1 CHECK (`verified` IN (0, 1)),
    `active` INTEGER NOT NULL DEFAULT 1 CHECK (`active` IN (0, 1)),
    `created_at` TEXT DEFAULT NULL
);
CREATE INDEX `idx_clients_verified_active` ON `clients` (`verified`,`active`);

CREATE TABLE `contact_messages` (
    `id` INTEGER PRIMARY KEY AUTOINCREMENT,
    `name` TEXT NOT NULL,
    `email` TEXT COLLATE NOCASE NOT NULL,
    `phone` TEXT DEFAULT NULL,
    `company` TEXT DEFAULT NULL,
    `project_type` TEXT DEFAULT NULL,
    `budget` TEXT DEFAULT NULL,
    `custom_budget` TEXT DEFAULT NULL,
    `subject` TEXT DEFAULT NULL,
    `message` TEXT NOT NULL,
    `status` TEXT DEFAULT NULL,
    `ip_address` TEXT DEFAULT NULL,
    `created_at` TEXT DEFAULT NULL,
    `reply_note` TEXT,
    `reply_delivery_status` TEXT DEFAULT NULL,
    `replied_at` TEXT DEFAULT NULL,
    `read_at` TEXT DEFAULT NULL,
    `archived_at` TEXT DEFAULT NULL
);
CREATE INDEX `idx_contact_messages_status` ON `contact_messages` (`status`);
CREATE INDEX `idx_contact_messages_created` ON `contact_messages` (`created_at`);
CREATE INDEX `idx_contact_messages_email` ON `contact_messages` (`email`);

CREATE TABLE `email_settings` (
    `id` INTEGER PRIMARY KEY,
    `smtp_enabled` INTEGER NOT NULL CHECK (`smtp_enabled` IN (0, 1)),
    `smtp_host` TEXT NOT NULL,
    `smtp_port` INTEGER NOT NULL,
    `smtp_username` TEXT DEFAULT NULL,
    `smtp_password_encrypted` TEXT,
    `mail_from` TEXT DEFAULT NULL,
    `mail_to` TEXT DEFAULT NULL,
    `use_tls` INTEGER NOT NULL CHECK (`use_tls` IN (0, 1)),
    `updated_at` TEXT NOT NULL
);

CREATE TABLE `faq_items` (
    `id` INTEGER PRIMARY KEY AUTOINCREMENT,
    `question` TEXT NOT NULL,
    `answer` TEXT NOT NULL,
    `page` TEXT COLLATE NOCASE DEFAULT NULL,
    `active` INTEGER NOT NULL CHECK (`active` IN (0, 1)),
    `display_order` INTEGER NOT NULL,
    `question_ja` TEXT,
    `answer_ja` TEXT,
    `category` TEXT DEFAULT NULL,
    `featured` INTEGER NOT NULL DEFAULT 0 CHECK (`featured` IN (0, 1)),
    `publication_status` TEXT NOT NULL DEFAULT 'PUBLISHED'
);

CREATE TABLE `faq_service` (
    `faq_id` INTEGER NOT NULL,
    `service_id` INTEGER NOT NULL,
    PRIMARY KEY (`faq_id`,`service_id`),
    CONSTRAINT `fk_fs_faq` FOREIGN KEY (`faq_id`) REFERENCES `faq_items` (`id`),
    CONSTRAINT `fk_fs_service` FOREIGN KEY (`service_id`) REFERENCES `services` (`id`)
);
CREATE INDEX `fk_fs_service` ON `faq_service` (`service_id`);

CREATE TABLE `global_stats` (
    `id` INTEGER PRIMARY KEY AUTOINCREMENT,
    `stat_key` TEXT COLLATE NOCASE DEFAULT NULL,
    `stat_value` TEXT NOT NULL,
    `suffix` TEXT DEFAULT NULL,
    `label` TEXT NOT NULL,
    `description` TEXT DEFAULT NULL,
    `icon` TEXT DEFAULT NULL,
    `accent_color` TEXT DEFAULT NULL,
    `page_group` TEXT DEFAULT NULL,
    `active` INTEGER NOT NULL CHECK (`active` IN (0, 1)),
    `display_order` INTEGER NOT NULL
);
CREATE UNIQUE INDEX `uk_global_stats_stat_key` ON `global_stats` (`stat_key`);

CREATE TABLE `hero_sections` (
    `id` INTEGER PRIMARY KEY AUTOINCREMENT,
    `page` TEXT COLLATE NOCASE DEFAULT NULL,
    `eyebrow` TEXT DEFAULT NULL,
    `title` TEXT DEFAULT NULL,
    `title_highlight` TEXT DEFAULT NULL,
    `subtitle` TEXT,
    `cta_primary_text` TEXT DEFAULT NULL,
    `cta_primary_url` TEXT DEFAULT NULL,
    `cta_secondary_text` TEXT DEFAULT NULL,
    `cta_secondary_url` TEXT DEFAULT NULL,
    `background_video` TEXT DEFAULT NULL,
    `background_image` TEXT DEFAULT NULL,
    `active` INTEGER NOT NULL CHECK (`active` IN (0, 1)),
    `display_order` INTEGER NOT NULL
);

CREATE TABLE `home_success_stories` (
    `id` INTEGER PRIMARY KEY AUTOINCREMENT,
    `title` TEXT NOT NULL,
    `subtitle` TEXT DEFAULT NULL,
    `client_name` TEXT DEFAULT NULL,
    `industry` TEXT DEFAULT NULL,
    `service_name` TEXT DEFAULT NULL,
    `website_url` TEXT DEFAULT NULL,
    `status_badge` TEXT DEFAULT NULL,
    `testimonial_quote` TEXT,
    `main_image_url` TEXT DEFAULT NULL,
    `logo_image_url` TEXT DEFAULT NULL,
    `button_text` TEXT DEFAULT NULL,
    `button_link` TEXT DEFAULT NULL,
    `display_order` INTEGER NOT NULL,
    `active` INTEGER NOT NULL CHECK (`active` IN (0, 1)),
    `highlights_json` TEXT,
    `created_at` TEXT NOT NULL,
    `updated_at` TEXT NOT NULL
);

CREATE TABLE `media_files` (
    `id` INTEGER PRIMARY KEY AUTOINCREMENT,
    `original_name` TEXT NOT NULL,
    `file_path` TEXT NOT NULL,
    `file_type` TEXT DEFAULT NULL,
    `mime_type` TEXT DEFAULT NULL,
    `file_size` INTEGER NOT NULL,
    `alt_text` TEXT DEFAULT NULL,
    `uploaded_at` TEXT DEFAULT NULL
);

CREATE TABLE `navbar_items` (
    `id` INTEGER PRIMARY KEY AUTOINCREMENT,
    `label` TEXT NOT NULL,
    `url` TEXT DEFAULT NULL,
    `parent_id` INTEGER DEFAULT NULL,
    `active` INTEGER NOT NULL CHECK (`active` IN (0, 1)),
    `display_order` INTEGER NOT NULL
);

CREATE TABLE `process_steps` (
    `id` INTEGER PRIMARY KEY AUTOINCREMENT,
    `step_number` INTEGER NOT NULL,
    `title` TEXT NOT NULL,
    `description` TEXT,
    `duration` TEXT DEFAULT NULL,
    `icon` TEXT DEFAULT NULL,
    `accent_color` TEXT DEFAULT NULL,
    `active` INTEGER NOT NULL CHECK (`active` IN (0, 1)),
    `display_order` INTEGER NOT NULL
);

CREATE TABLE `projects` (
    `id` INTEGER PRIMARY KEY AUTOINCREMENT,
    `title` TEXT NOT NULL,
    `description` TEXT,
    `category` TEXT DEFAULT NULL,
    `image_url` TEXT DEFAULT NULL,
    `live_url` TEXT DEFAULT NULL,
    `is_live` INTEGER NOT NULL CHECK (`is_live` IN (0, 1)),
    `technologies` TEXT,
    `active` INTEGER NOT NULL CHECK (`active` IN (0, 1)),
    `display_order` INTEGER NOT NULL,
    `slug` TEXT COLLATE NOCASE DEFAULT NULL,
    `title_ja` TEXT DEFAULT NULL,
    `description_ja` TEXT,
    `project_type` TEXT NOT NULL DEFAULT 'CLIENT',
    `industry` TEXT DEFAULT NULL,
    `client_id` INTEGER DEFAULT NULL,
    `country` TEXT COLLATE NOCASE DEFAULT NULL,
    `development_status` TEXT NOT NULL DEFAULT 'COMPLETED',
    `publication_status` TEXT NOT NULL DEFAULT 'PUBLISHED',
    `featured` INTEGER NOT NULL DEFAULT 0 CHECK (`featured` IN (0, 1)),
    `business_problem` TEXT,
    `our_solution` TEXT,
    `main_features` TEXT,
    `verified_outcomes` TEXT,
    `demo_url` TEXT DEFAULT NULL,
    `seo_title` TEXT DEFAULT NULL,
    `seo_description` TEXT DEFAULT NULL,
    CONSTRAINT `fk_projects_client` FOREIGN KEY (`client_id`) REFERENCES `clients` (`id`)
);
CREATE UNIQUE INDEX `uk_projects_slug` ON `projects` (`slug`);
CREATE INDEX `fk_projects_client` ON `projects` (`client_id`);

CREATE TABLE `service_project` (
    `service_id` INTEGER NOT NULL,
    `project_id` INTEGER NOT NULL,
    `display_order` INTEGER NOT NULL DEFAULT '0',
    PRIMARY KEY (`service_id`,`project_id`),
    CONSTRAINT `fk_sp_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`),
    CONSTRAINT `fk_sp_service` FOREIGN KEY (`service_id`) REFERENCES `services` (`id`)
);
CREATE INDEX `fk_sp_project` ON `service_project` (`project_id`);

CREATE TABLE `services` (
    `id` INTEGER PRIMARY KEY AUTOINCREMENT,
    `title` TEXT NOT NULL,
    `description` TEXT,
    `features` TEXT,
    `image_url` TEXT DEFAULT NULL,
    `icon_svg` TEXT DEFAULT NULL,
    `accent_color` TEXT DEFAULT NULL,
    `active` INTEGER NOT NULL CHECK (`active` IN (0, 1)),
    `display_order` INTEGER NOT NULL,
    `slug` TEXT COLLATE NOCASE DEFAULT NULL,
    `title_ja` TEXT DEFAULT NULL,
    `description_ja` TEXT,
    `category_code` TEXT DEFAULT NULL,
    `category_label` TEXT DEFAULT NULL,
    `customer_problems` TEXT,
    `target_customers` TEXT,
    `business_benefits` TEXT,
    `typical_deliverables` TEXT,
    `featured` INTEGER NOT NULL DEFAULT 0 CHECK (`featured` IN (0, 1)),
    `publication_status` TEXT NOT NULL DEFAULT 'PUBLISHED',
    `seo_title` TEXT DEFAULT NULL,
    `seo_description` TEXT DEFAULT NULL
);
CREATE UNIQUE INDEX `uk_services_slug` ON `services` (`slug`);

CREATE TABLE `site_settings` (
    `id` INTEGER PRIMARY KEY AUTOINCREMENT,
    `setting_key` TEXT COLLATE NOCASE NOT NULL,
    `setting_value` TEXT,
    `description` TEXT DEFAULT NULL,
    `category` TEXT DEFAULT NULL
);
CREATE UNIQUE INDEX `uk_site_settings_key` ON `site_settings` (`setting_key`);

CREATE TABLE `social_profiles` (
    `id` INTEGER PRIMARY KEY AUTOINCREMENT,
    `platform` TEXT COLLATE NOCASE NOT NULL,
    `profile_url` TEXT DEFAULT NULL,
    `enabled` INTEGER NOT NULL DEFAULT 0 CHECK (`enabled` IN (0, 1)),
    `display_order` INTEGER NOT NULL DEFAULT '0'
);
CREATE UNIQUE INDEX `uk_social_platform` ON `social_profiles` (`platform`);

CREATE TABLE `team_members` (
    `id` INTEGER PRIMARY KEY AUTOINCREMENT,
    `name` TEXT NOT NULL,
    `role` TEXT DEFAULT NULL,
    `bio` TEXT,
    `image_url` TEXT DEFAULT NULL,
    `linkedin_url` TEXT DEFAULT NULL,
    `twitter_url` TEXT DEFAULT NULL,
    `portfolio_url` TEXT DEFAULT NULL,
    `department` TEXT DEFAULT NULL,
    `active` INTEGER NOT NULL CHECK (`active` IN (0, 1)),
    `display_order` INTEGER NOT NULL,
    `bio_ja` TEXT,
    `expertise` TEXT DEFAULT NULL,
    `professional_url` TEXT DEFAULT NULL,
    `public_visible` INTEGER NOT NULL DEFAULT 1 CHECK (`public_visible` IN (0, 1))
);

CREATE TABLE `technologies` (
    `id` INTEGER PRIMARY KEY AUTOINCREMENT,
    `name` TEXT NOT NULL,
    `logo_url` TEXT DEFAULT NULL,
    `category` TEXT DEFAULT NULL,
    `active` INTEGER NOT NULL CHECK (`active` IN (0, 1)),
    `display_order` INTEGER NOT NULL
);

CREATE TABLE `testimonials` (
    `id` INTEGER PRIMARY KEY AUTOINCREMENT,
    `client_name` TEXT NOT NULL,
    `client_title` TEXT DEFAULT NULL,
    `client_company` TEXT DEFAULT NULL,
    `content` TEXT NOT NULL,
    `avatar_url` TEXT DEFAULT NULL,
    `rating` INTEGER NOT NULL,
    `active` INTEGER NOT NULL CHECK (`active` IN (0, 1)),
    `display_order` INTEGER NOT NULL
);
