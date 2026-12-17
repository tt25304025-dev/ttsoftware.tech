# Local development

1. Copy `.env.example` to `.env` and replace placeholder database passwords with local values.
2. Start MySQL and Mailpit with `docker compose --env-file .env up -d mysql mailpit`.
3. Set `ADMIN_BOOTSTRAP_ENABLED=true`, a username, and a password of at least 12 characters for the first start only.
4. Run `.\scripts\start-local.ps1`, or load `.env` into the process and run `.\mvnw.cmd spring-boot:run`.
5. Open `http://127.0.0.1:8081`.
6. Stop only this project's services with `.\scripts\stop-local.ps1`.

The local database is `ttsoftware_tech_dev` on `127.0.0.1:3317`. Mailpit listens on `127.0.0.1:1025` and its inbox is `http://127.0.0.1:8025`.

Administrator bootstrap runs once. Later starts do not recreate a deleted administrator. The bootstrap password is never written to application logs.
