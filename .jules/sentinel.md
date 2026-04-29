## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-04-29 - [Middleware Order and Upload Security]
**Vulnerability:** Unauthorized users could trigger expensive file processing and storage by sending multipart/form-data requests to protected endpoints because the authorization middleware (`isAdmin`) was executed after the file upload middleware (`multer`). Additionally, lack of file size and type restrictions posed a Denial of Service (DoS) risk.
**Learning:** Middleware order is critical for security; always authorize before processing heavy request bodies. Relying on default configurations for file uploads can lead to resource exhaustion. Sensitive identifiers like `X-User-ID` should be redacted from logs to prevent information leakage.
**Prevention:** Place authorization middlewares before resource-intensive middlewares like `multer`. Always configure explicit file size limits and MIME type filters. Redact sensitive headers and body fields in logging middlewares.
