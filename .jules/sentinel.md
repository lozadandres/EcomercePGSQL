## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-06-12 - [Authentication Bypass for Deactivated Users]
**Vulnerability:** Users with `isActive: false` were still able to log in successfully via the `POST /login` route, potentially allowing banned or deactivated users to maintain an active session.
**Learning:** The login logic only verified email and password match, neglecting the account's operational status. Additionally, verbose error responses leaked internal details.
**Prevention:** Always verify user status flags (like `isActive`) during the authentication process. Use generic error messages for all 500 responses to prevent information leakage.
