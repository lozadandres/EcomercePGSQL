const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const { app, Usuario, sequelize } = require('../index');

test('Login Security Verification', async (t) => {
  // Setup
  process.env.NODE_ENV = 'test';
  await sequelize.sync({ force: true });

  const password = 'password123';
  const hashedPassword = require('bcryptjs').hashSync(password, 10);

  const activeUser = await Usuario.create({
    name: 'Active User',
    email: 'active@example.com',
    password: hashedPassword,
    isAdmin: false,
    isActive: true
  });

  const inactiveUser = await Usuario.create({
    name: 'Inactive User',
    email: 'inactive@example.com',
    password: hashedPassword,
    isAdmin: false,
    isActive: false
  });

  await t.test('Active user can login', async () => {
    const response = await request(app)
      .post('/login')
      .send({ email: 'active@example.com', password: 'password123' });

    assert.strictEqual(response.status, 200);
    assert.strictEqual(response.body.email, 'active@example.com');
  });

  await t.test('Inactive user should NOT be able to login', async () => {
    const response = await request(app)
      .post('/login')
      .send({ email: 'inactive@example.com', password: 'password123' });

    // Current behavior: it allows login even if isActive is false
    // We want this to fail with 403 or 401
    assert.strictEqual(response.status, 403, 'Inactive user should be blocked from logging in');
    assert.ok(response.body.message.includes('inactiva'), 'Response should mention inactive account');
  });

  // Teardown
  await sequelize.close();
});
