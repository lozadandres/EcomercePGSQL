## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-06-19 - [Unauthenticated File Upload via Middleware Order]
**Vulnerability:** Unauthorized users could upload files to the server's `uploads/` directory because the `multer` middleware was placed before the `isAdmin` authorization check.
**Learning:** Middleware execution order is critical. When file processing or body parsing happens before authorization, the server is exposed to DoS (disk exhaustion) and processing overhead from unauthenticated requests.
**Prevention:** Always place authorization middlewares (e.g., `isAdmin`, `isOwnerOrAdmin`) before any middleware that writes to disk, performs heavy processing, or parses large request bodies (like `multer`), unless the authorization logic itself depends on the parsed body.
