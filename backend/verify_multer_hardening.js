const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const fs = require('fs');
const path = require('path');
const { app, Usuario, sequelize } = require('./index');

test('Security Verification: Multer Hardening', async (t) => {
  let admin, user;
  const testImagePath = path.join(__dirname, 'test_image_tmp.jpg');
  const largeFilePath = path.join(__dirname, 'large_file_tmp.jpg');
  const testTextPath = path.join(__dirname, 'test_tmp.txt');

  // Setup
  process.env.NODE_ENV = 'test';
  await sequelize.sync({ force: true });

  // Create test assets
  fs.writeFileSync(testImagePath, 'fake image data');
  fs.writeFileSync(largeFilePath, Buffer.alloc(6 * 1024 * 1024)); // 6MB
  fs.writeFileSync(testTextPath, 'this is not an image');

  admin = await Usuario.create({ name: 'Admin', email: 'admin@example.com', password: 'password', isAdmin: true, isActive: true });
  user = await Usuario.create({ name: 'User', email: 'user@example.com', password: 'password', isAdmin: false, isActive: true });

  const uploadsDir = path.join(__dirname, 'uploads');
  if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
  const initialFiles = fs.readdirSync(uploadsDir);

  const getNewFiles = () => {
    const finalFiles = fs.readdirSync(uploadsDir);
    return finalFiles.filter(file => !initialFiles.includes(file) && file !== '.gitkeep');
  };

  const cleanupNewFiles = () => {
    getNewFiles().forEach(file => {
        try { fs.unlinkSync(path.join(uploadsDir, file)); } catch (e) {}
    });
  };

  await t.test('Unauthorized request (no header) should NOT be able to upload files', async () => {
    const response = await request(app)
      .post('/productos')
      .field('name', 'Test Product')
      .field('price', '100')
      .attach('images', testImagePath);

    assert.strictEqual(response.status, 401);
    assert.strictEqual(getNewFiles().length, 0, 'No files should be saved for unauthorized requests');
  });

  await t.test('Non-admin user should NOT be able to upload files', async () => {
    const response = await request(app)
      .post('/productos')
      .set('X-User-ID', user.id.toString())
      .field('name', 'Test Product')
      .field('price', '100')
      .attach('images', testImagePath);

    assert.strictEqual(response.status, 403);
    assert.strictEqual(getNewFiles().length, 0, 'No files should be saved for non-admin users');
  });

  await t.test('Admin should be able to upload valid images', async () => {
    const response = await request(app)
      .post('/productos')
      .set('X-User-ID', admin.id.toString())
      .field('name', 'Valid Product')
      .field('price', '100')
      .attach('images', testImagePath);

    assert.strictEqual(response.status, 201);
    assert.strictEqual(getNewFiles().length, 1, 'Valid image should be saved');
    cleanupNewFiles();
  });

  await t.test('Should reject files exceeding 5MB', async () => {
    const response = await request(app)
      .post('/productos')
      .set('X-User-ID', admin.id.toString())
      .field('name', 'Large Product')
      .field('price', '100')
      .attach('images', largeFilePath);

    assert.strictEqual(response.status, 400);
    assert.ok(response.body.message.includes('demasiado grande'), 'Error message should mention file size');
    assert.strictEqual(getNewFiles().length, 0, 'Large file should NOT be saved');
  });

  await t.test('Should reject invalid file types', async () => {
    const response = await request(app)
      .post('/productos')
      .set('X-User-ID', admin.id.toString())
      .field('name', 'Invalid Type')
      .field('price', '100')
      .attach('images', testTextPath);

    assert.strictEqual(response.status, 400);
    assert.ok(response.body.message.includes('Solo se permiten imágenes'), 'Error message should mention allowed types');
    assert.strictEqual(getNewFiles().length, 0, 'Invalid file type should NOT be saved');
  });

  // Teardown
  await sequelize.close();
  [testImagePath, largeFilePath, testTextPath].forEach(p => {
    try { fs.unlinkSync(p); } catch (e) {}
  });
});
