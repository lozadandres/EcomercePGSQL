## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-06-21 - [Unauthenticated File Upload via Middleware Misordering]
**Vulnerability:** The application allowed files to be uploaded and saved to the server before verifying the user's authorization. This was because the `multer` middleware was placed before the `isAdmin` middleware in product management routes.
**Learning:** Middleware order is critical for security. Multer processes the multipart/form-data stream and writes files to the disk as soon as it is invoked. If authorization happens after Multer, the files are already on the server by the time the request is rejected.
**Prevention:** Always place authorization middlewares (like `isAdmin` or `isAuthenticated`) before any middleware that writes data to the disk or performs expensive processing (like `multer`). Additionally, always use `limits` and `fileFilter` in Multer to restrict the size and type of uploaded files.
