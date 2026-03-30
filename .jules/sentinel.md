## 2026-03-30 - Middleware ordering and IDOR in cart routes
**Vulnerability:** IDOR in cart routes (/carrito/:usuarioId) and insecure middleware ordering in product routes.
**Learning:** Middlewares like `multer` should always be placed AFTER authorization checks to prevent unauthorized file processing and potential resource exhaustion.
**Prevention:** Use a reusable `isOwnerOrAdmin` middleware for routes involving user-specific resources and always verify authorization before parsing multipart/form-data.
