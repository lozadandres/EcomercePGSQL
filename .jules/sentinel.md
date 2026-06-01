## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-06-01 - [Authentication Bypass for Deactivated Users]
**Vulnerability:** Deactivated users (isActive: false) were still able to log in successfully and obtain account details if they provided valid credentials.
**Learning:** The authentication logic in the `/login` route verified email and password but failed to check the user's operational status (`isActive`). While middlewares like `isAdmin` and `isOwnerOrAdmin` checked this flag, the initial login allowed these users to "enter" the system.
**Prevention:** Always include status checks (like `isActive`, `isSuspended`, or `isVerified`) as part of the core authentication flow, immediately after password verification.
