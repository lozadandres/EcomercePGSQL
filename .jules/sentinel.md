## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-06-24 - [Insecure File Upload & Info Leakage]
**Vulnerability:** The product creation/update routes placed the file upload middleware before the authorization check, allowing unauthorized users to write files to disk. Additionally, the backend lacked file size/type validation and exposed internal error messages in 500 responses.
**Learning:** Middleware execution order is critical for security; processing untrusted input (like file uploads) should only occur after authentication and authorization. Furthermore, failure to sanitize error responses can leak sensitive system architecture details.
**Prevention:** Always place authorization middlewares before resource-intensive or input-processing middlewares like 'multer'. Implement strict input validation (size, type) and generic error handling for all API responses.
