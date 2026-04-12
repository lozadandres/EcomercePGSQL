## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-04-12 - [Authentication Bypass for Deactivated Accounts]
**Vulnerability:** The `/login` endpoint did not check the `isActive` status of users, allowing deactivated accounts to successfully authenticate and obtain their user data.
**Learning:** While authorization middlewares (`isAdmin`, `isOwnerOrAdmin`) correctly blocked deactivated users from accessing protected resources, the initial authentication step failed to enforce this restriction, leading to inconsistent security state and potentially allowing deactivated users to maintain a valid session state in the frontend.
**Prevention:** Authentication logic must always verify account status (e.g., `isActive`, `isLocked`, `isVerified`) before granting access, ensuring that deactivation is immediate and absolute across all entry points.
