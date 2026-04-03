## 2026-04-03 - [Insecure Direct Object Reference (IDOR) in Cart Routes]
**Vulnerability:** Any user could access or modify any other user's shopping cart by simply providing their `usuarioId` in the request parameters, as there was no authorization check comparing the requester's ID with the resource owner's ID.
**Learning:** Even if the frontend correctly passes the current user's ID, the backend must verify that the requester is actually authorized to access that specific resource.
**Prevention:** Implement a reusable `isOwnerOrAdmin` middleware to validate that the user identified in headers/tokens matches the requested resource ID or has administrative privileges.

## 2026-04-03 - [Information Leakage in Security Middlewares]
**Vulnerability:** The `isAdmin` middleware was returning the full `error` object in the response when a database error occurred, which could leak internal details like stack traces or database schema information.
**Learning:** Database queries in middlewares should be wrapped in try-catch blocks that return only safe, high-level error messages.
**Prevention:** Standardize error responses to return only `error.message` and log the full error internally for debugging.

## 2026-04-03 - [Incomplete Authorization for Deactivated Users]
**Vulnerability:** Users could still perform administrative actions or access their own resources even if their account was marked as `isActive: false`, as the existing `isAdmin` check did not verify the `isActive` status.
**Learning:** Security checks should be holistic; being an "admin" should only matter if the account is also "active".
**Prevention:** Always include an `isActive` check in authorization middlewares.
