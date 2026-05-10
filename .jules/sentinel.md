## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-05-10 - [Insecure Middleware Ordering for File Uploads]
**Vulnerability:** Uncontrolled Resource Consumption (DoS) via unauthorized file uploads. The `uploadMultiple` (multer) middleware was executed before the `isAdmin` authorization check on `/productos` routes, allowing unauthorized users to upload files to the server.
**Learning:** Express executes middleware in the order they are defined in the array. Placing resource-intensive middleware like Multer before authorization allows potentially malicious or unauthorized requests to consume server resources (disk space, I/O) before they are rejected.
**Prevention:** Always place authorization and authentication middleware before any middleware that processes file uploads or other expensive operations.
