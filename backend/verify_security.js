const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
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

  await t.test('Multer Hardening and Middleware Order', async (st) => {
    const fs = require('node:fs');
    const path = require('node:path');

    await st.test('Unauthorized user cannot upload files (Middleware Order)', async () => {
      const testFile = path.join(__dirname, 'repro_test.jpg');
      fs.writeFileSync(testFile, 'fake image content');

      const initialFiles = fs.readdirSync(path.join(__dirname, 'uploads'));

      const response = await request(app)
        .post('/productos')
        .attach('images', testFile)
        .field('name', 'Unauthorized');

      fs.unlinkSync(testFile);

      assert.strictEqual(response.status, 401);
      const finalFiles = fs.readdirSync(path.join(__dirname, 'uploads'));
      const newFiles = finalFiles.filter(file => !initialFiles.includes(file));
      assert.strictEqual(newFiles.length, 0, 'File should not be uploaded for unauthorized requests');
    });

    await st.test('Rejected file types (FileFilter)', async () => {
      const testFile = path.join(__dirname, 'repro_test.txt');
      fs.writeFileSync(testFile, 'text content');

      const response = await request(app)
        .post('/productos')
        .set('X-User-ID', admin.id.toString())
        .attach('images', testFile);

      fs.unlinkSync(testFile);

      assert.strictEqual(response.status, 400);
      assert.ok(response.body.message.includes('Solo se permiten imágenes'));
    });

    await st.test('File size limit', async () => {
      const testFile = path.join(__dirname, 'large_file.jpg');
      const largeBuffer = Buffer.alloc(6 * 1024 * 1024); // 6MB
      fs.writeFileSync(testFile, largeBuffer);

      const response = await request(app)
        .post('/productos')
        .set('X-User-ID', admin.id.toString())
        .attach('images', testFile);

      fs.unlinkSync(testFile);

      assert.strictEqual(response.status, 400);
      assert.ok(response.body.message.includes('demasiado grande'));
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

  // Teardown
  await sequelize.close();
});
