const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const path = require('path');
const fs = require('fs');

// Ensure NODE_ENV is set to test before requiring app
process.env.NODE_ENV = 'test';
const { app, Usuario, sequelize } = require('./index');

test('Multer Security Enhancement Verification', async (t) => {
  let admin;

  // Setup
  await sequelize.sync({ force: true });

  // Create an admin user to bypass the isAdmin middleware
  admin = await Usuario.create({
    name: 'Admin User',
    email: 'admin@example.com',
    password: 'hashed_password',
    isAdmin: true,
    isActive: true
  });

  await t.test('Reject non-image files', async () => {
    const response = await request(app)
      .post('/productos')
      .set('X-User-ID', admin.id.toString())
      .attach('images', Buffer.from('malicious content'), 'exploit.txt');

    assert.strictEqual(response.status, 400);
    assert.ok(response.body.error.includes('Tipo de archivo no permitido'));
  });

  await t.test('Reject files exceeding size limit (5MB)', async () => {
    // Create a buffer larger than 5MB
    const largeBuffer = Buffer.alloc(6 * 1024 * 1024); // 6MB

    const response = await request(app)
      .post('/productos')
      .set('X-User-ID', admin.id.toString())
      .attach('images', largeBuffer, 'large_image.jpg');

    assert.strictEqual(response.status, 400);
    assert.ok(response.body.error.includes('File too large'));
  });

  await t.test('Accept valid image files', async () => {
    const validImage = Buffer.from('fake-image-content');

    const response = await request(app)
      .post('/productos')
      .set('X-User-ID', admin.id.toString())
      .field('name', 'Test Product')
      .field('price', 100)
      .field('description', 'Test Description')
      .field('stock', 10)
      .attach('images', validImage, { filename: 'test.png', contentType: 'image/png' });

    assert.strictEqual(response.status, 201);
    assert.strictEqual(response.body.name, 'Test Product');
  });

  // Teardown
  await sequelize.close();
});
