## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-05-04 - [Insecure File Upload Handling]
**Vulnerability:** File uploads were processed by Multer before authorization checks, allowing unauthorized users to consume disk space. Additionally, there were no file type or size restrictions, enabling potentially malicious uploads and DoS.
**Learning:** Middleware execution order is critical; body-parsing or file-handling middleware should generally follow authorization when possible, especially if they perform disk writes. Relying on default Multer settings without explicit limits and filters is a common security oversight.
**Prevention:** Always place authorization middleware before file upload middleware. Configure Multer with strict `fileFilter` for MIME types and `limits` for file size. Implement a global error handler to manage upload errors securely.
