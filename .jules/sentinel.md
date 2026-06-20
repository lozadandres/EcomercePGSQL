## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-06-20 - [Unauthorized File Upload via Middleware Ordering]
**Vulnerability:** Files were uploaded to the server before authorization was verified because the `multer` middleware was placed before the `isAdmin` middleware in product management routes. This allowed unauthorized users to perform a Denial of Service (DoS) attack by filling up server storage.
**Learning:** Middleware execution order is critical. Data-consuming or side-effect-producing middleware (like file upload handlers) should always be preceded by authentication and authorization checks.
**Prevention:** Always place authorization middlewares (e.g., `isAdmin`, `isAuthenticated`) before any middleware that writes data to the filesystem or performs expensive operations.
