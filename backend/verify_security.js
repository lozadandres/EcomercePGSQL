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

  await t.test('Product Management Security', async (st) => {
    await st.test('Unauthorized user cannot create product (Authorization before upload)', async () => {
      const response = await request(app)
        .post('/productos')
        .set('X-User-ID', user1.id.toString())
        .field('name', 'Hacker Product')
        .field('price', '100')
        // Even if we send files, they shouldn't be processed if unauthorized
        .attach('images', Buffer.from('fake-image-content'), 'test.png');

      assert.strictEqual(response.status, 403);
      assert.ok(response.body.message.includes('permisos de administrador'));
    });

    await st.test('Admin can create product', async () => {
      // Need a category first
      const cat = await sequelize.models.Categoria.create({ name: 'Test Cat' });

      const response = await request(app)
        .post('/productos')
        .set('X-User-ID', admin.id.toString())
        .field('name', 'Admin Product')
        .field('price', '200')
        .field('CategoriaId', cat.id)
        .attach('images', Buffer.from('fake-image-content'), 'test.png');

      assert.strictEqual(response.status, 201);
      assert.strictEqual(response.body.name, 'Admin Product');
    });

    await st.test('Multer should reject non-image files', async () => {
      const cat = await sequelize.models.Categoria.create({ name: 'Test Cat 2' });
      const response = await request(app)
        .post('/productos')
        .set('X-User-ID', admin.id.toString())
        .field('name', 'Bad File Product')
        .field('price', '300')
        .field('CategoriaId', cat.id)
        .attach('images', Buffer.from('print("hello")'), 'exploit.py');

      // Multer throws error, and the app now has a specific error handler for it
      assert.strictEqual(response.status, 400);
      assert.ok(response.body.message.includes('Solo se permiten imágenes'));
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
