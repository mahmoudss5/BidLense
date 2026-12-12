# FastAPI Role Management Starter

A simple FastAPI backend with:

- Two roles: `admin` and `user`
- Admin-managed account creation and login
- JWT access tokens
- Password hashing with bcrypt
- PostgreSQL + SQLAlchemy
- Redis + Celery background worker
- Admin dashboard and user management
- Transactional audit logs for authentication and account changes
- Docker Compose for local development

## 1. Run the project

Requirements: Docker and Docker Compose.

```bash
cp .env.example .env
```

Before starting, edit `.env`:
- Change `SECRET_KEY` to a long random value.
- Change `ADMIN_PASSWORD`.
- Change the default admin email if you want.

Start the API, PostgreSQL, Redis and Celery worker:

```bash
docker compose up --build
```

Open:
- API docs: http://localhost:8000/docs
- Health check: http://localhost:8000/health

On first startup, the API creates the admin account configured by `ADMIN_EMAIL` and
`ADMIN_PASSWORD`, if that email does not already exist. Existing accounts are never
automatically promoted to admin.

### Updating an existing database

`Base.metadata.create_all()` creates missing tables; it does not add columns to
existing tables. After adding `User.added_by`, apply the versioned SQL migration
before restarting the API. Run this from the repository root, using the same
Compose project name and override files as your existing stack:

```bash
docker compose exec -T backend python -c '
import sys
from app.db.session import engine

with engine.begin() as connection:
    connection.exec_driver_sql(sys.stdin.read())
' < backend/migrations/001_add_users_added_by.sql

docker compose restart backend
```

The migration adds a nullable self-referencing `added_by` column without changing
existing account data. It is safe to rerun when the column already exists.

## 2. Authentication

Accounts are created by an administrator through `POST /api/v1/admin/users`.
There is currently no public registration endpoint.

### Login

`POST /api/v1/auth/login`

This endpoint uses OAuth2 form data:

```bash
curl -X POST "http://localhost:8000/api/v1/auth/login" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "username=admin@example.com&password=ChangeMe123!"
```

Response:

```json
{
  "access_token": "YOUR_JWT_TOKEN",
  "token_type": "bearer",
  "expires_in": 3600
}
```

Use the token on protected endpoints:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

In Swagger UI, click **Authorize** and enter the email as the username and the password.

## 3. User endpoints

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/v1/users/me` | Admin/User | Get own profile |
| PATCH | `/api/v1/users/me` | Admin/User | Update own name or password |

To change your own password, send both `old_password` and `password` in the PATCH
body. The old password is verified before any changes are saved; a missing or
incorrect old password returns `400`. Name-only updates do not need it.

```json
{
  "old_password": "CurrentPassword123!",
  "password": "NewPassword123!"
}
```

Admin password resets through `/api/v1/admin/users/{id}` keep their existing behavior.

## 4. Admin endpoints

All endpoints below require an active admin JWT.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/admin/dashboard` | User counts and dashboard statistics |
| GET | `/api/v1/admin/users` | List users; supports `skip`, `limit`, `search`, `role`, `is_active` |
| GET | `/api/v1/admin/users/{id}` | View one user |
| POST | `/api/v1/admin/users` | Create a user or another admin |
| PATCH | `/api/v1/admin/users/{id}` | Update email, name, password, role or active status |
| DELETE | `/api/v1/admin/users/{id}` | Delete a user |
| POST | `/api/v1/admin/users/{id}/send-welcome-email` | Queue a welcome email through Celery |
| GET | `/api/v1/admin/tasks/{task_id}` | Check a Celery task's status |

Example admin-created user:

```json
{
  "email": "newuser@example.com",
  "full_name": "New User",
  "password": "StrongPassword123!",
  "role": "user",
  "is_active": true
}
```

Example update:

```json
{
  "role": "admin",
  "is_active": true
}
```

The API prevents an admin from deleting their own account, demoting/deactivating
their own admin account, or removing the last active admin.

## 5. Celery and email

An admin can queue a welcome email from the admin endpoint. The worker is the
`worker` service in Docker Compose. Account creation does not automatically send email.

