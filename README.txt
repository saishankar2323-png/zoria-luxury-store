ZORIA SECURE ADMIN LOGIN - DEPLOYMENT NOTES

This update removes the publicly displayed ZORIA2026 demo code and verifies the admin username/password on the server.

IMPORTANT LIMITATION:
This is only the secure-login upgrade. The existing product, stock, cart and order data still use browser localStorage. They are NOT shared between customers/devices and are NOT stored in a permanent database. Do not accept real orders or payments until a database-backed product/order system is added.

RENDER DEPLOYMENT
1. Upload/replace these files in the GitHub repository root: index.html, server.js, package.json. Keep .env.example as a reference only.
2. In Render, create a NEW Web Service connected to the same GitHub repository. The existing Static Site cannot run this Node server.
3. Runtime: Node. Build Command: npm install. Start Command: npm start.
4. In Render > Environment, add:
   ADMIN_USERNAME = zoriaadmin (or choose your own)
   ADMIN_PASSWORD = a unique password of at least 12 characters
   SESSION_SECRET = a random secret of at least 32 characters
5. Generate SESSION_SECRET privately, for example with a password manager. Never put real secrets in GitHub or share them in chat.
6. Deploy the Web Service and open its onrender.com URL. Admin > sign in with your username/password.

SECURITY NOTES
- The password is checked server-side and is not embedded in index.html.
- Login attempts are rate-limited; session cookie is HttpOnly and SameSite Strict.
- The default Express in-memory session store is suitable only for this starter/demo setup; use a persistent production session store before scaling.
- Keep the old Static Site private/retired once the new Web Service is verified, because it may still expose the old demo code until its files are updated or the site is disabled.
