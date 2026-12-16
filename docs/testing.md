# Testing

```powershell
.\mvnw.cmd clean test
.\mvnw.cmd verify
.\mvnw.cmd clean package
```

Tests use the `test` profile and an in-memory H2 database. They cover context startup, administrator login and logout, anonymous denial, CSRF rejection, private path denial, public settings filtering, contact validation, admin page rendering, content creation, and upload rejection.

Flyway against MySQL is verified by starting the application with the isolated local database.
