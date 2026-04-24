const request = require('supertest');
const { app, sequelize, Usuario } = require('./index');
const fs = require('fs');
const path = require('path');
const assert = require('assert');

async function verify() {
  console.log('--- Verification Script Started ---');

  // Setup in-memory DB
  process.env.NODE_ENV = 'test';
  await sequelize.sync({ force: true });

  const uploadsDir = path.join(__dirname, 'uploads');
  if (!fs.existsSync(uploadsDir)){
      fs.mkdirSync(uploadsDir);
  }

  // Helper to get number of files in uploads
  const getFileCount = () => fs.readdirSync(uploadsDir).length;

  // 1. Test unauthorized upload (should be blocked by isAdmin before saving file)
  const user = await Usuario.create({ name: 'User', email: 'user@example.com', password: 'password', isAdmin: false, isActive: true });
  console.log('Test 1: Unauthorized upload...');
  const countBefore1 = getFileCount();
  const res1 = await request(app)
    .post('/productos')
    .set('X-User-ID', user.id.toString())
    .attach('images', Buffer.from('fake image'), 'test.jpg');

  assert.strictEqual(res1.status, 403);
  assert.strictEqual(getFileCount(), countBefore1, 'File should not have been saved');
  console.log('✅ Test 1 Passed: Unauthorized upload blocked and no file saved.');

  // 2. Test file size limit (should be blocked by multer)
  const admin = await Usuario.create({ name: 'Admin', email: 'admin@example.com', password: 'password', isAdmin: true, isActive: true });
  console.log('Test 2: File size limit (6MB)...');
  const largeBuffer = Buffer.alloc(6 * 1024 * 1024);
  const res2 = await request(app)
    .post('/productos')
    .set('X-User-ID', admin.id.toString())
    .attach('images', largeBuffer, 'large.jpg');

  assert.strictEqual(res2.status, 400);
  assert.ok(res2.body.message.includes('demasiado grande'));
  console.log('✅ Test 2 Passed: Large file rejected with 400.');

  // 3. Test file type filter
  console.log('Test 3: File type filter (.txt)...');
  const res3 = await request(app)
    .post('/productos')
    .set('X-User-ID', admin.id.toString())
    .attach('images', Buffer.from('not an image'), 'test.txt');

  assert.strictEqual(res3.status, 400);
  assert.ok(res3.body.message.includes('Tipo de archivo no permitido'));
  console.log('✅ Test 3 Passed: Non-image file rejected with 400.');

  // 4. Test authorized upload (should work)
  console.log('Test 4: Authorized upload...');
  const countBefore4 = getFileCount();
  const res4 = await request(app)
    .post('/productos')
    .set('X-User-ID', admin.id.toString())
    .field('name', 'Valid Product')
    .field('price', 10)
    .attach('images', Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64'), 'pixel.gif'); // Using a valid-ish small image (gif is not in allowed list, wait)

  // Oops, I forgot gif in my allowed list. Let me use jpg.
  const res4_fixed = await request(app)
    .post('/productos')
    .set('X-User-ID', admin.id.toString())
    .field('name', 'Valid Product')
    .field('price', 10)
    .attach('images', Buffer.from('fake image'), 'pixel.jpg');

  assert.strictEqual(res4_fixed.status, 201);
  assert.strictEqual(getFileCount(), countBefore4 + 1);
  console.log('✅ Test 4 Passed: Authorized upload successful.');

  // Cleanup the successfully uploaded file
  const filesAfter = fs.readdirSync(uploadsDir);
  const newFile = res4_fixed.body.imagenes[0].url.split('/').pop();
  fs.unlinkSync(path.join(uploadsDir, newFile));

  await sequelize.close();
  console.log('--- All Verification Tests Passed ---');
}

verify().catch(err => {
  console.error('❌ Verification Failed:', err);
  process.exit(1);
});
