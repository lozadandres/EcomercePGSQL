## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-05-28 - [Middleware Order Vulnerability in File Uploads]
**Vulnerability:** Unauthorized users could upload files to the server because the Multer middleware (`uploadMultiple`) was executed before the authorization middleware (`isAdmin`).
**Learning:** Express executes middlewares in the order they are defined in the array. If a file-handling middleware precedes an authorization middleware, the file will be processed and saved to disk even if the request is eventually rejected with a 401/403. This can be exploited for Denial of Service (DoS) by exhausting disk space.
**Prevention:** Always place authorization and authentication middlewares *before* any middleware that performs expensive operations or modifies the server's state (like file uploads). Implement additional defense-in-depth measures such as file size limits and file type validation at the middleware level.
