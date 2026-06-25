## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-06-25 - [Insecure File Upload and Middleware Ordering]
**Vulnerability:** The product creation and update endpoints allowed uploading any file type (e.g., .html for XSS) and processed/saved files before verifying administrator privileges.
**Learning:** Multer was configured without `fileFilter` or `limits`, and it was placed before the `isAdmin` authorization middleware. This allowed unauthorized users to upload potentially malicious files and consume server resources.
**Prevention:** Always place authorization middleware BEFORE file upload middleware (like Multer) to fail fast and prevent unauthenticated/unauthorized writes to disk. Use `fileFilter` to restrict allowed mimetypes and `limits` to enforce maximum file sizes.
