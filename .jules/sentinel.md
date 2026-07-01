## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-07-01 - [Backend Hardening: Headers, Uploads, and Error Handling]
**Vulnerability:** The application was vulnerable to information leakage via detailed error messages, lacked standard security headers, and had insecure file upload configurations that allowed unauthorized users to upload large, non-image files before authorization was verified.
**Learning:** Middleware ordering is critical; placing file upload middleware before authorization allows files to be written to disk even if the request is eventually rejected. Additionally, the default `multer` configuration is permissive, and failing to sanitize 500 error responses can expose internal system details.
**Prevention:** Always place authorization middlewares before resource-intensive middlewares like `multer`. Use `helmet` for standard security headers, enforce strict file size and type limits on uploads, and replace detailed error messages with generic responses in production.
