const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const fs = require('fs');
const path = require('path');
const { app, Usuario, sequelize } = require('./index');

test('Multer Security Verification', async (t) => {
  let admin, user;
  const uploadsDir = path.join(__dirname, 'uploads');

  // Setup
  process.env.NODE_ENV = 'test';
  await sequelize.sync({ force: true });

  admin = await Usuario.create({ name: 'Admin', email: 'admin@example.com', password: 'password', isAdmin: true, isActive: true });
  user = await Usuario.create({ name: 'User', email: 'user@example.com', password: 'password', isAdmin: false, isActive: true });

  const clearUploads = () => {
    if (fs.existsSync(uploadsDir)) {
      const files = fs.readdirSync(uploadsDir);
      for (const file of files) {
        if (file !== '.gitkeep') {
          fs.unlinkSync(path.join(uploadsDir, file));
        }
      }
    }
  };

  await t.test('Unauthorized upload should not save file', async () => {
    clearUploads();
    const response = await request(app)
      .post('/productos')
      .set('X-User-ID', user.id.toString()) // Non-admin user
      .attach('images', Buffer.from('fake image'), 'test.png');

    assert.strictEqual(response.status, 403);
    const files = fs.readdirSync(uploadsDir).filter(f => f !== '.gitkeep');
    assert.strictEqual(files.length, 0, 'No files should be uploaded for unauthorized request');
  });

  await t.test('File size limit (5MB)', async () => {
    clearUploads();
    const largeBuffer = Buffer.alloc(6 * 1024 * 1024); // 6MB
    const response = await request(app)
      .post('/productos')
      .set('X-User-ID', admin.id.toString())
      .attach('images', largeBuffer, 'large.png');

    assert.strictEqual(response.status, 400);
    assert.ok(response.body.message.includes('File too large'));
    const files = fs.readdirSync(uploadsDir).filter(f => f !== '.gitkeep');
    assert.strictEqual(files.length, 0, 'Large file should not be saved');
  });

  await t.test('File type filter (only images)', async () => {
    clearUploads();
    const response = await request(app)
      .post('/productos')
      .set('X-User-ID', admin.id.toString())
      .attach('images', Buffer.from('console.log("malicious")'), 'script.js');

    assert.strictEqual(response.status, 400);
    assert.ok(response.body.message.includes('Solo se permiten imágenes'));
    const files = fs.readdirSync(uploadsDir).filter(f => f !== '.gitkeep');
    assert.strictEqual(files.length, 0, 'Non-image file should not be saved');
  });

  await t.test('Valid image upload by admin should work', async () => {
    clearUploads();
    const response = await request(app)
      .post('/productos')
      .set('X-User-ID', admin.id.toString())
      .field('name', 'Valid Product')
      .field('price', 100)
      .field('description', 'Test')
      .field('stock', 10)
      .attach('images', Buffer.from('fake image content'), 'valid.png');

    assert.strictEqual(response.status, 201);
    const files = fs.readdirSync(uploadsDir).filter(f => f !== '.gitkeep');
    assert.strictEqual(files.length, 1, 'One file should be uploaded');
  });

  // Teardown
  await sequelize.close();
});
