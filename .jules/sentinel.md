## 2025-05-22 - Insecure Middleware Order and Information Leakage
**Vulnerability:** Resource-intensive middlewares (like `multer` for file uploads) were executed before authorization checks (`isAdmin`). Additionally, 500 error responses leaked internal server details.
**Learning:** Middleware order is critical for security; expensive operations should only occur after identity and permissions are verified. Exposing stack traces or internal messages aids attackers in reconnaissance.
**Prevention:** Always place authorization middlewares before data-processing middlewares. Use generic error messages for server-side failures (500) while logging full details internally.