To send real emails, configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`,
`SMTP_PASSWORD`, `SMTP_FROM`, and `SMTP_USE_TLS` in `.env`, then restart the worker:

```bash
docker compose up -d --force-recreate worker
```

If SMTP is not configured, the task logs a demo message. This lets you verify the
Celery + Redis flow without an email provider.

View worker logs:

```bash
docker compose logs -f worker
```

## 6. Audit logs

Audit records are written for:

- Login success, incorrect credentials, unknown accounts, and inactive accounts.
- Admin account creation, updates, and deletion.
- Changes to a user's own profile or password.
- Welcome-email queue attempts, including broker failures.
- Initial admin creation during startup (once, when the account is first created).

Each record contains `id`, `user_id`, `action`, `result`, and a UTC `timestamp`.
`user_id` identifies the **actor** who performed the operation, including an admin
acting on another account. Unknown-account login attempts and system startup use
`null`. The current table does not store the target account, changed values,
credentials, or tokens.
Records survive deletion of the actor's account. Email-based filtering can only
resolve accounts that still exist with their current email; ID filtering also
works for deleted accounts.

Database changes and their success records commit in the same transaction. If
the operation fails, its changes roll back and a failure record is committed
separately. If audit storage fails, account changes also roll back; failure logging
is best effort when the database itself is unavailable. Email-queue success means
the broker accepted the task, not that email was delivered. Broker enqueueing is
an external side effect and cannot roll back if a later audit commit fails.

All audit endpoints require an active admin token and return newest records first.
They support `skip` (default `0`) and `limit` (default `100`, maximum `100`).

| Method | Endpoint | Filter |
|---|---|---|
| GET | `/api/v1/audit/` | Optional combined `user_id`, `username`, `action`, `result`, `date_from`, `date_to` filters |
| GET | `/api/v1/audit/user/{user_id}` | Actor ID |
| GET | `/api/v1/audit/username/{username}` | Actor's login email, normalized to lowercase |
| GET | `/api/v1/audit/action/{action}` | Action |
| GET | `/api/v1/audit/result/{result}` | `success` or `failure` |

Actions currently recorded are `login`, `add_user`, `update_user`, `delete_user`,
and `send_welcome_email`. The existing `logout` enum value is reserved; there is
no logout endpoint. Audit history has no public create, edit, or delete endpoint.
Read-only requests, request-schema validation errors, and access denials before
an operation reaches its service are not recorded.

Example: `GET /api/v1/audit/?action=update_user&result=failure&limit=20`.

On `/api/v1/audit/`, `date_from` includes records at or after the supplied time;
`date_to` excludes records at or after it. Both accept ISO 8601 datetimes with an
explicit timezone (`Z` or an offset), which are normalized to UTC for comparison.
Either bound may be omitted. Invalid dates, missing timezone offsets, and an end
at or before the start return `422`. Date filters combine with the other filters
before offset/limit pagination. The frontend sends local calendar-day boundaries
as UTC values; use the next day's midnight as the exclusive end of a full day.

## 7. Useful commands

```bash
# Stop services
docker compose down

# Stop services and delete the local PostgreSQL volume
docker compose down -v

# Run tests inside the API container
docker compose exec backend python -m pytest -q
```

Tests use an isolated in-memory SQLite database by default. From the repository root,
the backend suite can also run independently of Compose:

```bash
docker build -t bidlens-backend-test backend
docker run --rm bidlens-backend-test python -m pytest -q -p no:cacheprovider
```

To verify PostgreSQL, provide `TEST_DATABASE_URL` for a **disposable test database**.
The fixtures create and drop its application tables for each test. The suite covers
API serialization and access controls, success and failure records, filtering,
pagination, startup, and rollback when audit insertion or transaction commit fails.
Broker calls are mocked; the tests do not send email.

## 8. Project structure

```text
app/
  api/
    routes/
      auth.py
      users.py
      admin.py
      auditLog.py
    deps.py
    router.py
  core/
    config.py
    security.py
  db/
    base.py
    session.py
  models/
    user.py
    auditLog.py
  repositories/
  services/
  dependencies/
  schemas/
    auth.py
    user.py
    audit_log.py
  tasks/
    celery_app.py
    tasks.py
  main.py
  seed.py
tests/
  test_security.py
  test_audit_integration.py
Dockerfile
docker-compose.yml
requirements.txt
.env.example
```

## Notes before production

This is a starter project, not a fully hardened production deployment. Before deploying:
- Use a strong secret manager value for `SECRET_KEY` and strong database credentials.
- Use HTTPS and configure CORS deliberately if a browser frontend is added.
- Add Alembic migrations instead of relying on `create_all`.
- Add rate limiting, refresh-token rotation/revocation and account recovery.
- Configure SMTP credentials securely.
- Extend integration tests as new tender-processing services are implemented.
