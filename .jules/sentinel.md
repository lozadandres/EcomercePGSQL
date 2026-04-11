## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-04-11 - [Unauthenticated File Upload & Middleware Order]
**Vulnerability:** Unauthenticated users could upload files to the server's disk because the file processing middleware (`multer`) was executed before the authorization middleware (`isAdmin`).
**Learning:** Middleware order in Express is critical for security; resource-intensive operations or those with side effects (like saving files to disk) must always follow authorization and authentication checks.
**Prevention:** Always place authorization middlewares (like `isAdmin`, `authenticate`) before any middleware that modifies the server's state or filesystem (like `multer`). Use `fileSize` limits and `fileFilter` for additional defense in depth.
