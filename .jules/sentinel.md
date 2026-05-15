## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-05-15 - [Unauthorized File Upload & DoS Risk]
**Vulnerability:** Product routes (`POST /productos`, `PUT /productos/:id`) executed Multer file processing before authorization checks, allowing unauthorized users to upload files to the server. Additionally, there were no file size or type restrictions.
**Learning:** Middleware order is critical for security; processing expensive or disk-writing operations like file uploads before authorization enables Denial of Service (DoS) and disk exhaustion attacks.
**Prevention:** Always place authorization middlewares (`isAdmin`, `isAuthenticated`) BEFORE file processing middlewares (`multer`). Implement strict file size limits and mimetype/extension filters to reduce the attack surface.
