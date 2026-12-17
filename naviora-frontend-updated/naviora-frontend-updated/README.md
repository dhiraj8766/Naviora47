# Naviora frontend

The uploaded Naviora React application, updated using its existing TanStack Start file routing, TypeScript, Tailwind and shadcn controls. The separate existing Java backend remains the main API.

## Run locally

1. Start PostgreSQL and the separate Spring Boot project first (see its README).
2. Install Node 22+ and npm (or Bun).
3. Copy `.env.example` to `.env` and keep `VITE_API_BASE_URL=http://localhost:8081` for local use.
4. Run `npm install`, then `npm run dev`. Open `http://localhost:8080`.
5. Run `npm test -- --maxWorkers=2` for frontend tests.

No private Groq or database value belongs in frontend variables. API requests include the server session and CSRF token for writes. Missing backend connections display errors, never fake success or demo records.

## Pages

Home, destinations and individual destination pages, trip planner, assistant, map, hotels, restaurants, expenses, guides, community, dashboard, login, registration, and admin.

Hotels/restaurants use the real catalog APIs. Community uses saved posts, likes and comments. Dashboard reads saved trips, expenses and bookings. The administrator can view statistics/users and add/delete catalog places. Destination management APIs are available, but the full destination admin editor is not complete.

## Hosting

The live Lovable preview requires a separately hosted HTTPS Spring Boot address. Localhost in a published visitor's browser refers to their computer, not your backend. Set the public API address and exact backend CORS frontend origin before production verification. Database and Java source are not hosted by the Lovable frontend.

## Verified and remaining

Four frontend tests passed. Seven Java integration tests passed. The browser flow was exercised with temporary real PostgreSQL; no browser errors remained and the mobile menu had no horizontal overflow. See `COMPLETION-REPORT.md` for concrete incomplete features. No live Groq calls were verified and the owner’s existing database was not accessed.
