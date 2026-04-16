const request = require('supertest');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { app, Usuario, sequelize } = require('../index');

async function runTest() {
  process.env.NODE_ENV = 'test';
  await sequelize.sync({ force: true });

  // Create an admin user
  const admin = await Usuario.create({
    name: 'Admin',
    email: 'admin@example.com',
    password: 'password',
    isAdmin: true,
    isActive: true
  });

  const uploadsDir = path.join(__dirname, '../uploads');
  if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);

  console.log('--- Test 1: Unauthorized upload blocked ---');
  const user = await Usuario.create({ name: 'User', email: 'user@example.com', password: 'password', isAdmin: false, isActive: true });
  const testImg = path.join(__dirname, 'test.png');
  fs.writeFileSync(testImg, 'fake image');

  let response = await request(app)
    .post('/productos')
    .set('X-User-ID', user.id.toString())
    .attach('images', testImg);

  assert.strictEqual(response.status, 403);
  let files = fs.readdirSync(uploadsDir);
  assert.strictEqual(files.length, 0, 'No files should be in uploads/ after unauthorized attempt');
  console.log('✅ Unauthorized upload blocked correctly.');

  console.log('--- Test 2: Invalid file type blocked ---');
  const testTxt = path.join(__dirname, 'test.txt');
  fs.writeFileSync(testTxt, 'this is a text file');

  response = await request(app)
    .post('/productos')
    .set('X-User-ID', admin.id.toString())
    .attach('images', testTxt);

  // Multer errors are now handled and return 400.
  console.log('Response body:', response.body);
  assert.strictEqual(response.status, 400);
  assert.ok(response.body.message.includes('Solo se permiten imágenes'), 'Error message should indicate invalid file type');
  files = fs.readdirSync(uploadsDir);
  assert.strictEqual(files.length, 0, 'No files should be in uploads/ after invalid file type attempt');
  console.log('✅ Invalid file type blocked correctly.');

  console.log('--- Test 3: File size limit (optional, harder to test without large file) ---');
  // Skipping large file test to avoid disk space/time issues in CI-like environment unless necessary.

  // Cleanup
  if (fs.existsSync(testImg)) fs.unlinkSync(testImg);
  if (fs.existsSync(testTxt)) fs.unlinkSync(testTxt);
  files.forEach(file => fs.unlinkSync(path.join(uploadsDir, file)));
  await sequelize.close();
  console.log('--- All security tests passed! ---');
}

runTest().catch(err => {
  console.error(err);
  process.exit(1);
});
