## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-06-04 - [Middleware Execution Order Vulnerability]
**Vulnerability:** Unauthorized users could upload files to the server because the file upload middleware (Multer) was executed before the authorization middleware (isAdmin) in product management routes.
**Learning:** Middleware order is critical in Express. Data-consuming or side-effect-producing middlewares (like file uploaders) should always be placed after authentication and authorization middlewares to prevent unauthorized resource consumption.
**Prevention:** Always place authorization checks as early as possible in the middleware chain, specifically before any middleware that writes to disk or performs expensive operations.
