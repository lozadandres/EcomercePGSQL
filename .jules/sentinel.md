## 2026-04-02 - [IDOR in Shopping Cart]
**Vulnerability:** Insecure Direct Object Reference (IDOR) allowed any user to view, update, or clear another user's shopping cart by guessing their numeric ID in the URL.
**Learning:** The application lacked ownership verification in the `/carrito/:usuarioId` routes, relying solely on the client-side `X-User-ID` header without server-side validation against the route parameters. Additionally, deactivated accounts remained functional for resource access.
**Prevention:** Always implement an authorization middleware (like `isOwnerOrAdmin`) for user-specific resources to verify that the requester is either the resource owner or an administrator. Ensure all authorization checks also verify the user's active status.

## 2026-05-13 - [Unbounded File Uploads and Authorization Bypass]
**Vulnerability:** File upload routes (`POST /productos`, `PUT /productos/:id`) lacked size/type restrictions and processed uploads *before* authorization, allowing unauthorized users to trigger server-side file processing and potential DoS.
**Learning:** Middleware order is critical; processing the request body or attachments (e.g., via Multer) before authorization consumes server resources and writes to disk even for forbidden requests. Additionally, default Multer configurations are often permissive regarding file size and types.
**Prevention:** Always place authorization middlewares (e.g., `isAdmin`) before body-parsing or file-handling middlewares that write to disk. Explicitly define `limits` and `fileFilter` in Multer to enforce resource constraints and input validation at the edge.
