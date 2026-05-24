## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-05-24 - [Insecure Multer Middleware Ordering]
**Vulnerability:** Multer middleware was placed before authorization checks in product management routes. This allowed unauthorized users to upload files to the server's filesystem before the request was rejected, creating a Denial of Service (DoS) risk and bypassing intended access controls for file processing.
**Learning:** Middleware execution order is critical. For routes handling file uploads, authorization must occur before any file processing middleware (like Multer) to prevent unauthorized resource consumption.
**Prevention:** Always place authentication and authorization middlewares before file upload middlewares in the middleware chain. Additionally, harden file uploads with strict size limits and mimetype filtering.
