const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const fs = require('fs');
const path = require('path');
const { app, Usuario, sequelize } = require('./index');

test('Multer Security Hardening Verification', async (t) => {
  let user1, admin;
  const uploadsDir = path.join(__dirname, 'uploads');

  // Ensure uploads directory exists
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir);
  }

  // Setup
  process.env.NODE_ENV = 'test';
  await sequelize.sync({ force: true });

  user1 = await Usuario.create({ name: 'User 1', email: 'user1@example.com', password: 'password', isAdmin: false, isActive: true });
  admin = await Usuario.create({ name: 'Admin', email: 'admin@example.com', password: 'password', isAdmin: true, isActive: true });

  await t.test('Middleware Order: isAdmin should run before uploadMultiple', async () => {
    const testFile = path.join(__dirname, 'test-image.png');
    fs.writeFileSync(testFile, 'dummy content');

    const initialFiles = fs.readdirSync(uploadsDir);

    const response = await request(app)
      .post('/productos')
      .set('X-User-ID', user1.id.toString())
      .attach('images', testFile);

    assert.strictEqual(response.status, 403, 'Should be Forbidden for non-admin');

    const finalFiles = fs.readdirSync(uploadsDir);
    const newFiles = finalFiles.filter(f => !initialFiles.includes(f));

    assert.strictEqual(newFiles.length, 0, 'No files should be uploaded for unauthorized request');

    fs.unlinkSync(testFile);
  });

  await t.test('File Size Limit: 5MB', async () => {
    const largeFile = path.join(__dirname, 'large-file.png');
    // 6MB file
    const buffer = Buffer.alloc(6 * 1024 * 1024);
    fs.writeFileSync(largeFile, buffer);

    const response = await request(app)
      .post('/productos')
      .set('X-User-ID', admin.id.toString())
      .attach('images', largeFile);

    assert.strictEqual(response.status, 400);
    assert.ok(response.body.message.includes('demasiado grande'), 'Error message should mention file size');

    fs.unlinkSync(largeFile);
  });

  await t.test('File Type Filter', async () => {
    const textFile = path.join(__dirname, 'test.txt');
    fs.writeFileSync(textFile, 'this is a text file');

    const response = await request(app)
      .post('/productos')
      .set('X-User-ID', admin.id.toString())
      .attach('images', textFile);

    assert.strictEqual(response.status, 400);
    assert.ok(response.body.message.includes('Solo se permiten imágenes'), 'Error message should mention allowed types');

    fs.unlinkSync(textFile);
  });

  // Teardown
  await sequelize.close();
});
