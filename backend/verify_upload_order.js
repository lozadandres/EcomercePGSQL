const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const fs = require('node:fs');
const path = require('node:path');
const { app, Usuario, sequelize } = require('./index');

test('Upload Authorization Order Verification', async (t) => {
  let user;

  // Setup
  process.env.NODE_ENV = 'test';
  await sequelize.sync({ force: true });

  // Create a regular (non-admin) user
  user = await Usuario.create({
    name: 'Regular User',
    email: 'user@example.com',
    password: 'password',
    isAdmin: false,
    isActive: true
  });

  const uploadsDir = path.join(__dirname, 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir);
  }

  await t.test('Unauthorized user should be rejected before file is saved', async () => {
    // Get initial file list in uploads/
    const initialFiles = fs.readdirSync(uploadsDir).filter(f => f !== '.gitkeep');

    const testPng = path.join(__dirname, 'order_test.png');
    fs.writeFileSync(testPng, Buffer.from('89504E470D0A1A0A', 'hex'));

    const response = await request(app)
      .post('/productos')
      .set('X-User-ID', user.id.toString())
      .field('name', 'Unauthorized Product')
      .field('price', '10')
      .attach('images', testPng);

    assert.strictEqual(response.status, 403, 'Should return 403 Forbidden');

    // Check if any new file was created in uploads/
    const finalFiles = fs.readdirSync(uploadsDir).filter(f => f !== '.gitkeep');

    assert.strictEqual(finalFiles.length, initialFiles.length, 'No new files should be in the uploads directory');

    fs.unlinkSync(testPng);
  });

  await t.test('Request without user ID should be rejected before file is saved', async () => {
    const initialFiles = fs.readdirSync(uploadsDir).filter(f => f !== '.gitkeep');

    const testPng = path.join(__dirname, 'order_test_no_id.png');
    fs.writeFileSync(testPng, Buffer.from('89504E470D0A1A0A', 'hex'));

    const response = await request(app)
      .post('/productos')
      .field('name', 'Unauthorized Product No ID')
      .field('price', '10')
      .attach('images', testPng);

    assert.strictEqual(response.status, 401, 'Should return 401 Unauthorized');

    const finalFiles = fs.readdirSync(uploadsDir).filter(f => f !== '.gitkeep');
    assert.strictEqual(finalFiles.length, initialFiles.length, 'No new files should be in the uploads directory');

    fs.unlinkSync(testPng);
  });

  // Teardown
  await sequelize.close();
});
