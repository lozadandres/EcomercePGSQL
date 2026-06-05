## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-06-05 - [Authorization Bypass in File Uploads]
**Vulnerability:** The product creation and update routes executed the Multer file upload middleware before the `isAdmin` authorization check. This allowed unauthenticated or unauthorized users to upload files to the server and consume disk space before their request was eventually rejected.
**Learning:** Middlewares in Express execute in the order they are provided. Placing body-parsing or file-handling middlewares before authorization creates a window for resource exhaustion and unauthorized file system writes.
**Prevention:** Always verify user permissions using authorization middlewares before invoking middlewares that handle file uploads or complex body parsing. Harden file uploaders with size limits and MIME type filters to provide defense in depth.
