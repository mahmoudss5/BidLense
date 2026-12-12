# BidLens frontend

React, TypeScript, and Tailwind CSS frontend for the BidLens tender workspace. It
implements the approved login and admin home designs. Authentication uses the
existing FastAPI backend; the admin document workspace currently runs in the browser.

## Local development

Use Node.js 22.12+ or a newer supported LTS release. From the repository root,
create `backend/.env` from `backend/.env.example` if it does not already exist.
Configure `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `SECRET_KEY`, then start the backend:

```bash
docker compose up --build -d db redis backend
```

In another terminal:

```bash
cd frontend
npm ci
npm run dev
```

Open the Local URL printed by Vite. Anonymous visitors are redirected to `/login`.
Use an account created by the backend administrator; public registration is not
available. After sign-in, administrators are redirected from `/` to `/admin`.
Other users see their account page at `/`. The account page is also available at
`/account`; regular users cannot navigate to the admin workspace.

To preview the admin design without starting a backend, run `npm run dev` and open
`/test/admin-preview.html` on the Vite URL. This development fixture uses a demo
identity, makes no authentication requests, and is excluded from the production
build. The normal `/admin` route still requires the existing sign-in flow.

Optional frontend settings are documented in `.env.example`. The defaults work
without creating a frontend `.env`:

| Variable            | Default                 | Purpose                                         |
| ------------------- | ----------------------- | ----------------------------------------------- |
| `VITE_API_BASE_URL` | `/api/v1`               | API base path embedded in the browser build     |
| `API_PROXY_TARGET`  | `http://127.0.0.1:8000` | Backend target for Vite development and preview |

The browser uses same-origin requests. Vite forwards `/api` to FastAPI during
local development. Keep secrets out of `VITE_` variables: those values are public.

## Layers

```text
src/
  app/                        Providers, session cache, and role-based route boundaries
  config/                     Public environment configuration
  features/
    auth/
      services/               HTTP calls, OAuth2 encoding, sign-in, and token persistence
      hooks/                  Form state, session restoration, expiry, and context access
      interfaces/             Typed requests, responses, users, and sessions
      context/                Auth context and provider
      components/             One UI component per file, styled with Tailwind utilities
      pages/                  Login layout composed from small components
    admin/
      components/             Responsive sidebar, header, account menu, and layout
      config/                 Navigation entries
      hooks/                  Shared admin layout actions
    documents/
      services/               Browser persistence, validation, filtering, upload, and CSV export
      hooks/                  Library state, URL filters, and upload state
      interfaces/             Document records, requests, responses, and filters
      components/             Upload controls, library, table rows, and dialogs
      pages/                  Admin home composed from small components
      data/                   Clearly labeled sample records
    settings/
      services/               Account settings GET and profile/password PATCH requests
      hooks/                  Loading, validation, saving, feedback, and cache updates
      interfaces/             Settings response, update request, and feedback types
      components/             Account form and the individual settings cards
      pages/                  Account settings page layout and loading/error states
    workspace/pages/          Authenticated account page
  shared/
    api/                      Fetch client, typed errors, and API contracts
    components/               Reusable brand, fields, password input, buttons, avatar, and modal
    hooks/                    Shared debouncing
    utils/                    File sizes and browser downloads
  test/                       Shared test setup and fixtures
```

The main flow is **component/page → hook → service → backend**. Services contain
their API calls directly and use the shared `apiClient` for HTTP, headers, and
errors. There is no additional API layer inside each feature. The document service
currently uses IndexedDB instead of HTTP.

Hooks own screen behavior: loading, form validation, submissions, selection, and
query cache updates. Components render the UI and call the actions returned by
hooks. Small UI details such as password visibility and dialog focus stay with
their controls. TanStack Query is used inside hooks, not in page/form components.
Each React component has its own file. `app/routes.tsx` declares the routes;
`App.tsx` creates the browser router. Tests use the same route definitions with
a memory router. The app has a single router provider.

For example, account settings is organized as:

```text
AccountSettingsPage / AccountSettingsForm
  → useAccountSettings
    → settingsService
      → apiClient
        → GET /api/v1/users/settings or PATCH /api/v1/users/me
```

Change an endpoint in `settings/services/settingsService.ts`, profile validation
or save behavior in `settings/hooks/useAccountSettings.ts`, and layout in the
settings components. Response/request types live in `settings/interfaces/settings.ts`.

