## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-04-13 - [Unauthorized File Upload via Middleware Ordering]
**Vulnerability:** The `multer` middleware was executed before the `isAdmin` authorization middleware, allowing unauthorized users to upload files to the server and potentially consume disk space before being rejected.
**Learning:** Middleware execution order in Express is critical. Resource-intensive or side-effect-heavy middlewares (like file parsers) should only run after authentication and authorization are verified.
**Prevention:** Always place authorization middlewares before file upload or heavy request body parsing middlewares. Additionally, enforce `fileSize` limits and `fileFilter` type checks in the Multer configuration to provide defense-in-depth against Denial of Service.
