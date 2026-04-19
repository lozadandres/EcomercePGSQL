## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-04-19 - [Unauthorized File Upload via Middleware Misordering]
**Vulnerability:** Files were uploaded to the server's disk even for unauthorized requests because the `multer` middleware was placed before the `isAdmin` authorization check.
**Learning:** Express executes middlewares in the order they are defined in the route array. Resource-intensive or side-effect-heavy middlewares (like file uploaders) must always follow authorization checks to prevent unauthorized resource consumption.
**Prevention:** Standardize route definitions to always place authorization middlewares (e.g., `isAdmin`, `isOwnerOrAdmin`) at the beginning of the middleware chain.
