## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-06-17 - [Information Leakage in Logs and Error Responses]
**Vulnerability:** Critical endpoints (Auth/AuthZ) were leaking internal exception details via `error.message` in 500 responses, and a global logging middleware was exposing sensitive headers (`X-User-ID`, `Authorization`, `Cookie`) in plaintext.
**Learning:** Defaulting to verbose error responses in development often carries over to production, providing attackers with insights into the server's internal state, database structure, or library versions. Similarly, indiscriminate logging of request headers can lead to PII and credential exposure in log files.
**Prevention:** Implement a generic error handling pattern for production that logs details server-side while returning sanitized messages to the client. Always redact known sensitive headers in logging middlewares using a whitelist or blacklist approach.
