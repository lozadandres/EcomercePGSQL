## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-07-07 - [Unrestricted File Upload via Middleware Misordering]
**Vulnerability:** Unauthorized users could upload files to the server's `uploads/` directory by sending requests to the `POST /productos` or `PUT /productos/:id` endpoints, even if the request ultimately failed authorization.
**Learning:** In Express, the order of middleware is critical. Placing `multer` (which writes to disk by default) before authorization middleware (`isAdmin`) allows unauthenticated or unauthorized requests to trigger side-effects like file creation. Furthermore, the lack of file size and type constraints increased the risk of DoS and malicious uploads.
**Prevention:** Always place authentication and authorization middlewares before any middleware that performs disk or database writes. Implement strict `limits` and `fileFilter` in Multer configurations to enforce defense-in-depth. Use a global error handler to avoid leaking internal error details on failure.
