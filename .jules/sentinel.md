## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-06-30 - [Unauthorized File Upload & Missing Input Validation]
**Vulnerability:** Unauthorized users could upload files to the server's disk, and there were no restrictions on file type or size for product images.
**Learning:** Middleware order is critical; `multer` was placed before authorization checks, causing files to be processed and saved before access was denied. Additionally, the lack of `multer` limits and file filters exposed the server to DoS and malicious file uploads.
**Prevention:** Always place authorization middleware *before* file processing middleware. Implement strict `fileSize` limits and `fileFilter` validations for all upload endpoints.
