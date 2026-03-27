## 2025-05-22 - IDOR in Cart Routes
**Vulnerability:** Insecure Direct Object Reference (IDOR) in the `/carrito/:usuarioId` endpoints.
**Learning:** Any endpoint that uses a user identifier in the URL path is a potential target for IDOR. Authentication alone is not enough; the server must verify that the authenticated user has permission to access the specific resource.
**Prevention:** Implement a middleware that verifies if the requesting user (extracted from a secure token or header) matches the resource owner's ID or has administrative privileges.
