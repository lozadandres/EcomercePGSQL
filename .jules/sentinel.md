## 2026-04-06 - IDOR in Cart Routes
**Vulnerability:** The `/carrito/:usuarioId` routes were completely unprotected, allowing any authenticated user to view or modify any other user's shopping cart by simply providing their `usuarioId` in the URL.
**Learning:** This is a classic IDOR (Insecure Direct Object Reference) vulnerability. The application relied on the `X-User-ID` header for identification but didn't verify if that user had authorization to access the specific resource requested in the path parameter.
**Prevention:** Always implement a middleware (like `isOwnerOrAdmin`) that verifies the requesting user's identity against the resource they are trying to access, or ensures they have administrative privileges.
