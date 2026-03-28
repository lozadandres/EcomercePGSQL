## 2026-03-28 - [Fix IDOR in Cart Routes]
**Vulnerability:** Cart routes (`/carrito/:usuarioId`) were accessible by any user, as the backend only used the `usuarioId` parameter to identify the cart without verifying the identity of the requester.
**Learning:** Even if the frontend correctly passes the current user's ID, the backend must always verify that the requester is authorized to access or modify the specified resource. Relying solely on client-provided parameters without server-side validation leads to IDOR vulnerabilities.
**Prevention:** Implement authorization middlewares (like `isOwnerOrAdmin`) that compare the authenticated user's identity with the resource owner's identity for all sensitive routes.
