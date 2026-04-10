## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-04-10 - [Unauthorized File Upload through Middleware Misconfiguration]
**Vulnerability:** Unauthorized users could upload files to the server's filesystem because the `multer` middleware was executed before the `isAdmin` authorization middleware.
**Learning:** Express executes middlewares in the order they are defined in the array. Placing a file-processing middleware like `multer` before an authorization check allows unauthenticated/unauthorized data to reach the disk even if the request is eventually rejected with a 403 Forbidden.
**Prevention:** Always place authorization and authentication middlewares before any middleware that processes request bodies or files (like `multer` or `body-parser`) to prevent resource consumption and potential disk exhaustion attacks by unauthorized users.
