## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-05-23 - [Unauthenticated File Upload via Middleware Misordering]
**Vulnerability:** Unauthenticated users could upload files to the server because Multer middleware was executed before authorization (`isAdmin`).
**Learning:** Placing body-parsing or file-processing middleware before access control allows untrusted input to be processed and stored on the server even if the request is eventually rejected.
**Prevention:** Always position authentication and authorization middlewares before any middleware that performs heavy processing or writes to the filesystem (like Multer).
