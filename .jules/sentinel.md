## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-06-03 - [Middleware Execution Order & Multer Hardening]
**Vulnerability:** Product creation/update routes executed the Multer file upload middleware *before* the `isAdmin` authorization middleware. This allowed unauthenticated users to upload files to the server's disk before being rejected. Additionally, Multer lacked file size and type constraints, and 500 errors leaked internal details via `error.message`.
**Learning:** Middleware order is critical; resource-intensive operations or disk writes must always follow authentication and authorization. Relying on default library configurations (like Multer) without explicit constraints can lead to DoS or malicious file upload risks.
**Prevention:** Always place authorization middlewares before any middleware that interacts with the filesystem or performs heavy processing. Explicitly define `limits` and `fileFilter` in Multer to enforce security boundaries. Sanitize all error responses to remove internal stack traces or messages.
