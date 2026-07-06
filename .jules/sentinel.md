## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-07-06 - [Insecure File Upload Handling and Authorization Bypass]
**Vulnerability:** Unauthorized users could upload arbitrary files to the server's disk because the file-parsing middleware (`multer`) was executed before the authorization middleware (`isAdmin`). Additionally, there were no constraints on file size or MIME type, and internal stack traces were leaked in 500 error responses.
**Learning:** Middleware order is critical for security; processing expensive or persistent operations like file uploads should only happen after the requester's permissions have been verified. Default configurations for libraries like `multer` are often permissive and require explicit hardening.
**Prevention:** Always place authorization middlewares before middlewares that modify the filesystem or perform heavy processing. Use `limits` and `fileFilter` in `multer` to enforce strict upload policies. Centralize error handling to ensure internal implementation details are not exposed to clients.
