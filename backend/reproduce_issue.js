const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const fs = require('fs');
const path = require('path');
const { app, Usuario, sequelize } = require('./index');

test('Vulnerability Reproduction: Multer processes files before Authorization', async (t) => {
  // Setup
  process.env.NODE_ENV = 'test';
  await sequelize.sync({ force: true });

  const regularUser = await Usuario.create({
    name: 'Regular User',
    email: 'user@example.com',
    password: 'password',
    isAdmin: false,
    isActive: true
  });

  await t.test('Files are uploaded even if user is not admin', async () => {
    const filePath = path.join(__dirname, 'test_image.png');
    fs.writeFileSync(filePath, 'fake image content');

    const response = await request(app)
      .post('/productos')
      .set('X-User-ID', regularUser.id.toString())
      .attach('images', filePath);

    // Should be 403 Forbidden because user is not admin
    assert.strictEqual(response.status, 403);

    // Check if any file was created in uploads/
    const uploadsDir = path.join(__dirname, 'uploads');
    const files = fs.readdirSync(uploadsDir).filter(f => f !== '.gitkeep');

    // If the vulnerability exists, there will be a file in uploads/
    console.log('Files in uploads after unauthorized request:', files);

    // Clean up
    files.forEach(file => {
      try {
        fs.unlinkSync(path.join(uploadsDir, file));
      } catch (e) {}
    });
    fs.unlinkSync(filePath);

    assert.strictEqual(files.length, 0, 'Security verified: No files were uploaded after 403 Forbidden');
  });

  // Teardown
  await sequelize.close();
});
