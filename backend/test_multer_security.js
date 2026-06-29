const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const fs = require('fs');
const path = require('path');
const { app, Usuario, sequelize } = require('./index');

test('Multer Security Hardening', async (t) => {
  let admin, user;

  // Setup
  process.env.NODE_ENV = 'test';
  await sequelize.sync({ force: true });

  admin = await Usuario.create({ name: 'Admin', email: 'admin@example.com', password: 'password', isAdmin: true, isActive: true });
  user = await Usuario.create({ name: 'User', email: 'user@example.com', password: 'password', isAdmin: false, isActive: true });

  await t.test('Prevents unauthorized file uploads', async () => {
    const testFile = path.join(__dirname, 'test-vulnerability.txt');
    fs.writeFileSync(testFile, 'malicious content');

    const uploadsBefore = fs.readdirSync(path.join(__dirname, 'uploads')).filter(f => f !== '.gitkeep');

    const response = await request(app)
      .post('/productos')
      .set('X-User-ID', user.id.toString())
      .attach('images', testFile);

    assert.strictEqual(response.status, 403);

    const uploadsAfter = fs.readdirSync(path.join(__dirname, 'uploads')).filter(f => f !== '.gitkeep');

    // Cleanup test file
    fs.unlinkSync(testFile);

    const uploadedFiles = uploadsAfter.filter(f => !uploadsBefore.includes(f));
    assert.strictEqual(uploadedFiles.length, 0, 'No files should have been uploaded for unauthorized requests');
  });

  await t.test('Rejects file larger than 5MB', async () => {
    const largeFile = path.join(__dirname, 'large-file.png');
    const buffer = Buffer.alloc(6 * 1024 * 1024); // 6MB
    fs.writeFileSync(largeFile, buffer);

    const response = await request(app)
      .post('/productos')
      .set('X-User-ID', admin.id.toString())
      .attach('images', largeFile);

    assert.strictEqual(response.status, 400);
    assert.ok(response.body.message.includes('Error de carga de archivos') || (response.body.error && response.body.error.includes('File too large')));

    fs.unlinkSync(largeFile);
  });

  await t.test('Rejects invalid file type', async () => {
    const invalidFile = path.join(__dirname, 'test.txt');
    fs.writeFileSync(invalidFile, 'not an image');

    const response = await request(app)
      .post('/productos')
      .set('X-User-ID', admin.id.toString())
      .attach('images', invalidFile);

    assert.strictEqual(response.status, 400);
    assert.ok(response.body.message.includes('Solo se permiten imágenes'));

    fs.unlinkSync(invalidFile);
  });

  await t.test('Accepts valid image file', async () => {
    const validFile = path.join(__dirname, 'test.png');
    fs.writeFileSync(validFile, Buffer.from('89504E470D0A1A0A0000000D49484452', 'hex'));

    const response = await request(app)
      .post('/productos')
      .set('X-User-ID', admin.id.toString())
      .field('name', 'Test Product')
      .field('price', 100)
      .attach('images', validFile);

    assert.strictEqual(response.status, 201);

    fs.unlinkSync(validFile);

    // Cleanup uploaded file
    if (response.body.imagenes && response.body.imagenes.length > 0) {
      const uploadedPath = path.join(__dirname, response.body.imagenes[0].url.startsWith('/') ? response.body.imagenes[0].url.slice(1) : response.body.imagenes[0].url);
      if (fs.existsSync(uploadedPath)) {
        fs.unlinkSync(uploadedPath);
      }
    }
  });

  // Teardown
  await sequelize.close();
});
