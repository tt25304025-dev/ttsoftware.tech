# Security operating notes

- Public files are served from `classpath:/static/` and from validated files under `/uploads/cms/{uuid}.{ext}`.
- Administrator pages and `/api/admin/**` require the `ADMIN` role.
- State-changing administrator requests require a CSRF token. The public contact submission is the only CSRF exception.
- Login attempts are rate limited.
- Uploaded SVG, HTML, script, and executable content is rejected. Image and video content is checked against file signatures.
- Public settings responses include only allowlisted keys.
- Password hashes are excluded from JSON output.
- Production startup requires `DB_PASSWORD` and `EMAIL_SETTINGS_ENCRYPTION_KEY`.
- Production session cookies are marked Secure.

Do not commit `.env`, `.local`, or runtime uploads.
