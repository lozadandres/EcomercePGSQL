const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const fs = require('fs');
const path = require('path');

// Setup environment before requiring the app
process.env.NODE_ENV = 'test';
const { app, Usuario, sequelize } = require('./index');

test('Hardening Verification', async (t) => {
  let admin, user;

  // Setup
  await sequelize.sync({ force: true });

  admin = await Usuario.create({ name: 'Admin', email: 'admin@example.com', password: 'password', isAdmin: true, isActive: true });
  user = await Usuario.create({ name: 'User', email: 'user@example.com', password: 'password', isAdmin: false, isActive: true });

  await t.test('Middleware Order - Unauthorized user should not trigger upload', async () => {
    // Create a large buffer that would trigger a LIMIT_FILE_SIZE if processed
    const largeBuffer = Buffer.alloc(10 * 1024 * 1024); // 10MB

    // Attempt upload as non-admin
    const response = await request(app)
      .post('/productos')
      .set('X-User-ID', user.id.toString())
      .attach('images', largeBuffer, 'large_image.jpg');

    // Should fail with 403 because isAdmin is first
    assert.strictEqual(response.status, 403);
    assert.ok(response.body.message.includes('Acceso denegado'));

    // Check if any file was created in uploads/ (should not be)
    const files = fs.readdirSync(path.join(__dirname, 'uploads')).filter(f => f !== '.gitkeep');
    assert.strictEqual(files.length, 0, 'No files should be uploaded for unauthorized requests');
  });

  await t.test('File Size Limit - 5MB', async () => {
    const largeBuffer = Buffer.alloc(6 * 1024 * 1024); // 6MB

    const response = await request(app)
      .post('/productos')
      .set('X-User-ID', admin.id.toString())
      .attach('images', largeBuffer, 'large_image.jpg');

    assert.strictEqual(response.status, 400);
    assert.ok(response.body.message.includes('demasiado grande'));
  });

  await t.test('File Type Filter - Only JPG, PNG, WebP', async () => {
    const textBuffer = Buffer.from('hello world');

    const response = await request(app)
      .post('/productos')
      .set('X-User-ID', admin.id.toString())
      .attach('images', textBuffer, 'malicious.php');

    assert.strictEqual(response.status, 400);
    assert.ok(response.body.message.includes('Invalid file type'));
  });

  await t.test('Information Leakage - 500 errors should not leak details', async () => {
    // Trigger a 500 error, e.g., by sending invalid JSON to a route that doesn't handle it well
    // or triggering a database error.
    // Let's try to register with an already existing email but force a server error if possible.
    // Easier: GET /usuarios/:id with an invalid ID format that might trigger a Sequelize error
    const response = await request(app)
      .get('/usuarios/invalid-uuid-or-id')
      .set('X-User-ID', admin.id.toString());

    if (response.status === 500) {
      assert.strictEqual(response.body.error, undefined);
      assert.strictEqual(response.body.message, "Error interno del servidor");
    }
  });

  // Teardown
  await sequelize.close();
});
