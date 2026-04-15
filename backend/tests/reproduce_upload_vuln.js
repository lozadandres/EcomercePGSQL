const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const { app, Usuario, sequelize } = require('../index');
const fs = require('fs');
const path = require('path');

test('Product Upload Security Verification', async (t) => {
  // Setup
  process.env.NODE_ENV = 'test';
  await sequelize.sync({ force: true });

  const user = await Usuario.create({
    name: 'Regular User',
    email: 'user@example.com',
    password: 'password',
    isAdmin: false,
    isActive: true
  });

  // Create a dummy file for testing
  const testFilePath = path.join(__dirname, 'test-image.png');
  fs.writeFileSync(testFilePath, 'fake image content');

  await t.test('Non-admin SHOULD NOT be able to upload files', async () => {
    const uploadsDir = path.join(__dirname, '..', 'uploads');
    const filesBefore = fs.readdirSync(uploadsDir);

    const response = await request(app)
      .post('/productos')
      .set('X-User-ID', user.id.toString())
      .attach('images', testFilePath);

    assert.strictEqual(response.status, 403, 'Should be forbidden');

    const filesAfter = fs.readdirSync(uploadsDir);

    // If filesAfter has more files than filesBefore, it means the upload middleware
    // processed the file even though the user is not an admin.
    const newFiles = filesAfter.filter(f => !filesBefore.includes(f));
    assert.strictEqual(newFiles.length, 0, `Unauthorized user should NOT have been able to upload files. Found: ${newFiles.join(', ')}`);

    // Cleanup new files if any
    newFiles.forEach(f => fs.unlinkSync(path.join(uploadsDir, f)));
  });

  // Teardown
  if (fs.existsSync(testFilePath)) fs.unlinkSync(testFilePath);
  await sequelize.close();
});
