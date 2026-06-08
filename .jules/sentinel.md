## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-06-08 - [Unauthorized File Upload via Middleware Ordering]
**Vulnerability:** Unauthorized users could upload files to the server's `uploads/` directory because the Multer middleware (`uploadMultiple`) was placed before the authorization middleware (`isAdmin`) in product management routes.
**Learning:** Middleware in Express executes in the order it is defined. If a body-parsing or file-handling middleware (like Multer) precedes an authorization check, it will process the incoming data and save files even if the request is subsequently rejected for lack of permissions. This can lead to disk exhaustion or DoS attacks.
**Prevention:** Always place authentication and authorization middlewares *before* any middleware that handles file uploads or intensive body parsing. This ensures that only authorized requests can consume server resources for processing and storing data.
