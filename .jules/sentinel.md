## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-04-26 - [Bypass of Account Deactivation during Login]
**Vulnerability:** Deactivated users were still able to successfully authenticate via the `/login` endpoint, even if subsequent middleware blocked their access to specific resources.
**Learning:** Checking account status only at the middleware level allows "ghost" sessions to be created for inactive users. Authenticating an inactive user is a violation of the "fail securely" principle.
**Prevention:** Enforce account status checks (like `isActive`) directly within the authentication logic. Use generic error messages to prevent account enumeration.
