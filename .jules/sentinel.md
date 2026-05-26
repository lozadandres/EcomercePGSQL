## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-05-26 - [Middleware Order Vulnerability in File Uploads]
**Vulnerability:** Middleware order allowed multipart file uploads to be processed and saved to disk BEFORE authentication/authorization checks.
**Learning:** In Express, if a body-parsing middleware like `multer` is placed before an authorization middleware in a route's middleware array, the file will be uploaded even for unauthorized requests, leading to potential DoS and storage exhaustion.
**Prevention:** Always place authentication and authorization middlewares BEFORE any middleware that processes request bodies or file uploads (e.g., `multer`, `express.json()`).
