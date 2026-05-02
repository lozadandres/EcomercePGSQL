## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-05-02 - [Unauthorized File Upload via Middleware Ordering]
**Vulnerability:** Authorized product creation routes executed the `multer` file upload middleware before the `isAdmin` authorization check. This allowed unauthorized users to upload files to the server's disk, potentially leading to storage exhaustion (DoS) or uploading malicious content before being rejected with a 403 Forbidden.
**Learning:** Middleware execution order is critical in Express. Placing resource-intensive or side-effect-heavy middleware (like file uploads) before authorization creates a bypass for resource consumption.
**Prevention:** Always place authorization and authentication middlewares before resource-processing middlewares like `multer`. Additionally, implement file size limits and mimetype filtering as a secondary layer of defense.
