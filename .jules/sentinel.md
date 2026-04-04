## 2026-04-04 - Middleware order and IDOR in cart routes
**Vulnerability:** Middleware order allowed file uploads to the server before authorization was verified. Insecure Direct Object Reference (IDOR) allowed any user to access or modify any other user's cart by changing the `usuarioId` in the URL.
**Learning:** Resource-intensive or file-processing middlewares like `multer` should always be executed AFTER authorization checks (`isAdmin`, `isOwnerOrAdmin`) to prevent unauthorized resource consumption and potential file-based attacks.
**Prevention:** Always verify user permissions before processing request bodies or file uploads. Implement ownership checks (like `isOwnerOrAdmin`) for all routes that handle user-specific data.
