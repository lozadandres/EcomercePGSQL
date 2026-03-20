## 2025-05-22 - [Critical Authentication Bypass]
**Vulnerability:** The application relied on a user-provided `X-User-ID` header for all administrative and user-specific data access (carts), allowing easy impersonation by spoofing the header. Additionally, cart endpoints were completely unprotected, leading to IDOR.
**Learning:** Relying on client-provided metadata (like user IDs in headers) for authorization without any signature or verification is a severe security risk.
**Prevention:** Always use cryptographically signed tokens (like JWT) for authentication and perform server-side authorization checks on all sensitive endpoints.
