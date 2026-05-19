## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-05-19 - [Unauthorized File Upload and Multer Misconfiguration]
**Vulnerability:** Middleware order allowed unauthorized users to upload files to the server before being authenticated/authorized. Additionally, lack of file size limits and type filtering exposed the server to DoS and potentially malicious file uploads.
**Learning:** Express executes middleware in the order they are defined in the route. If `multer` is placed before an authorization middleware, it will process and save the uploaded files to disk regardless of whether the user is allowed to perform the action.
**Prevention:** Always place authentication and authorization middlewares *before* any file processing middleware like `multer`. Implement strict `limits` (fileSize) and `fileFilter` in Multer to apply defense-in-depth.
