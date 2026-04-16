## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-04-16 - [Unauthorized File Upload & Missing Validation]
**Vulnerability:** Insecure middleware order allowed unauthorized users to upload files to the server before authorization was checked. Lack of file type and size validation also exposed the server to malicious file execution and DoS.
**Learning:** Placing resource-intensive or side-effect-prone middlewares (like `multer`) before authorization checks (`isAdmin`) can lead to unauthorized resource consumption. Input validation for uploads must include both MIME type and extension checks.
**Prevention:** Always execute authentication and authorization middlewares before any file processing. Implement strict `fileFilter` and `limits` in `multer` to enforce security boundaries for user-supplied files.
