## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-06-18 - [Insecure Middleware Order for File Uploads]
**Vulnerability:** The application was vulnerable to unauthorized file uploads because the `multer` middleware was executed before the `isAdmin` authorization check in product creation/update routes.
**Learning:** Placing body-parsing or file-handling middleware (like Multer) before authorization checks can lead to resource exhaustion or unexpected files on the server even if the request eventually fails authorization.
**Prevention:** Always place authorization middlewares (e.g., `isAdmin`, `isAuthenticated`) BEFORE file-handling or heavy body-parsing middlewares.
