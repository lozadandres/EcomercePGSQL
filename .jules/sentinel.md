## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-07-04 - [Insecure File Upload and Info Leakage]
**Vulnerability:** Unauthorized users could trigger file uploads to the server because the `multer` middleware was executed before the `isAdmin` authorization check. Additionally, the application leaked sensitive internal information by including `error.message` in HTTP 500 responses.
**Learning:** Middleware execution order is critical for security; processing expensive or state-changing operations (like file uploads) before authorization can lead to resource exhaustion and unauthorized disk usage. Furthermore, exposing raw error messages can reveal database structure, file paths, or dependency versions to an attacker.
**Prevention:** Always place authorization and authentication middlewares before any middleware that handles file uploads or other resource-intensive tasks. Implement a centralized error handler that sanitizes responses, ensuring that detailed error information is logged server-side but not exposed to the client.
