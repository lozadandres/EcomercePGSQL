## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-05-11 - [Unauthorized File Upload (Multer Middleware Order)]
**Vulnerability:** Files were uploaded and saved to the disk even if the request was unauthorized. This occurred because the `multer` middleware was placed before the `isAdmin` authorization middleware in the product creation and update routes.
**Learning:** Express executes middleware in the order they are defined in the array. If a file-parsing middleware (like Multer) is placed before an authorization middleware, it will process the multipart request and save files to the `uploads/` directory before the authorization check even runs. This can lead to disk exhaustion (DoS) or storage of malicious files by unauthorized actors.
**Prevention:** Always place authorization and authentication middleware BEFORE any middleware that processes file uploads or consumes significant resources.
