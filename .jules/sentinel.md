## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-05-01 - [Insecure Middleware Order in File Uploads]
**Vulnerability:** File upload middleware (`multer`) was executed before the authorization middleware (`isAdmin`), allowing unauthorized users to upload files to the server and potentially cause disk exhaustion (DoS).
**Learning:** Middleware execution order is critical in Express. Processing request bodies or files before authentication/authorization can expose the server to resource exhaustion or malicious file processing by unverified actors.
**Prevention:** Always place authentication and authorization middlewares before any resource-intensive or state-changing middlewares like `multer` or heavy body parsers.
