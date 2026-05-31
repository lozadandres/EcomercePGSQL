const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const path = require('path');
const fs = require('fs');
const { app, Usuario, sequelize } = require('./index');

test('Upload Security Verification', async (t) => {
  let admin, user;

  // Setup
  process.env.NODE_ENV = 'test';
  await sequelize.sync({ force: true });

  admin = await Usuario.create({ name: 'Admin', email: 'admin@example.com', password: 'password', isAdmin: true, isActive: true });
  user = await Usuario.create({ name: 'User', email: 'user@example.com', password: 'password', isAdmin: false, isActive: true });

  // Create a dummy image file
  const testImagePath = path.join(__dirname, 'test_image.png');
  fs.writeFileSync(testImagePath, 'fake image content');

  // Create a large dummy file (6MB) but with image extension to bypass fileFilter
  const largeFilePath = path.join(__dirname, 'large_file.png');
  const largeBuffer = Buffer.alloc(6 * 1024 * 1024, 'a');
  fs.writeFileSync(largeFilePath, largeBuffer);

  // Create a non-image file
  const malFile = path.join(__dirname, 'malicious.js');
  fs.writeFileSync(malFile, 'console.log("malicious")');

  await t.test('Middleware Order: isAdmin before uploadMultiple', async () => {
    const uploadsDir = path.join(__dirname, 'uploads');
    if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);
    const filesBefore = fs.readdirSync(uploadsDir).length;

    const response = await request(app)
      .post('/productos')
      .set('X-User-ID', user.id.toString())
      .attach('images', testImagePath);

    assert.strictEqual(response.status, 403);

    const filesAfter = fs.readdirSync(uploadsDir).length;
    assert.strictEqual(filesAfter, filesBefore, 'File should not have been uploaded for unauthorized user');
  });

  await t.test('File size limit (5MB)', async () => {
    // Note: supertest might struggle with large files and connection closing early by server
    // We expect 400
    try {
        const response = await request(app)
          .post('/productos')
          .set('X-User-ID', admin.id.toString())
          .attach('images', largeFilePath);

        assert.strictEqual(response.status, 400);
        assert.ok(response.body.message.includes('grande') || response.body.message.includes('limit'));
    } catch (err) {
        if (err.code === 'ECONNRESET' || err.code === 'EPIPE') {
            // This is expected if the server closes connection after limit exceeded
            console.log('Caught expected connection error during large file upload');
        } else {
            throw err;
        }
    }
  });

  await t.test('File type restriction', async () => {
    const response = await request(app)
      .post('/productos')
      .set('X-User-ID', admin.id.toString())
      .attach('images', malFile);

    assert.strictEqual(response.status, 400);
    assert.ok(response.body.message.includes('imágenes'));
  });

  await t.test('Inactive user cannot login', async () => {
    const inactiveUser = await Usuario.create({
      name: 'Inactive',
      email: 'inactive_login@example.com',
      password: await require('bcryptjs').hash('password', 10),
      isAdmin: false,
      isActive: false
    });

    const response = await request(app)
      .post('/login')
      .send({ email: 'inactive_login@example.com', password: 'password' });

    assert.strictEqual(response.status, 403, 'Inactive user should be forbidden from logging in');
    assert.ok(response.body.message.includes('desactivada') || response.body.message.includes('inactiva'));
  });

  // Teardown
  if (fs.existsSync(testImagePath)) fs.unlinkSync(testImagePath);
  if (fs.existsSync(largeFilePath)) fs.unlinkSync(largeFilePath);
  if (fs.existsSync(malFile)) fs.unlinkSync(malFile);
  await sequelize.close();
});
