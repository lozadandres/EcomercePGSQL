## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-05-31 - [Insecure File Upload and Middleware Bypass]
**Vulnerability:** Unrestricted file upload allowed any authenticated user to upload large and potentially malicious files. Additionally, the middleware order (`[uploadMultiple, isAdmin]`) processed file uploads before checking administrative permissions, creating a Denial of Service (DoS) risk.
**Learning:** Placing body-parsing or file-processing middleware before authorization allows unprivileged users to consume server resources (I/O, disk space) even if the request is eventually rejected. Lack of Multer hardening (limits and filters) further exposes the server to resource exhaustion and malicious file persistence.
**Prevention:** Always place authorization middlewares before resource-intensive middlewares like Multer. Implement defense-in-depth for file uploads by enforcing file size limits, validating mimetypes/extensions, and using a global error handler to mask internal failure details.
