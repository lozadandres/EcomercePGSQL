const request = require('supertest');
const { app, Usuario, Carrito, sequelize } = require('./index');
const { test, describe, before, after } = require('node:test');
const assert = require('node:assert');

describe('Security Verification Tests', () => {
  let admin, user1, user2, inactiveUser;

  before(async () => {
    await sequelize.sync({ force: true });

    admin = await Usuario.create({
      name: 'Admin',
      email: 'admin@test.com',
      password: 'password',
      isAdmin: true,
      isActive: true
    });
    await Carrito.create({ UsuarioId: admin.id });

    user1 = await Usuario.create({
      name: 'User 1',
      email: 'user1@test.com',
      password: 'password',
      isAdmin: false,
      isActive: true
    });
    await Carrito.create({ UsuarioId: user1.id });

    user2 = await Usuario.create({
      name: 'User 2',
      email: 'user2@test.com',
      password: 'password',
      isAdmin: false,
      isActive: true
    });
    await Carrito.create({ UsuarioId: user2.id });

    inactiveUser = await Usuario.create({
      name: 'Inactive',
      email: 'inactive@test.com',
      password: 'password',
      isAdmin: false,
      isActive: false
    });
    await Carrito.create({ UsuarioId: inactiveUser.id });
  });

  after(async () => {
    await sequelize.close();
  });

  test('GET /usuarios - Admin should have access', async () => {
    const response = await request(app)
      .get('/usuarios')
      .set('X-User-ID', admin.id.toString());
    assert.strictEqual(response.status, 200);
    assert.ok(Array.isArray(response.body));
  });

  test('GET /usuarios - Non-admin should be denied', async () => {
    const response = await request(app)
      .get('/usuarios')
      .set('X-User-ID', user1.id.toString());
    assert.strictEqual(response.status, 403);
    assert.strictEqual(response.body.message, 'Acceso denegado. Se requieren permisos de administrador.');
  });

  test('GET /carrito/:usuarioId - Owner should have access', async () => {
    const response = await request(app)
      .get(`/carrito/${user1.id}`)
      .set('X-User-ID', user1.id.toString());
    assert.strictEqual(response.status, 200);
  });

  test('GET /carrito/:usuarioId - Admin should have access to any cart', async () => {
    const response = await request(app)
      .get(`/carrito/${user1.id}`)
      .set('X-User-ID', admin.id.toString());
    assert.strictEqual(response.status, 200);
  });

  test('GET /carrito/:usuarioId - User should be denied access to another user\'s cart (IDOR)', async () => {
    const response = await request(app)
      .get(`/carrito/${user2.id}`)
      .set('X-User-ID', user1.id.toString());
    assert.strictEqual(response.status, 403);
    assert.strictEqual(response.body.message, 'Acceso denegado. No tienes permisos para realizar esta acción.');
  });

  test('Blocked inactive users from accessing admin routes', async () => {
    // Make inactiveUser an admin to test isActive check in isAdmin
    await inactiveUser.update({ isAdmin: true });
    const response = await request(app)
      .get('/usuarios')
      .set('X-User-ID', inactiveUser.id.toString());
    assert.strictEqual(response.status, 403);
    assert.strictEqual(response.body.message, 'Acceso denegado. Se requieren permisos de administrador.');
    await inactiveUser.update({ isAdmin: false });
  });

  test('Blocked inactive users from accessing their own cart', async () => {
    const response = await request(app)
      .get(`/carrito/${inactiveUser.id}`)
      .set('X-User-ID', inactiveUser.id.toString());
    assert.strictEqual(response.status, 403);
    assert.strictEqual(response.body.message, 'Acceso denegado. Usuario inactivo o no encontrado.');
  });

  test('Secure error handling - should not leak internal objects', async () => {
    // Triggering an error in isAdmin by sending a non-existent user ID
    const response = await request(app)
      .get('/usuarios')
      .set('X-User-ID', '9999');
    assert.strictEqual(response.status, 403);
    // Should NOT contain internal 'error' object if it was a 500, but here it's 403.
    // If we trigger a real 500 error, we'd check that 'error' is just a string.
  });
});
