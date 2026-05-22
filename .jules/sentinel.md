## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-05-22 - [Insecure File Upload and DoS Vector]
**Vulnerability:** Insecure Multer configuration allowed unauthorized users to trigger file uploads (pre-authorization processing), had no file size limits (DoS risk), and no file type validation (RCE risk).
**Learning:** Placing `multer` middleware before authorization checks (`isAdmin`) allows unauthorized requests to consume disk space and perform expensive file operations before being rejected. Lack of `limits` and `fileFilter` exposes the server to resource exhaustion and malicious file uploads.
**Prevention:** Always place authorization middleware BEFORE file upload middleware. Configure Multer with strict `limits` (e.g., `fileSize`) and a `fileFilter` that validates both mimetype and extension. Implement a global error handler to safely manage Multer errors without leaking server details.
