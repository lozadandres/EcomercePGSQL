const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const fs = require('fs');
const path = require('path');
const { app, Usuario, sequelize } = require('./index');

const UPLOADS_DIR = path.join(__dirname, 'uploads');

test('Upload Security - Middleware Order', async (t) => {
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

  // Clean uploads directory before test
  const cleanUploads = () => {
    if (fs.existsSync(UPLOADS_DIR)) {
      const files = fs.readdirSync(UPLOADS_DIR);
      for (const file of files) {
        if (file !== '.gitkeep') {
          fs.unlinkSync(path.join(UPLOADS_DIR, file));
        }
      }
    }
  };

  cleanUploads();

  await t.test('Should NOT save file if unauthenticated (missing header)', async () => {
    const initialFiles = fs.readdirSync(UPLOADS_DIR).filter(f => f !== '.gitkeep');
    assert.strictEqual(initialFiles.length, 0, 'Uploads directory should be empty');

    const response = await request(app)
      .post('/productos')
      .attach('images', Buffer.from('fake image content'), 'test.png')
      .field('name', 'Test Product')
      .field('price', '100');

    assert.strictEqual(response.status, 401);

    const finalFiles = fs.readdirSync(UPLOADS_DIR).filter(f => f !== '.gitkeep');
    assert.strictEqual(finalFiles.length, 0, 'VULNERABILITY: File saved despite 401');
  });

  await t.test('Should NOT save file if unauthorized (not admin)', async () => {
    cleanUploads();
    const initialFiles = fs.readdirSync(UPLOADS_DIR).filter(f => f !== '.gitkeep');
    assert.strictEqual(initialFiles.length, 0, 'Uploads directory should be empty');

    const response = await request(app)
      .post('/productos')
      .set('X-User-ID', user.id.toString())
      .attach('images', Buffer.from('fake image content'), 'test2.png')
      .field('name', 'Test Product 2')
      .field('price', '200');

    assert.strictEqual(response.status, 403);

    const finalFiles = fs.readdirSync(UPLOADS_DIR).filter(f => f !== '.gitkeep');
    assert.strictEqual(finalFiles.length, 0, 'VULNERABILITY: File saved despite 403');
  });

  // Teardown
  cleanUploads();
  await sequelize.close();
});
