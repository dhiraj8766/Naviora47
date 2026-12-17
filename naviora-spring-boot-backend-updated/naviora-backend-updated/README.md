# Naviora Spring Boot backend

Updated existing Java 21 / Spring Boot 3.5.7 application. The main database remains your local PostgreSQL `navidbb`. No database or authentication provider has been substituted.

## Local setup

1. Install Java 21, Maven 3.9+ and PostgreSQL 14+.
2. Create database `navidbb` in your existing PostgreSQL installation. Do not delete an existing database.
3. Set `NAVIORA_DB_PASSWORD` in your IDE run configuration or shell. Other variables are documented in `.env.example`; Spring does not automatically load that file.
4. Run `mvn spring-boot:run` from this folder. The default profile is `local` and port is 8081.
5. Run the separate frontend at `http://localhost:8080`.

PowerShell, without putting credentials in source:

```powershell
$env:NAVIORA_DB_PASSWORD = Read-Host "Local PostgreSQL password"
mvn spring-boot:run
```

## Database migrations

Flyway applies V1–V4 on startup. Existing V1/V2 files are preserved. New migrations add account roles/activity flags, catalog listings, community posts/likes/comments, and itinerary preferences. No migration drops existing records; no startup code seeds demo travel records. Existing seeded rows are not automatically deleted because their origin cannot be safely distinguished from real content.

Back up a real database before upgrading. If the schema exists without Flyway history, inspect it and establish an appropriate baseline before running; do not enable create-drop or overwrite the schema.

## Authentication and security

Registration hashes the original password once using BCrypt. Login matches the unchanged password against that hash. Manual session login rotates an existing session ID. Browser sessions survive refresh; logout invalidates them. Cookie writes require a CSRF token from `/api/auth/csrf` using its returned header. CORS allows only `NAVIORA_FRONTEND_ORIGIN`.

Register/login/me responses also include an expiring signed access token for bearer clients; the browser currently uses its HTTP-only server session. In development an ephemeral signing key is generated inside the JVM; configure `NAVIORA_JWT_SECRET` securely for production. Tokens expire after one hour; bearer logout does not revoke a token before expiration. Do not log tokens, password hashes or provider keys.

Private records require a real signed-in account. The shared development-user fallback is removed. Admin APIs require ADMIN. First register a real owner, then promote that specific account through trusted PostgreSQL administration:

```sql
UPDATE app_users SET role = 'ADMIN' WHERE email = '<your registered owner email>';
```

Log out and back in after role changes. Never expose role assignment during registration. Role changes are reflected in newly authenticated sessions; revocation of already-issued bearer tokens is not implemented.

## Groq

Set `NAVIORA_AI_API_KEY` in your local backend environment using a replacement key from Groq Console → API Keys. The uploaded key was exposed and should be revoked. The default endpoint/model are Groq chat completions and `llama-3.3-70b-versatile`. Existing timeouts are five seconds to connect and thirty seconds to read. Provider failures return clearly labeled non-AI guidance; that fallback is not destination-specific AI. Live Groq verification still requires a replacement credential.

## API documentation and tests

- Health: `http://localhost:8081/actuator/health`
- Swagger UI: `http://localhost:8081/swagger-ui/index.html`
- OpenAPI: `http://localhost:8081/v3/api-docs`
- See `API.md` for route summary.
- `mvn test`: seven integration tests, isolated H2 database, including repeat login, owner-only trip/expense edits, community interactions, admin access, CSRF rejection, and no-demo startup.

The frontend was also exercised against temporary real PostgreSQL 17: registration, refresh, generation/saving of an explicitly labeled fallback plan, community creation/like/comment, refresh persistence, logout and login again with the same password and saved trip.

## Production hosting

Lovable hosts the frontend, not this JVM server. Host this application separately with PostgreSQL and HTTPS, set exact frontend origin, secure cookie flags, production database settings and signing key, and provide its public HTTPS API address. Do not use the temporary verification server as production infrastructure.

## Remaining scope

See the delivered `COMPLETION-REPORT.md`. This is a verified partial implementation, not a production-ready completion of every module in the original brief.
