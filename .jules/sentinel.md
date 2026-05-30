## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-05-30 - [Unauthorized Resource Consumption via Middleware Misordering]
**Vulnerability:** The product creation and update routes executed the Multer file upload middleware before the `isAdmin` authorization check. This allowed unauthenticated or unauthorized users to upload files to the server's filesystem before their request was even validated.
**Learning:** Resource-intensive operations (like file processing) should never occur before the request is authorized. This pattern exposes the server to Disk Space Exhaustion and Denial of Service (DoS) attacks by malicious actors.
**Prevention:** Always verify user identity and permissions as early as possible in the middleware chain, specifically before any middleware that interacts with the filesystem or performs heavy computations.
