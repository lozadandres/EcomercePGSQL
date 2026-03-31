## 2026-03-31 - [IDOR in Cart Routes]
**Vulnerability:** Insecure Direct Object Reference (IDOR) on all `/carrito/:usuarioId` endpoints allowed any user to view, modify, or delete any other user's cart by changing the `usuarioId` in the URL.
**Learning:** The application relied on the frontend to provide the correct `usuarioId` but lacked server-side validation to ensure the authenticated user (identified via `X-User-ID` header) actually owned the resource.
**Prevention:** Always implement server-side authorization checks (like the new `isOwnerOrAdmin` middleware) that compare the identity of the requester against the owner of the resource being accessed.

## 2026-03-31 - [Information Leakage in Auth Middlewares]
**Vulnerability:** Authorization middlewares were returning the full `error` object in the response, potentially leaking sensitive system information or stack traces.
**Learning:** Default error handling in Express/Sequelize can include detailed information that should not be exposed to the client.
**Prevention:** Explicitly return only necessary information (e.g., `error.message`) in API responses.

## 2026-03-31 - [Testing with In-Memory SQLite]
**Vulnerability:** N/A (Testing Pattern)
**Learning:** The backend is configured for PostgreSQL, which may not be available in all test environments. Using an in-memory SQLite database for testing allows for faster and more reliable security verification without external dependencies.
**Prevention:** Use `NODE_ENV=test` to switch to a lightweight, in-memory database for automated tests.
