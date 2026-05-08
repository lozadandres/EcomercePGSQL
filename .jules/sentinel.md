## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-05-08 - [Internal Information Leakage and Sensitive Header Exposure]
**Vulnerability:** The application was leaking internal database error messages (e.g., Sequelize validation errors) to the client through 500 error responses and logging raw authentication headers (`X-User-ID`) in plaintext to the server console.
**Learning:** Fragmented error handling across routes resulted in inconsistent security postures. Relying on `res.status(500).json({ error: error.message })` exposes internal schema details. Additionally, naive logging of all request headers risks exposing session-like identifiers in persistent logs.
**Prevention:** Implement centralized error-handling middleware to mask internal details from the client while logging them on the server. Use header redaction in logging middleware for any headers used for authentication or authorization.
