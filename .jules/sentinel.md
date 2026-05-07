## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-05-07 - [Unauthorized File Upload & Info Leakage]
**Vulnerability:** Middleware ordering allowed unauthorized users to upload files to the server before being rejected by authorization checks. Additionally, detailed error messages exposed internal application details.
**Learning:** Express executes middleware in the order they are defined in the array. Placing `multer` before `isAdmin` triggers file processing even for unauthorized requests. Furthermore, returning `error.message` in 500 responses leaks sensitive system information.
**Prevention:** Always place authorization middleware BEFORE file upload or body parsing middleware that performs heavy operations. Mask internal errors with generic messages in production to prevent information disclosure. Implement cleanup logic for uploaded files if subsequent operations fail.
