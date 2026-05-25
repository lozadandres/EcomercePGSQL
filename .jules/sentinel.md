## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-05-25 - [Insecure File Upload and Information Leakage]
**Vulnerability:** Unauthorized users could upload arbitrary files via the product management routes because file processing occurred before authorization checks. Additionally, Multer lacked file type and size validation, and the application leaked internal error details in authorization failures.
**Learning:** Middleware execution order is critical; authorization must always precede resource-heavy operations like file uploads. Relying on default middleware configurations without security constraints (limits, filters) exposes the server to DoS and malicious file storage.
**Prevention:** Always place authorization middlewares before file-handling middlewares. Implement strict file type filtering and size limits at the middleware level. Use a global error handler to mask internal server details and provide standardized error responses for 500 and specialized 400 errors.
