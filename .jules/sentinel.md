## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-06-15 - [Unprotected File Upload and Middleware Order]
**Vulnerability:** Product management routes processed file uploads before verifying administrator privileges. Additionally, no file type or size restrictions were enforced.
**Learning:** Placing `multer` middleware before authorization middleware (`isAdmin`) allows unauthorized users to upload files to the server's disk, leading to potential Denial of Service (DoS) or storage exhaustion. The lack of `fileFilter` also allowed malicious files (e.g., HTML with XSS) to be served from the application's domain.
**Prevention:** Always place authentication and authorization middlewares *before* any middleware that processes request bodies or files (like Multer). Implement strict file type validation and size limits at the middleware level.
