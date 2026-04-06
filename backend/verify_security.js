const request = require('supertest');
const { app, Usuario, Carrito, sequelize } = require('./index');
const { test } = require('node:test');
const assert = require('node:assert');

test('Security Verification: Cart Route IDOR Protection', async (t) => {
  // Configuración de la base de datos para pruebas (SQLite en memoria)
  await sequelize.sync({ force: true });

  // Crear usuarios de prueba
  const admin = await Usuario.create({ name: 'Admin', email: 'admin@test.com', password: 'password', isAdmin: true, isActive: true });
  const user1 = await Usuario.create({ name: 'User 1', email: 'user1@test.com', password: 'password', isAdmin: false, isActive: true });
  const user2 = await Usuario.create({ name: 'User 2', email: 'user2@test.com', password: 'password', isAdmin: false, isActive: true });
  const inactiveUser = await Usuario.create({ name: 'Inactive', email: 'inactive@test.com', password: 'password', isAdmin: false, isActive: false });

  await Carrito.create({ UsuarioId: user1.id });
  await Carrito.create({ UsuarioId: user2.id });

  await t.test('User 1 can access their own cart', async () => {
    const response = await request(app)
      .get(`/carrito/${user1.id}`)
      .set('X-User-ID', user1.id.toString());
    assert.strictEqual(response.status, 200);
  });

  await t.test('User 1 CANNOT access User 2\'s cart (IDOR Fix)', async () => {
    const response = await request(app)
      .get(`/carrito/${user2.id}`)
      .set('X-User-ID', user1.id.toString());
    assert.strictEqual(response.status, 403);
    assert.strictEqual(response.body.message, 'Acceso denegado. No tienes permiso para acceder a este recurso.');
  });

  await t.test('Admin can access any user\'s cart', async () => {
    const response = await request(app)
      .get(`/carrito/${user1.id}`)
      .set('X-User-ID', admin.id.toString());
    assert.strictEqual(response.status, 200);
  });

  await t.test('Inactive user CANNOT access their own cart', async () => {
    const response = await request(app)
      .get(`/carrito/${inactiveUser.id}`)
      .set('X-User-ID', inactiveUser.id.toString());
    assert.strictEqual(response.status, 403);
    assert.strictEqual(response.body.message, 'Acceso denegado. Usuario no encontrado o inactivo.');
  });

  await t.test('Request without X-User-ID header is denied', async () => {
    const response = await request(app)
      .get(`/carrito/${user1.id}`);
    assert.strictEqual(response.status, 401);
    assert.strictEqual(response.body.message, 'Acceso denegado. Falta ID de usuario.');
  });

  // Limpieza
  await sequelize.close();
});
