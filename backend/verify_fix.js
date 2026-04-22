const request = require('supertest');
const { app, Usuario, sequelize } = require('./index');
const fs = require('fs');
const path = require('path');
const assert = require('assert');

async function verify() {
  process.env.NODE_ENV = 'test';
  await sequelize.sync({ force: true });

  // Create an admin user
  const admin = await Usuario.create({
    name: 'Admin User',
    email: 'admin@example.com',
    password: 'password',
    isAdmin: true,
    isActive: true
  });

  const uploadDir = path.join(__dirname, 'uploads');
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
  }

  console.log('--- Verifying File Type Filter ---');
  const typeResponse = await request(app)
    .post('/productos')
    .set('X-User-ID', admin.id.toString())
    .attach('images', Buffer.from('fake image content'), 'malicious.txt');

  console.log('Response status (txt file):', typeResponse.status);
  console.log('Response body:', typeResponse.body);
  assert.strictEqual(typeResponse.status, 400);
  assert.ok(typeResponse.body.message.includes('Solo se permiten imágenes'));

  console.log('--- Verifying File Size Limit ---');
  const largeBuffer = Buffer.alloc(6 * 1024 * 1024); // 6MB
  const sizeResponse = await request(app)
    .post('/productos')
    .set('X-User-ID', admin.id.toString())
    .attach('images', largeBuffer, 'large.jpg');

  console.log('Response status (large file):', sizeResponse.status);
  console.log('Response body:', sizeResponse.body);
  assert.strictEqual(sizeResponse.status, 400);
  assert.ok(sizeResponse.body.message.includes('demasiado grande'));

  console.log('--- Verifying Successful Authorized Upload ---');
  const successResponse = await request(app)
    .post('/productos')
    .set('X-User-ID', admin.id.toString())
    .field('name', 'Test Product')
    .field('price', 100)
    .attach('images', Buffer.from('fake image content'), 'test.jpg');

  console.log('Response status (valid upload):', successResponse.status);
  assert.strictEqual(successResponse.status, 201);
  assert.ok(successResponse.body.imagenes.length > 0);

  // Cleanup
  if (successResponse.body.imagenes) {
    successResponse.body.imagenes.forEach(img => {
      const filePath = path.join(__dirname, img.url);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    });
  }

  console.log('All security fixes verified successfully!');
  await sequelize.close();
}

verify().catch(console.error);
