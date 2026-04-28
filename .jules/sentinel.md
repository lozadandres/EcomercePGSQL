## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-04-28 - [Middleware Order Vulnerability]
**Vulnerability:** Authorization middleware (`isAdmin`) was executed *after* the file upload middleware (`multer`), allowing unauthorized users to upload files to the server's disk before being rejected.
**Learning:** Middlewares like `multer` process and save files to disk as soon as they are invoked. Placing them before authorization checks creates a Denial of Service (DoS) risk through disk exhaustion and allows processing of potentially malicious files from unauthenticated sources.
**Prevention:** Always place authorization and authentication middlewares *before* any middleware that performs resource-intensive operations or modifies the server's state (like file uploads).
