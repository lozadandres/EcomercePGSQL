const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const fs = require('node:fs');
const path = require('node:path');
const { app, Usuario, Carrito, sequelize } = require('./index');

test('Security Verification', async (t) => {
  let user1, user2, admin, inactiveUser;

  // Setup
  process.env.NODE_ENV = 'test';
  await sequelize.sync({ force: true });

  // Create users
  user1 = await Usuario.create({ name: 'User 1', email: 'user1@example.com', password: 'password', isAdmin: false, isActive: true });
  user2 = await Usuario.create({ name: 'User 2', email: 'user2@example.com', password: 'password', isAdmin: false, isActive: true });
  admin = await Usuario.create({ name: 'Admin', email: 'admin@example.com', password: 'password', isAdmin: true, isActive: true });
  inactiveUser = await Usuario.create({ name: 'Inactive', email: 'inactive@example.com', password: 'password', isAdmin: false, isActive: false });

  // Create carts
  await Carrito.create({ UsuarioId: user1.id });
  await Carrito.create({ UsuarioId: user2.id });
  await Carrito.create({ UsuarioId: admin.id });
  await Carrito.create({ UsuarioId: inactiveUser.id });

  await t.test('isOwnerOrAdmin Middleware', async (st) => {
    await st.test('User can access their own cart', async () => {
      const response = await request(app)
        .get(`/carrito/${user1.id}`)
        .set('X-User-ID', user1.id.toString());

      assert.strictEqual(response.status, 200);
    });

    await st.test('User cannot access another user\'s cart (IDOR)', async () => {
      const response = await request(app)
        .get(`/carrito/${user2.id}`)
        .set('X-User-ID', user1.id.toString());

      assert.strictEqual(response.status, 403);
      assert.ok(response.body.message.includes('No tienes permiso para acceder a este recurso'));
    });

    await st.test('Admin can access any user\'s cart', async () => {
      const response = await request(app)
        .get(`/carrito/${user1.id}`)
        .set('X-User-ID', admin.id.toString());

      assert.strictEqual(response.status, 200);
    });

    await st.test('Inactive user cannot access their own cart', async () => {
      const response = await request(app)
        .get(`/carrito/${inactiveUser.id}`)
        .set('X-User-ID', inactiveUser.id.toString());

      assert.strictEqual(response.status, 403);
      assert.ok(response.body.message.includes('Usuario no encontrado o inactivo'));
    });

    await st.test('Access denied if X-User-ID header is missing', async () => {
      const response = await request(app)
        .get(`/carrito/${user1.id}`);

      assert.strictEqual(response.status, 401);
    });
  });

  await t.test('isAdmin Middleware', async (st) => {
    await st.test('Admin can access user list', async () => {
      const response = await request(app)
        .get('/usuarios')
        .set('X-User-ID', admin.id.toString());

      assert.strictEqual(response.status, 200);
    });

    await st.test('Regular user cannot access user list', async () => {
      const response = await request(app)
        .get('/usuarios')
        .set('X-User-ID', user1.id.toString());

      assert.strictEqual(response.status, 403);
    });

    await st.test('Inactive admin cannot access user list', async () => {
      // Temporarily deactivate admin
      await admin.update({ isActive: false });

      const response = await request(app)
        .get('/usuarios')
        .set('X-User-ID', admin.id.toString());

      assert.strictEqual(response.status, 403);
      assert.ok(response.body.message.includes('cuenta activa'));

      // Reactivate for other tests
      await admin.update({ isActive: true });
    });
  });

  await t.test('Multer Hardening (Middleware Order)', async (st) => {
    const uploadsDir = path.join(__dirname, 'uploads');

    // Ensure uploads directory exists
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir);
    }

    const getUploadFiles = () => fs.readdirSync(uploadsDir).filter(f => f !== '.gitkeep');

    // Clean uploads before test
    getUploadFiles().forEach(f => fs.unlinkSync(path.join(uploadsDir, f)));

    await st.test('Unauthorized product creation does NOT upload files', async () => {
      const testFile = path.join(__dirname, 'test_security.txt');
      fs.writeFileSync(testFile, 'security test content');

      try {
        const response = await request(app)
          .post('/productos')
          .attach('images', testFile);

        assert.strictEqual(response.status, 401);

        const filesAfter = getUploadFiles();
        assert.strictEqual(filesAfter.length, 0, 'Files were uploaded despite unauthorized request');
      } finally {
        if (fs.existsSync(testFile)) fs.unlinkSync(testFile);
      }
    });

    await st.test('Non-admin product creation does NOT upload files', async () => {
      const testFile = path.join(__dirname, 'test_security_non_admin.txt');
      fs.writeFileSync(testFile, 'security test content');

      try {
        const response = await request(app)
          .post('/productos')
          .set('X-User-ID', user1.id.toString())
          .attach('images', testFile);

        assert.strictEqual(response.status, 403);

        const filesAfter = getUploadFiles();
        assert.strictEqual(filesAfter.length, 0, 'Files were uploaded by a non-admin user');
      } finally {
        if (fs.existsSync(testFile)) fs.unlinkSync(testFile);
      }
    });

    await st.test('Admin product creation DOES upload files', async () => {
      const testFile = path.join(__dirname, 'test_security_admin.txt');
      fs.writeFileSync(testFile, 'security test content');

      try {
        const response = await request(app)
          .post('/productos')
          .set('X-User-ID', admin.id.toString())
          .field('name', 'Secure Product')
          .field('price', 100)
          .attach('images', testFile);

        assert.strictEqual(response.status, 201);

        const filesAfter = getUploadFiles();
        assert.ok(filesAfter.length > 0, 'Admin failed to upload files');

        // Clean up
        filesAfter.forEach(f => fs.unlinkSync(path.join(uploadsDir, f)));
      } finally {
        if (fs.existsSync(testFile)) fs.unlinkSync(testFile);
      }
    });
  });

  // Teardown
  await sequelize.close();
});
