## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-06-14 - [Insecure Middleware Order and Information Leakage]
**Vulnerability:** Insecure middleware order in product routes allowed unauthorized users to upload files to the server before authentication/authorization was performed. Additionally, internal error messages were leaked in 500 JSON responses.
**Learning:** Placing `multer` (upload) middleware before authorization middlewares (`isAdmin`) causes the server to process and store files even if the request is eventually rejected. Furthermore, returning raw `error.message` in production-like environments can expose internal database structure or logic.
**Prevention:** Always place authorization middlewares before any middleware that writes to the disk or performs heavy processing. Sanitize all error responses to return generic messages instead of internal details.
