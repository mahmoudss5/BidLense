# BidLens frontend

React, TypeScript, and Tailwind CSS frontend for the BidLens tender workspace. The first screen
implements the approved login design and authenticates against the FastAPI backend.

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
available. After sign-in, `/` shows the authenticated profile as a small protected
landing page. The tender dashboard will be implemented separately.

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
  app/                        Guest and authenticated route boundaries
  config/                     Public environment configuration
  features/
    auth/
      api/                    HTTP endpoints and OAuth2 request encoding
      services/               Sign-in orchestration and token persistence
      hooks/                  Form state, session restoration, expiry, and context access
      interfaces/             Typed requests, responses, users, and sessions
      context/                Auth context and provider
      components/             One UI component per file, styled with Tailwind utilities
      pages/                  Login layout composed from small components
    workspace/pages/          Authenticated account landing page
  shared/
    api/                      Fetch client, typed errors, and API contracts
    components/               Reusable brand, fields, button, and loading screen
  test/                       Shared test setup and fixtures
```

Components call hooks; authentication hooks use services; services use API
functions. HTTP requests and browser storage stay out of presentation components.
Each React component has its own file. `App.tsx` only declares routes.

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
3. `authApi.login` posts an `application/x-www-form-urlencoded` body containing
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

From the repository root:

```bash
docker compose up --build
```

The frontend is available at `http://localhost:3000`. A multi-stage build serves
the compiled app through Nginx, forwards `/api` to the backend service, and supports
refreshing client-side routes such as `/login`. Health checks gate frontend startup
on backend readiness. Frontend configuration is compiled at build time, rather than
read from runtime environment variables.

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
They mock HTTP responses and do not contact a live account.

## Design asset

`src/assets/login-hero.webp` is a generated photographic asset derived from the
approved BidLens login mockup. It is bundled locally; the page does not depend on
external image or font hosts. All text and form controls are real, accessible HTML.
See [asset provenance](src/assets/README.md) for the generation prompt and encoding details.
