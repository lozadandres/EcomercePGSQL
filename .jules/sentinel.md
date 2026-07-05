## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-07-05 - [Unauthenticated File Uploads & Info Leakage]
**Vulnerability:** Files were being written to disk before authorization checks in product routes. Additionally, internal server errors were leaking implementation details via the `error.message` property in HTTP responses.
**Learning:** Placing `multer` middleware before authorization middleware (`isAdmin`) allows unauthenticated users to fill the server's disk. Improper error handling in catch blocks exposes internal system information to potential attackers.
**Prevention:** Always place authentication and authorization middleware BEFORE file upload or body-parsing middleware that writes to disk. Use a global error handler and `next(error)` to sanitize error responses and prevent information disclosure.
