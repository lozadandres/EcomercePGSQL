const request = require('supertest');
const { app, sequelize, Usuario } = require('./index');
const fs = require('fs');
const path = require('path');
const assert = require('assert');

async function reproduce() {
  process.env.NODE_ENV = 'test';
  await sequelize.sync({ force: true });

  const admin = await Usuario.create({ name: 'Admin', email: 'admin@example.com', password: 'password', isAdmin: true, isActive: true });

  // Ensure uploads directory exists
  const uploadsDir = path.join(__dirname, 'uploads');
  if (!fs.existsSync(uploadsDir)){
      fs.mkdirSync(uploadsDir);
  }

  // Create test files
  const txtFilePath = path.join(__dirname, 'test.txt');
  fs.writeFileSync(txtFilePath, 'test content');

  const imgFilePath = path.join(__dirname, 'test.jpg');
  fs.writeFileSync(imgFilePath, Buffer.alloc(1024 * 1024 * 1)); // 1MB image

  const largeImgFilePath = path.join(__dirname, 'large.jpg');
  fs.writeFileSync(largeImgFilePath, Buffer.alloc(1024 * 1024 * 6)); // 6MB image

  console.log('--- Test 1: Unauthorized upload (Order check) ---');
  try {
      const res1 = await request(app)
        .post('/productos')
        .set('X-User-ID', '999')
        .attach('images', imgFilePath);

      assert.strictEqual(res1.status, 403);
  } catch (err) {
      if (err.code !== 'EPIPE') throw err;
      console.log('Got EPIPE as expected (connection closed early by server)');
  }

  const filesAfterUnauthorized = fs.readdirSync(uploadsDir);
  if (filesAfterUnauthorized.length === 0) {
    console.log('✅ PASS: Unauthorized upload blocked before file saved.');
  } else {
    console.log('❌ FAIL: File was saved even for unauthorized request.');
  }

  console.log('--- Test 2: Invalid file type ---');
  const res2 = await request(app)
    .post('/productos')
    .set('X-User-ID', admin.id.toString())
    .attach('images', txtFilePath);

  assert.strictEqual(res2.status, 400);
  assert.ok(res2.body.message.includes('Solo se permiten imágenes'));
  console.log('✅ PASS: Invalid file type blocked with 400.');

  console.log('--- Test 3: File too large ---');
  const res3 = await request(app)
    .post('/productos')
    .set('X-User-ID', admin.id.toString())
    .attach('images', largeImgFilePath);

  assert.strictEqual(res3.status, 400);
  assert.ok(res3.body.message.includes('demasiado grande'));
  console.log('✅ PASS: Large file blocked with 400.');

  console.log('--- Test 4: Valid upload ---');
  const res4 = await request(app)
    .post('/productos')
    .set('X-User-ID', admin.id.toString())
    .field('name', 'Product 1')
    .field('price', 10)
    .attach('images', imgFilePath);

  assert.strictEqual(res4.status, 201);
  const filesAfterValid = fs.readdirSync(uploadsDir);
  if (filesAfterValid.length > 0) {
    console.log('✅ PASS: Valid upload succeeded.');
  } else {
    console.log('❌ FAIL: Valid upload failed to save file.');
  }

  // Clean up
  [txtFilePath, imgFilePath, largeImgFilePath].forEach(f => {
    if (fs.existsSync(f)) fs.unlinkSync(f);
  });
  fs.readdirSync(uploadsDir).forEach(f => {
    try {
      fs.unlinkSync(path.join(uploadsDir, f));
    } catch (e) {}
  });
  await sequelize.close();
}

reproduce().catch(err => {
  console.error(err);
  process.exit(1);
});
