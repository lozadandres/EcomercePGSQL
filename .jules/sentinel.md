## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-04-20 - [Unauthorized File Upload & Information Leakage]
**Vulnerability:** Files could be uploaded by unauthorized users because the `multer` middleware was executed before the `isAdmin` authorization check. Additionally, server-side logs and error responses leaked sensitive information (headers, stack traces).
**Learning:** Middleware order is critical; resource-intensive or side-effect-producing middlewares (like file uploads) must always follow authorization checks. Verbose logging and error responses can expose internal system details or user identifiers (like `X-User-ID`).
**Prevention:** Place authorization middlewares BEFORE any resource processing middlewares. Use a centralized error handler to return generic messages for 500 errors and strictly control what gets logged to console/files.
