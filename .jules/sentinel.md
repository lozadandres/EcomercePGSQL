## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-04-18 - [Authentication Bypass for Deactivated Users]
**Vulnerability:** Deactivated users were able to successfully authenticate via the `/login` endpoint because the status check was only present in authorization middlewares, not at the point of authentication.
**Learning:** Security checks must be applied at every layer. Authenticating a user without verifying their account status allows "ghost" sessions that can bypass later checks if those checks are inconsistently applied or if the session is used in contexts where the `isActive` flag is not re-verified.
**Prevention:** Always verify account status (e.g., `isActive`, `isLocked`, `isExpired`) during the authentication process and reject login attempts for invalid accounts with a generic error message.
