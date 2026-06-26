## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-06-26 - [Unrestricted File Upload via Middleware Order]
**Vulnerability:** Files were being written to disk before authorization checks occurred because the `multer` middleware was placed before the `isAdmin` middleware in product management routes.
**Learning:** Middleware execution order is critical for security. Express executes middleware in the order they are defined in the array. Placing a file-processing middleware (like `multer`) before an authorization middleware allows unauthenticated users to occupy disk space and perform potentially resource-intensive operations.
**Prevention:** Always place authentication and authorization middlewares *before* any middleware that processes request bodies or uploads files to disk. Re-verify middleware order whenever new routes or middlewares are added.