The account menu's **Your account** link opens `/admin/settings`. Password changes
have their own `ChangePassword` component and `useChangePassword` hook. Clicking
**Change password** reveals a separate form for the old password, new password, and
confirmation. Its request sends `old_password` and `password`; the backend verifies
the old password. Success collapses and clears the form, and canceling clears it
without saving. **Save changes** only saves the profile name, even when the password
form is open.

## Admin document preview

The home page includes document selection and drag-and-drop, document type radios,
search, status and type filters, sorting, pagination, row selection, CSV export,
and a document details dialog. Search and filters are reflected in the route query
string. The sidebar and navigation drawer adapt to desktop and mobile; other
admin screens are marked **Soon** until implemented.

Document behavior is frontend-only:

- Eight sample metadata records demonstrate processing, review, ready, and failed
  states. They have no original file and cannot be downloaded.
- Added PDF, DOC, and DOCX files are validated (25 MB per file, five per batch),
  saved in IndexedDB, and marked **Uploaded**. Processing is not simulated.
- Metadata and original files persist across reloads in this browser and origin,
  grouped by the signed-in user's ID. Clearing site data removes them; they do
  not sync between browsers or devices. Account grouping is a convenience for
  the local preview, not a security boundary.
- Original files can be downloaded from their details dialog. CSV export includes
  the selected rows, or all matching records across pages when none are selected.
  Spreadsheet formula prefixes are escaped.
- No document requests are sent to the backend. A future integration can add HTTP
  calls directly to `features/documents/services/documentService.ts` while keeping
  the hooks and components unchanged.

The page labels this behavior as a **Frontend preview**. Existing authentication
requests continue to use the backend as before.

## Audit log UI

`/admin/audit-log` loads activity through `useAuditLog` and `auditLogService`.
Editing filters changes only the draft form. **Apply filters** or Enter submits
the current email, action, and result together, normalizes the email, and resets
the offset to zero. Pagination and Refresh use the applied filters. The filter
form is disabled during requests to prevent duplicate submissions.
**Reset filters** clears both draft and applied filters, returns to the first
page, and keeps the selected row limit. The empty state's **Clear filters** action
does the same. Fresh unfiltered results can be restored from TanStack Query's cache.

The page composition lives in `features/audit-log/pages/AuditLogPage.tsx`:

- `AuditLogPage`: contains both headers and uses the hook for Refresh. It accepts
  `onExport` and `isExporting` for the optional export action.
- `AuditLogFilters`: controlled `values`, draft `onChange`, `onApply(values)`, and `onReset()`.
- `AuditLogTable`: `entries`, `isLoading`, `error`, `onRetry`, `onResetFilters`.
- `AuditLogPagination`: `count`, `skip`, `limit`, optional `hasNext`,
  `onPageChange(skip)`, `onLimitChange(limit)`, `isLoading`.

Email filtering currently matches a complete email address. Date range supports
All time, Today, Last 7 days, and Last 30 days. Calendar ranges include today and
use the browser's local midnight boundaries, sent as UTC `date_from` (inclusive)
and `date_to` (exclusive). Date selections remain drafts until Apply; Reset
removes both bounds. Offset-free UTC audit timestamps are interpreted as UTC
before local display. Pagination matches the backend's offset-based
`skip`/`limit` contract and list response. Previous passes `max(0, skip - limit)`;
Next passes `skip + limit`. The footer shows the visible range without inventing
a total count. By default Next is enabled for a full page (`count === limit`),
which may lead to an empty last page; your hook can override `hasNext` if it knows
there is no more data. Reset `skip` to zero in your hook when the limit or filters
change. The available limits are 10, 25, 50, and 100, within the backend's maximum.

The desktop header has a Collapse/Expand sidebar button. Hiding the sidebar gives
the content its full width; the mobile drawer keeps its separate menu button.
Row expansion and sidebar visibility are local presentation state. The five UI
components are `AuditLogPage`, `AuditLogFilters`, `AuditLogTable`, `AuditLogRow`,
and `AuditLogPagination`. The page owns its headers, the table owns its loading,
error, and empty states, and the row owns the actor, result badge, and expanded
details. This keeps each event's rendering together without extra component files.

The display types live in `interfaces/auditLogInteraces.ts`. Rows use the backend's
`full_name` and `email` fields. When actor details are unavailable, the row shows
the user ID or an unknown-user fallback. Dates use the browser's local time zone.

