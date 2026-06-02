## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-06-02 - [Insecure Middleware Ordering for File Uploads]
**Vulnerability:** The Multer middleware was placed before the authorization middleware (`isAdmin`) in product management routes. This allowed unauthorized users to upload files to the server's disk before being rejected by the authorization check. Additionally, the configuration lacked file size and type restrictions.
**Learning:** Middleware order is critical for security; expensive or side-effect-heavy operations (like writing to disk) should always happen AFTER authentication and authorization. Relying on default Multer settings can lead to DoS (disk exhaustion) and RCE/malware risks if file types aren't restricted.
**Prevention:** Always place authorization middlewares before file processing middlewares. Hardened Multer configurations with `limits` and `fileFilter` are mandatory for any public-facing upload endpoint.
