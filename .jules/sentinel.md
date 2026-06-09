## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-06-09 - [Middleware Order & Information Leakage]
**Vulnerability:** Files were being written to disk by Multer *before* authorization checks (isAdmin) occurred, and sensitive internal errors were leaked via `error.message` in 500 responses.
**Learning:** Placing body-parsing or file-uploading middleware before authentication/authorization allows unauthenticated users to trigger side effects (like disk writes) and potentially perform DoS. Additionally, returning raw error messages from ORM/Database can expose schema details or logic.
**Prevention:** Always place authentication and authorization middlewares *before* any middleware that performs heavy processing or writes to disk. Sanitize all 500 error responses to return generic messages instead of implementation details.
