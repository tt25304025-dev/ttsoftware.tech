# Deployment preparation

This project is prepared for local development. It has not been deployed.

Before any future production deployment:

- Provide production secrets through the environment.
- Use the `prod` profile so session cookies require HTTPS.
- Keep Flyway migrations ordered and review them against the real production schema first.
- Do not enable Hibernate `create-drop` or automatic schema updates.
- Point mail at an approved SMTP service only when real delivery is intended.
- Keep upload storage outside the public source tree.

The canonical public domain used in metadata is `https://ttsoftware.tech`. The status of `techtitansdev.online` is unresolved and it is not configured as an active hostname by this project.

Docker Compose can build the application with `docker compose --env-file .env --profile app up --build`. The image build runs the test suite.
