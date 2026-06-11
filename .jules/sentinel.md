## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-06-11 - [Middleware Order & Multer Hardening]
**Vulnerability:** Middleware ordering allowed unauthenticated users to upload files to the server's disk before authorization was checked (DoS risk). Additionally, there were no limits on file size or type.
**Learning:** Placing body-parsing or file-uploading middleware (like Multer) before authorization checks can lead to disk exhaustion or processing overhead by malicious actors. Multer defaults are permissive and require explicit hardening for production use.
**Prevention:** Always place authorization middlewares (like `isAdmin`) BEFORE any middleware that writes to disk or performs heavy processing. Explicitly configure Multer with `limits` (fileSize) and a `fileFilter` (mimetype) to implement defense in depth. Wrap Multer in a custom handler to catch and sanitize errors.
