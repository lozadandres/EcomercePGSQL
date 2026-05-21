## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-05-21 - [Unauthenticated File Processing in Product Routes]
**Vulnerability:** Middleware ordering allowed Multer to process and save file uploads to the server's disk before the `isAdmin` authorization check was executed on product routes.
**Learning:** In Express, middleware order is critical. Processing expensive or state-changing operations (like file uploads) before authorization creates a Denial of Service (DoS) risk, as an unauthenticated attacker can exhaust server storage without valid credentials.
**Prevention:** Always place authentication and authorization middleware BEFORE resource-intensive middleware like Multer. Combine this with strict file size limits and mimetype filtering to implement defense-in-depth for file uploads.
