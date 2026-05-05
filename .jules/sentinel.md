## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-05-05 - [Insecure Middleware Execution Order]
**Vulnerability:** Execution of file upload middleware (`multer`) before authorization middleware (`isAdmin`) allowed unauthorized users to upload files to the server, even if the request was ultimately rejected.
**Learning:** Express executes middleware in the order they are defined in the route array. Placing `multer` before `isAdmin` means the server processes and saves the multipart/form-data payload to disk before checking if the user has permission to perform the action, leading to potential DoS via storage exhaustion and processing of untrusted input.
**Prevention:** Always place authorization and authentication middlewares *before* any middleware that performs heavy processing, disk writes, or parses complex bodies (like file uploads).
