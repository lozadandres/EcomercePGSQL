## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-04-21 - [Bypassable Login for Inactive Accounts]
**Vulnerability:** Deactivated users were still able to successfully authenticate via the `POST /login` route, even though their subsequent access to protected resources was blocked by middleware.
**Learning:** Authentication logic (login) and authorization logic (middlewares) were inconsistent in how they handled account status (`isActive`). While middlewares blocked access, the login route completely ignored the `isActive` flag.
**Prevention:** Always verify account status (e.g., `isActive`, `isLocked`, `emailVerified`) during the authentication process. Consistency between login requirements and authorization middleware is crucial for a cohesive security model.
