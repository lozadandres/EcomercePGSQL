## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-04-27 - [Unauthorized File Upload & DoS]
**Vulnerability:** Authorization checks were performed after file upload processing in product management routes, allowing unauthorized users to upload files and consume server storage.
**Learning:** Middleware order is critical for security; resource-intensive operations like `multer` must follow authorization checks to prevent Denial of Service (DoS) attacks and unauthorized resource consumption.
**Prevention:** Always place authorization middleware before body-parsing or file-handling middleware that performs disk or network I/O. Implement strict file size limits and MIME type validation at the entry point.
