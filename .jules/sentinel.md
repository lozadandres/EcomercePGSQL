## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-06-28 - [Insecure File Upload and DoS via Multer]
**Vulnerability:** Express middleware order allowed unauthorized users to trigger file uploads to the server's disk before authorization was verified. Lack of file size limits and type validation also exposed the server to disk exhaustion and malicious file uploads.
**Learning:** Placing body-parsing or file-processing middleware (like Multer) before authorization checks (`isAdmin`) results in resources being consumed (and files being written) even for rejected requests. Standard Multer configuration without explicit limits is insecure by default.
**Prevention:** Always place authorization middleware *before* file upload or heavy body parsing middleware. Explicitly configure Multer with `limits` (e.g., `fileSize`) and a `fileFilter` to whitelist allowed MIME types and extensions.
