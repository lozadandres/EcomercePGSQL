## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-07-08 - [Middleware Order and Unauthorized File Uploads]
**Vulnerability:** Middleware ordering allowed files to be uploaded and saved to the server's disk before authorization checks were performed. Specifically, `multer` was positioned before the `isAdmin` check in product management routes.
**Learning:** `multer` (and similar body-parsing middleware for file uploads) processes and saves files as soon as it is executed. If authorization occurs after this step, an attacker can still exhaust server resources (disk space, CPU) and leave unauthorized files on the system even if the request is eventually rejected with a 403 Forbidden.
**Prevention:** Always place authorization and authentication middlewares *before* any middleware that performs resource-intensive operations or persists data, such as file upload handlers.
