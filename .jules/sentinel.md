## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-04-25 - [Unauthorized File Upload & Login Bypass]
**Vulnerability:** 1) Unauthorized users could upload files to the server's disk (Resource Exhaustion/DoS) because Multer middleware was executed before authorization. 2) Deactivated users could still authenticate through the `/login` route.
**Learning:** 1) Middleware order is critical; resource-intensive operations (like file writes) must follow authorization. 2) Authentication logic must be consistent with authorization logic regarding account status (isActive).
**Prevention:** 1) Always place authorization middlewares (e.g., `isAdmin`) before body-parsing or file-handling middlewares (e.g., `multer`). 2) Enforce account status checks in both login and authorization layers. 3) Implement orphaned file cleanup for failed operations.
