## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-06-16 - [Insecure Middleware Order in File Uploads]
**Vulnerability:** Insecure middleware ordering in product management routes allowed unauthorized users to trigger file uploads to the server's disk before authorization checks were performed.
**Learning:** In Express routes, middlewares are executed in the order they are defined in the array. Placing a file-processing middleware (like `multer`) before an authorization middleware (like `isAdmin`) allows unauthenticated or unauthorized requests to persist files on the server, even if the final response is a 403 Forbidden. This can be exploited for Denial of Service (DoS) via disk exhaustion.
**Prevention:** Always place authorization and authentication middlewares before any middleware that performs resource-intensive operations, such as file parsing, disk writes, or database mutations.
