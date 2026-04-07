## 2026-04-07 - IDOR in Cart Routes
**Vulnerability:** Insecure Direct Object Reference (IDOR) in `/carrito/:usuarioId` endpoints allowed any user to view or modify another user's cart by changing the `usuarioId` in the URL.
**Learning:** Even when authentication (or a pseudo-authentication like `X-User-ID` header) is present, explicit authorization checks must be performed to ensure a user can only access their own resources.
**Prevention:** Implement a reusable `isOwnerOrAdmin` middleware that compares the authenticated user's ID with the resource owner's ID and allows administrators to bypass the check. Apply this middleware to all user-specific routes.
