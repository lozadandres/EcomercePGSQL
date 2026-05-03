## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-05-03 - [Unauthorized File Upload & Info Leakage]
**Vulnerability:** Unauthorized users could trigger disk-writing file uploads via the `multer` middleware because it was executed before the `isAdmin` authorization check. Additionally, the application leaked sensitive internal details (like file paths and database errors) through detailed error messages in HTTP responses.
**Learning:** Middleware execution order is critical for security; expensive or side-effect-heavy operations (like file processing) must always occur AFTER authentication and authorization. Furthermore, relying on default error messages in production environment risks exposing the system's internal structure.
**Prevention:** Always place authorization middlewares before resource-intensive middlewares like `multer`. Implement a centralized error handler to catch all exceptions and return generic, sanitized messages to the client while logging the detailed errors internally.
