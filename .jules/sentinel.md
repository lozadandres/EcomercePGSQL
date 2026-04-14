## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-04-14 - [Unauthorized Resource Consumption via File Upload]
**Vulnerability:** Unauthenticated users could upload files to the server because the `multer` middleware was executed before the `isAdmin` authorization middleware. Additionally, a lack of file size and type restrictions posed a Denial of Service (DoS) risk.
**Learning:** In Express, middleware order is critical. For multipart/form-data requests, placing the file processing middleware before authorization allows data to be written to the server before the user is even identified.
**Prevention:** Always place authorization middlewares before resource-intensive middlewares like `multer`. Implement strict file size limits and mimetype filtering at the configuration level to prevent abuse.
