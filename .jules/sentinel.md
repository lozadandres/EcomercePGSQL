## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-06-29 - [Unauthorized File Uploads]
**Vulnerability:** Insecure middleware order allowed unauthorized users to upload files to the server's disk. The `multer` middleware was executed before the `isAdmin` authorization check, allowing any requester to write files to disk even if the request was subsequently rejected with a 403 status.
**Learning:** Middleware execution order is critical for security. File-handling middleware like `multer` can have side effects (writing to disk) that occur before subsequent authorization checks in the chain are evaluated.
**Prevention:** Always place authorization and authentication middleware BEFORE any middleware that performs resource-intensive operations or permanent side effects, such as file uploads, complex database queries, or external API calls.
