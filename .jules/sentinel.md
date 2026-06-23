## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-06-23 - [Authorization Bypass in File Uploads]
**Vulnerability:** The product creation and update routes processed file uploads (via Multer) before verifying administrative privileges. This allowed any user to upload files to the server's disk without authorization.
**Learning:** Middleware order is critical for security. Placing file-processing middleware (like Multer) before authorization middleware () leads to unauthorized disk usage and potential Denial of Service (DoS) through disk exhaustion.
**Prevention:** Always place authentication and authorization middlewares before any resource-intensive middlewares or those that write to disk. Verify the user has the necessary permissions before processing any file data.

## 2026-06-23 - [Authorization Bypass in File Uploads]
**Vulnerability:** The product creation and update routes processed file uploads (via Multer) before verifying administrative privileges. This allowed any user to upload files to the server's disk without authorization.
**Learning:** Middleware order is critical for security. Placing file-processing middleware (like Multer) before authorization middleware (`isAdmin`) leads to unauthorized disk usage and potential Denial of Service (DoS) through disk exhaustion.
**Prevention:** Always place authentication and authorization middlewares before any resource-intensive middlewares or those that write to disk. Verify the user has the necessary permissions before processing any file data.
