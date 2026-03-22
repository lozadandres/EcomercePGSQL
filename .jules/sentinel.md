## 2025-05-15 - [CRITICAL] Authentication Bypass via Header Spoofing
**Vulnerability:** The application relied on a custom `X-User-ID` header for authentication and authorization. An attacker could impersonate any user, including administrators, by simply changing this header value in their requests.
**Learning:** Using unverified client-provided identifiers for security decisions is a major flaw. The backend trusted the header without any cryptographic verification.
**Prevention:** Implement a standard, cryptographically signed authentication mechanism such as JSON Web Tokens (JWT). All sensitive routes must verify the signature and expiration of the token before granting access.

## 2025-05-15 - [HIGH] Insecure Direct Object Reference (IDOR) in Cart Access
**Vulnerability:** Any authenticated user could access or modify the shopping cart of any other user by providing the target user's ID in the URL.
**Learning:** Authenticating a user is not enough; each request must also be authorized to ensure the user has permission to access the specific resource.
**Prevention:** Implement ownership-based authorization middleware (`canAccessCart`) that compares the authenticated user's ID with the resource's owner ID.
