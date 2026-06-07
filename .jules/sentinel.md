## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-06-07 - [Middleware Order Vulnerability in File Uploads]
**Vulnerability:** Files were uploaded and written to disk before authorization was verified because the Multer middleware was placed before the `isAdmin` middleware in product management routes.
**Learning:** Placing body-parsing or file-handling middleware (like Multer) before authorization allows unauthorized users to perform resource-intensive operations or upload potentially malicious files even if the request is eventually rejected.
**Prevention:** Always place authorization middlewares before file-handling or heavy-processing middlewares. Ensure Multer is hardened with file size limits and type filters to prevent DoS and RCE.
