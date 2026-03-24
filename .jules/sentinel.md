## 2025-05-15 - [Spoofable Admin Check]
**Vulnerability:** The `isAdmin` middleware relied on a client-provided `X-User-ID` header without any verification.
**Learning:** Any user could spoof an admin's ID and gain full access to administrative endpoints. This is a critical authentication bypass.
**Prevention:** Always use a secure, verified authentication method like JWT (JSON Web Tokens) to identify and authorize users. Never trust client-provided IDs in headers without verification.
