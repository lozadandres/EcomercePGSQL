## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-04-22 - [Middleware Order & Information Leakage]
**Vulnerability:** Unauthorized file uploads were possible because `multer` processed files before the `isAdmin` check. Additionally, server logs and 500 error responses leaked sensitive internal information and headers.
**Learning:** Middleware execution order is critical for security; resource-intensive or disk-writing middlewares must always follow authorization checks. Generic error handling is necessary to prevent leaking system internals through `err.message`.
**Prevention:** Always place `multer` or similar middlewares after all authentication and authorization checks. Implement a global error handler and use generic error messages for internal failures.
