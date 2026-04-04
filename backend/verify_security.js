const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const { app, Usuario, Carrito, sequelize } = require('./index');

test('Security Verifications', async (t) => {
  let adminUser, normalUser1, normalUser2, deactivatedUser;

  await t.test('Setup Database', async () => {
    // Force SQLite for tests
    await sequelize.sync({ force: true });

    adminUser = await Usuario.create({
      name: 'Admin',
      email: 'admin@test.com',
      password: 'password',
      isAdmin: true,
      isActive: true
    });
    await Carrito.create({ UsuarioId: adminUser.id });

    normalUser1 = await Usuario.create({
      name: 'User 1',
      email: 'user1@test.com',
      password: 'password',
      isAdmin: false,
      isActive: true
    });
    await Carrito.create({ UsuarioId: normalUser1.id });

    normalUser2 = await Usuario.create({
      name: 'User 2',
      email: 'user2@test.com',
      password: 'password',
      isAdmin: false,
      isActive: true
    });
    await Carrito.create({ UsuarioId: normalUser2.id });

    deactivatedUser = await Usuario.create({
      name: 'Deactivated',
      email: 'deactivated@test.com',
      password: 'password',
      isAdmin: false,
      isActive: false
    });
    await Carrito.create({ UsuarioId: deactivatedUser.id });
  });

  await t.test('IDOR in Cart Routes', async (t) => {
    await t.test('should NOT allow a user to access another user\'s cart', async () => {
      const res = await request(app)
        .get(`/carrito/${normalUser2.id}`)
        .set('X-User-ID', normalUser1.id);

      assert.strictEqual(res.status, 403, 'VULNERABILITY: User 1 can access User 2\'s cart');
    });

    await t.test('should allow a user to access their own cart', async () => {
      const res = await request(app)
        .get(`/carrito/${normalUser1.id}`)
        .set('X-User-ID', normalUser1.id);

      assert.strictEqual(res.status, 200);
    });

    await t.test('should allow an admin to access any cart', async () => {
      const res = await request(app)
        .get(`/carrito/${normalUser1.id}`)
        .set('X-User-ID', adminUser.id);

      assert.strictEqual(res.status, 200);
    });
  });

  await t.test('Deactivated User Access', async (t) => {
    await t.test('should NOT allow a deactivated user to access their own cart', async () => {
      const res = await request(app)
        .get(`/carrito/${deactivatedUser.id}`)
        .set('X-User-ID', deactivatedUser.id);

      assert.strictEqual(res.status, 403, 'VULNERABILITY: Deactivated user can access their cart');
    });
  });

  await t.test('Middleware Order (Admin routes with Multer)', async (t) => {
    await t.test('should check admin permissions BEFORE processing file uploads', async () => {
      const res = await request(app)
        .post('/productos')
        .set('X-User-ID', normalUser1.id);

      assert.strictEqual(res.status, 403);
    });
  });

  // Cleanup
  await sequelize.close();
});
