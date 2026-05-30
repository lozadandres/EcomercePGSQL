const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const fs = require('fs');
const path = require('path');
const { app, Usuario, sequelize } = require('./index');

test('Upload Security Verification', async (t) => {
  let admin;
  const uploadsDir = path.join(__dirname, 'uploads');

  // Setup
  process.env.NODE_ENV = 'test';
  await sequelize.sync({ force: true });

  admin = await Usuario.create({
    name: 'Admin',
    email: 'admin@example.com',
    password: 'password',
    isAdmin: true,
    isActive: true
  });

  // Helper to get files in uploads dir
  const getUploads = () => fs.readdirSync(uploadsDir).filter(f => f !== '.gitkeep');
  const initialFiles = getUploads();

  await t.test('Unauthorized upload should be blocked BEFORE file processing', async () => {
    const response = await request(app)
      .post('/productos')
      .attach('images', Buffer.from('fake-image-content'), 'test.jpg')
      .field('name', 'Hack Product')
      .field('price', '100');

    assert.strictEqual(response.status, 401);
    const currentFiles = getUploads();
    assert.strictEqual(currentFiles.length, initialFiles.length, 'No new files should be in uploads directory');
  });

  await t.test('File size limit (should be 5MB)', async () => {
    // Create a 6MB buffer
    const largeBuffer = Buffer.alloc(6 * 1024 * 1024);

    const response = await request(app)
      .post('/productos')
      .set('X-User-ID', admin.id.toString())
      .attach('images', largeBuffer, 'large.jpg')
      .field('name', 'Large Product')
      .field('price', '100');

    // If it fails with 400 or 500 depends on if we have error handler, but it should NOT be 201
    assert.notStrictEqual(response.status, 201);

    const currentFiles = getUploads();
    assert.strictEqual(currentFiles.length, initialFiles.length, 'Large file should not be saved');
  });

  await t.test('File type restriction (only images)', async () => {
    const response = await request(app)
      .post('/productos')
      .set('X-User-ID', admin.id.toString())
      .attach('images', Buffer.from('malicious script'), 'attack.sh')
      .field('name', 'Script Product')
      .field('price', '100');

    assert.notStrictEqual(response.status, 201);

    const currentFiles = getUploads();
    assert.strictEqual(currentFiles.length, initialFiles.length, 'Non-image file should not be saved');
  });

  // Teardown
  await sequelize.close();
});
