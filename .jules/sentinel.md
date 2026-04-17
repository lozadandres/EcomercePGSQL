## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-04-17 - [Unauthorized File Upload / Resource Consumption]
**Vulnerability:** Resource consumption and unauthorized file upload. The `multer` middleware was executed before the `isAdmin` authorization check in product management routes, allowing unauthenticated users to upload files to the server.
**Learning:** Express middleware order is critical. Resource-intensive or side-effect-heavy middlewares (like those handling file uploads or parsing large bodies) should always be placed after authentication and authorization checks to prevent Denial of Service (DoS) and unauthorized resource usage.
**Prevention:** Always verify permissions before processing file uploads or large request bodies. Implement strict file size limits and type validation at the middleware level to further protect server resources.
