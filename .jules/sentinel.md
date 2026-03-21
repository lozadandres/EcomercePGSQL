# Sentinel's Journal - Critical Security Learnings

## 2025-05-21 - [Middleware Order & Information Leakage]

**Vulnerability:** Insecure middleware order and information leakage in error responses.
- **Middleware Order:** `multer` (file upload) was placed before `isAdmin` (authorization) in product routes. This allowed unauthenticated users to upload files to the server before being rejected.
- **Information Leakage:** API responses included raw `error.message` or `error` objects, potentially exposing internal server logic or database schema details to clients.

**Learning:**
- Resource-intensive or side-effect-heavy middlewares (like file uploads) must always be preceded by authentication and authorization checks to prevent Denial of Service (DoS) and unauthorized storage usage.
- Standardizing error responses is crucial; internal state should never be leaked to the frontend.

**Prevention:**
- Always place `authenticate` or `authorize` middlewares at the beginning of the middleware chain for sensitive routes.
- Use a central error handler or generic error messages for all public-facing API responses.
