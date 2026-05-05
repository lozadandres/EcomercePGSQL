const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const { app, Usuario, sequelize } = require('./index');
const fs = require('fs');
const path = require('path');

test('Verification: Correct Middleware Order in /productos', async (t) => {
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

  await t.test('Files are NOT uploaded if user is not admin', async () => {
    const uploadsDir = path.join(__dirname, 'uploads');

    // Clear uploads dir before test
    const initialFiles = fs.readdirSync(uploadsDir).filter(f => f !== '.gitkeep');
    initialFiles.forEach(f => fs.unlinkSync(path.join(uploadsDir, f)));

    const testFile = path.join(__dirname, 'test.txt');
    fs.writeFileSync(testFile, 'test content');

    const response = await request(app)
      .post('/productos')
      .set('X-User-ID', user.id.toString())
      .attach('images', testFile);

    // Should be forbidden
    assert.strictEqual(response.status, 403);

    // Check if file was uploaded anyway
    const files = fs.readdirSync(uploadsDir).filter(f => f !== '.gitkeep');

    fs.unlinkSync(testFile);
    assert.strictEqual(files.length, 0, 'No files should have been uploaded because isAdmin should fail first');
    console.log('SUCCESS: No files uploaded for unauthorized request.');
  });

  await sequelize.close();
});
