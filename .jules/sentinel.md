## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-05-14 - [Insecure Middleware Ordering and Unhardened Uploads]
**Vulnerability:** Middleware ordering allowed Multer to process and save files to disk before authorization (`isAdmin`) was verified. Additionally, Multer was not configured with file size limits or type filters, enabling potential DoS via large files and storage of non-image assets.
**Learning:** Placing file-processing middleware (like Multer) before authorization checks creates a "pre-auth" attack surface where unauthorized users can consume server resources (disk, CPU). Global error handlers are also necessary to prevent leaking internal details when Multer limits are hit.
**Prevention:** Always place authorization middleware BEFORE file upload or resource-heavy processing middleware. Implement strict `limits` and `fileFilter` in Multer to enforce defense-in-depth at the application layer.
