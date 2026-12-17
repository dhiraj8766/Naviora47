# Naviora API summary

All private requests require an authenticated session or a valid bearer token. Cookie-based writes additionally require `/api/auth/csrf` and its returned token header.

| Area | APIs |
| --- | --- |
| Auth | GET csrf, POST register/login/logout, GET me under /api/auth |
| Trips | GET/POST /api/itineraries; GET/PUT/DELETE /api/itineraries/{id} |
| Expenses | GET/POST /api/expenses; PUT/DELETE /api/expenses/{id} |
| Destinations | GET /api/destinations?search=; GET /api/destinations/{id} |
| Catalog | GET /api/hotels, /api/restaurants and /{id} |
| Community | GET (page) /api/community; POST; PUT/DELETE /{id}; POST /{id}/like and /{id}/comments |
| Guides | GET /api/guides; POST /api/guides/book; GET /api/guides/bookings |
| Maps | GET /api/maps/regions; POST /api/maps/download-cache (request metadata only) |
| Chat | POST /api/chat/message; GET/DELETE /api/chat/history |
| Admin | GET /api/admin/stats and /users; PUT /users/{id}; POST/PUT/DELETE /listings and /destinations |

Swagger/OpenAPI provide request schemas. User DTOs never contain password hashes. A booking has REQUESTED status, not a fabricated confirmation. Public catalog data has estimated prices, not live availability or verified ratings.
