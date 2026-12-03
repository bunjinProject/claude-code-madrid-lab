# ops-dashboard

- Spring Boot 3.2 / Java 17 read-only JSON API under `/api` (plain SQL with Spring JDBC, Flyway, no JPA) + vanilla JS page in `src/main/resources/static/` (no build step, charts are inline SVG).
- Run: `docker compose up -d db` then `./mvnw spring-boot:run` (http://localhost:8080). No DB: `SPRING_PROFILES_ACTIVE=demo` (H2, same seed).
- Test: `./mvnw test` (JUnit, H2) and `npm test` (Jest + jsdom). Both must stay green.
- "Today" is pinned to 2026-09-21 (`ops.today`, `ClockConfig.java`); default range is the last 30 days ending today.
- Frontend code lives in `initApp(document, fetchImpl)` in `app.js` so it runs in the browser and in Jest.
- Every element id in `index.html` must be listed in `REGISTERED_IDS` in `src/test/javascript/setup/loadApp.js` (harness.test.js enforces it).
- Seed data comes from `tools/make_seed.py`; don't hand-edit `V2__seed.sql`.
- Tickets live in `docs/tickets/`; the ticket file wins over chat.
- pom.xml dependencies are frozen. Any change needs a CHG ticket.