## Styling

Tailwind CSS is integrated through its Vite plugin. Components use utility classes;
`src/index.css` only imports Tailwind and declares the shared theme. The theme
defines the BidLens palette, typography, control radius, dialog shadow, and the
responsive breakpoints used by the approved design. There are no component CSS
files or custom CSS selectors. Shared controls encapsulate reusable styles, and
the Tailwind Prettier plugin sorts utility classes automatically.

## Authentication contract

1. `LoginRequest` contains an email and password for the UI.
2. The service normalizes the email without changing the password.
3. `authService.signIn` posts an `application/x-www-form-urlencoded` body containing
   `username` and `password` to `POST /api/v1/auth/login`, matching FastAPI OAuth2.
4. The token response is used to request `GET /api/v1/users/me` with a Bearer header.
5. A session is established only after the backend returns the user profile.

The access token and its expiry are stored in `sessionStorage`, scoped to the
current browser tab. Passwords are never stored. Reloading revalidates the profile
with the backend. Expired, rejected, or inactive sessions return to sign-in. A
transient restore error preserves the stored token. Requests are cancellable and
duplicate submissions are disabled. If browser storage is blocked, sign-in works
for the current page lifetime.

Sign-out clears the browser session. The current backend has no token-revocation
or refresh endpoint, so an issued token remains valid until its server-side expiry.
Access control remains enforced by the backend; client route guards are navigation
boundaries, not authorization enforcement.

## Docker

### Development with hot reload

Use Docker Compose 2.24.4 or later. From the repository root:

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d --build --renew-anon-volumes
```

Open `http://localhost:3000`. The additional file overrides only the frontend:
Vite serves the app, watches your mounted source files, and forwards `/api` to
`http://backend:8000` on the existing Compose network. React and Tailwind changes
appear on save without rebuilding the image. The source mount is read-only in the
container; a separate anonymous volume holds the container's `node_modules`.

Filesystem polling is enabled for Docker Desktop file sharing. To use native
file events instead, set `WATCH_USE_POLLING=false` before starting Compose. To
choose another local port, set `FRONTEND_DEV_PORT`, for example:

```bash
FRONTEND_DEV_PORT=3001 docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d --build --renew-anon-volumes
```

When `package.json` or `package-lock.json` changes, rerun the development command.
`--renew-anon-volumes` refreshes the dependency volume from the rebuilt image;
the named PostgreSQL data volume is preserved. When updating an existing stack,
use its existing Compose project name (`-p NAME`) and include any local override
files it requires.

### Compiled frontend through Nginx

From the repository root:

```bash
docker compose up --build
```

The frontend is available at `http://localhost:3000`. A multi-stage build serves
the compiled app through Nginx, forwards `/api` to the backend service, and supports
refreshing client-side routes such as `/login`. Health checks gate frontend startup
on backend readiness. Frontend configuration is compiled at build time, rather than
read from runtime environment variables. This serves a build snapshot; use the
development override above for hot reload. To switch an existing development
frontend back to this mode, run `docker compose up -d --build frontend` with the
same project name. The frontend's production target and Nginx configuration are
unchanged.

## Checks

```bash
npm test
npm run build
npm run format:check
```

`npm run test:watch` runs interactive tests. `npm run lint` runs the project's
ESLint checks. `npm run format` applies the shared Prettier configuration.

Tests cover the actual form encoding and profile request, authentication errors,
network failures, safe session persistence, corrupt and expired storage, session
expiry, protected routes, password visibility, help guidance, and duplicate submits.
Admin tests cover role routing, filtering, pagination, selection, validation,
sample details, and browser-only uploads. Service tests use an in-memory IndexedDB
implementation to check original-file persistence, account grouping, partial batch
failures, and CSV export. They mock authentication HTTP responses and do not contact
a live account or document API.

Account settings tests exercise the page, hook, and service together: loading and
retry, authenticated requests, changed-field payloads, password disclosure and
confirmation, independent profile/password saves, pending submissions, successful
cache updates, cancel, errors, and read-only preview.

## Design asset

`src/assets/login-hero.webp` is a generated photographic asset derived from the
approved BidLens login mockup. It is bundled locally; the page does not depend on
external image or font hosts. All text and form controls are real, accessible HTML.
See [asset provenance](src/assets/README.md) for the generation prompt and encoding details.
