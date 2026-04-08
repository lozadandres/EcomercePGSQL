# Sentinel Security Journal

## 2026-04-08 - Initial Security Audit
**Vulnerability:**
1. **IDOR in Cart Routes:** All `/carrito/:usuarioId` routes lack authorization, allowing any user to view or modify any other user's cart.
2. **Middleware Order Vulnerability:** In `/productos` routes, `uploadMultiple` (multer) is executed before `isAdmin`. This allows unauthorized users to upload files to the server before their permissions are even checked.
3. **Incomplete Authorization:** `isAdmin` middleware does not check if the user is active (`isActive`), and leaks full error objects in case of failure.

**Learning:** Middleware order is critical when dealing with resource-intensive operations or file uploads. Authorization should always come first.

**Prevention:** Always place authentication and authorization middleware at the beginning of the middleware chain. Use a reusable `isOwnerOrAdmin` pattern for personal resource access.
