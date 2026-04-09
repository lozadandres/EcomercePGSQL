## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-04-09 - [Middleware Ordering Vulnerability in File Uploads]
**Vulnerability:** Files were being processed and saved to the disk by `multer` before authorization checks (`isAdmin`) were performed in product management routes. This allowed unauthenticated users to upload files, posing a Denial of Service (DoS) risk via disk exhaustion.
**Learning:** Express middleware is executed in order. Placing resource-intensive middlewares like `multer` before authorization logic means those resources are consumed even if the request is eventually rejected.
**Prevention:** Always place authorization and authentication middlewares before any middlewares that process file uploads, parse large bodies, or perform other resource-intensive operations. Additionally, always configure `multer` with strict `fileSize` limits and `fileFilter` validations.
