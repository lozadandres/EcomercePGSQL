const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const path = require('path');
const fs = require('fs');
const { app, Usuario, sequelize } = require('./index');

test('Multer Hardening Verification', async (t) => {
  let admin, regularUser;

  // Setup
  process.env.NODE_ENV = 'test';
  await sequelize.sync({ force: true });

  // Create users
  admin = await Usuario.create({ name: 'Admin', email: 'admin@example.com', password: 'password', isAdmin: true, isActive: true });
  regularUser = await Usuario.create({ name: 'User', email: 'user@example.com', password: 'password', isAdmin: false, isActive: true });

  const dummyImagePath = path.join(__dirname, 'test_image.jpg');
  fs.writeFileSync(dummyImagePath, 'fake image content');

  const largeFilePath = path.join(__dirname, 'large_file.jpg');
  const largeBuffer = Buffer.alloc(6 * 1024 * 1024); // 6MB
  fs.writeFileSync(largeFilePath, largeBuffer);

  const txtFilePath = path.join(__dirname, 'test.txt');
  fs.writeFileSync(txtFilePath, 'plain text');

  await t.test('Middleware Order - Unauthorized Upload', async () => {
    // Should fail with 403 due to isAdmin being first, without even processing the file
    const response = await request(app)
      .post('/productos')
      .set('X-User-ID', regularUser.id.toString())
      .attach('images', dummyImagePath);

    assert.strictEqual(response.status, 403);
    assert.ok(response.body.message.includes('Se requieren permisos de administrador'));
  });

  await t.test('File Size Limit', async () => {
    const response = await request(app)
      .post('/productos')
      .set('X-User-ID', admin.id.toString())
      .attach('images', largeFilePath);

    assert.strictEqual(response.status, 400);
    assert.ok(response.body.message.includes('demasiado grande'));
  });

  await t.test('File Type Filter', async () => {
    const response = await request(app)
      .post('/productos')
      .set('X-User-ID', admin.id.toString())
      .attach('images', txtFilePath);

    assert.strictEqual(response.status, 400);
    assert.ok(response.body.message.includes('Solo se permiten imágenes'));
  });

  await t.test('Valid Upload', async () => {
    const response = await request(app)
      .post('/productos')
      .set('X-User-ID', admin.id.toString())
      .field('name', 'Test Product')
      .field('price', 10.5)
      .attach('images', dummyImagePath);

    assert.strictEqual(response.status, 201);
    assert.strictEqual(response.body.name, 'Test Product');
  });

  // Cleanup
  fs.unlinkSync(dummyImagePath);
  fs.unlinkSync(largeFilePath);
  fs.unlinkSync(txtFilePath);
  await sequelize.close();
});
