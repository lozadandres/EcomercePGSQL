## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-06-10 - [Unauthorized File Upload via Middleware Ordering]
**Vulnerability:** Files were being written to disk by Multer before authorization middleware (isAdmin) was executed, allowing unauthorized users to cause disk exhaustion (DoS).
**Learning:** Middleware execution order is critical in Express. Placing body-parsing or file-uploading middleware before authorization checks allows unauthenticated requests to consume server resources (CPU, Disk) before being rejected.
**Prevention:** Always place authorization and authentication middlewares before resource-heavy middlewares like Multer. Use a custom wrapper around Multer to handle errors (like file size limits) and return clean, non-leaky JSON responses.
