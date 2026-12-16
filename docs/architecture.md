# Architecture

Tech Titans Software is a Spring Boot monolith.

```mermaid
flowchart LR
  Browser --> Static[classpath:/static]
  Browser --> Api[/api]
  Browser --> Admin[/admin]
  Api --> Services
  Admin --> Services
  Services --> MySQL[(MySQL)]
  Admin --> Uploads[APP_UPLOAD_DIR]
  Uploads --> Media[/uploads/cms]
```

Public pages are static HTML, CSS, and JavaScript under `src/main/resources/static`. The administrator dashboard is rendered with Thymeleaf. Flyway owns schema changes. Hibernate validates the schema outside the test profile.

The Java namespace is `com.techtitans.software`.
