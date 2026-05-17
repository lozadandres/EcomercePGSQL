const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const fs = require('fs');
const path = require('path');
const { app, Usuario, sequelize } = require('./index');

test('Multer Hardening Verification', async (t) => {
  let admin, user;
  const uploadsDir = path.join(__dirname, 'uploads');

  // Ensure uploads directory exists
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir);
  }

  // Setup
  process.env.NODE_ENV = 'test';
  await sequelize.sync({ force: true });

  admin = await Usuario.create({ name: 'Admin', email: 'admin@example.com', password: 'password', isAdmin: true, isActive: true });
  user = await Usuario.create({ name: 'User', email: 'user@example.com', password: 'password', isAdmin: false, isActive: true });

  await t.test('Middleware Order: isAdmin should run before Multer', async () => {
    // We want to verify that an unauthorized user cannot even trigger file upload
    // However, testing this with supertest is tricky because supertest sends the file.
    // If Multer is first, it will save the file before isAdmin is called.
    // If isAdmin is first, it should reject before Multer saves the file.

    const testFile = path.join(__dirname, 'test_upload.txt');
    fs.writeFileSync(testFile, 'Unauthenticated upload attempt');

    const beforeFiles = fs.readdirSync(uploadsDir);

    const response = await request(app)
      .post('/productos')
      .set('X-User-ID', user.id.toString()) // Not an admin
      .attach('images', testFile);

    assert.strictEqual(response.status, 403);

    const afterFiles = fs.readdirSync(uploadsDir);

    // Cleanup
    if (fs.existsSync(testFile)) fs.unlinkSync(testFile);

    // If Multer ran first, it would have saved the file.
    // Note: Multer might have saved it with a different name (Date.now() + .txt)
    const newFiles = afterFiles.filter(f => !beforeFiles.includes(f));

    // If the vulnerability exists, newFiles will not be empty
    if (newFiles.length > 0) {
        // Cleanup uploaded files
        newFiles.forEach(f => fs.unlinkSync(path.join(uploadsDir, f)));
        assert.fail('Multer saved the file before isAdmin check!');
    }
  });

  await t.test('File Size Limit', async () => {
    const largeFile = path.join(__dirname, 'large_file.jpg');
    const size = 6 * 1024 * 1024; // 6MB
    const buffer = Buffer.alloc(size, 'X');
    fs.writeFileSync(largeFile, buffer);

    const response = await request(app)
      .post('/productos')
      .set('X-User-ID', admin.id.toString())
      .field('name', 'Large Product')
      .field('price', 100)
      .attach('images', largeFile);

    // If limit is 5MB, it should fail with 400
    assert.strictEqual(response.status, 400);
    assert.ok(response.body.message.toLowerCase().includes('too large') || response.body.message.includes('LIMIT_FILE_SIZE'));

    if (fs.existsSync(largeFile)) fs.unlinkSync(largeFile);
  });

  await t.test('File Type Filter', async () => {
    const scriptFile = path.join(__dirname, 'malicious.js');
    fs.writeFileSync(scriptFile, 'console.log("hacked")');

    const response = await request(app)
      .post('/productos')
      .set('X-User-ID', admin.id.toString())
      .field('name', 'Evil Product')
      .field('price', 666)
      .attach('images', scriptFile);

    // Should fail with 400
    assert.strictEqual(response.status, 400);
    assert.ok(response.body.message.toLowerCase().includes('only images') || response.body.message.toLowerCase().includes('invalid file type'));

    if (fs.existsSync(scriptFile)) fs.unlinkSync(scriptFile);
  });

  // Teardown
  await sequelize.close();
});
