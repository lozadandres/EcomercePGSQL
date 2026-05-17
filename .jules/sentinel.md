## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-05-17 - [Unauthorized File Upload via Middleware Ordering]
**Vulnerability:** The `uploadMultiple` (Multer) middleware was positioned before the `isAdmin` authorization middleware in product management routes. This allowed unauthorized users to upload files to the server's disk before being rejected by the access control check.
**Learning:** Middleware order in Express is critical; processing file uploads before authorization creates a DoS risk through storage exhaustion and allows bypassing intended entry controls.
**Prevention:** Always place authentication and authorization middleware BEFORE resource-intensive middleware like `multer`. Implement defense-in-depth by using Multer's `limits` and `fileFilter` to reject malicious files early.
