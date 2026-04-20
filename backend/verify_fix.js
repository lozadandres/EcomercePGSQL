const request = require('supertest');
const { app, sequelize, Usuario } = require('./index');
const fs = require('fs');
const path = require('path');
const assert = require('assert');

async function run() {
  try {
    // Set up test environment
    process.env.NODE_ENV = 'test';
    await sequelize.sync({ force: true });

    const admin = await Usuario.create({ name: 'Admin', email: 'admin@example.com', password: 'password', isAdmin: true, isActive: true });

    console.log('Testing file size limit (6MB)...');
    const largeBuffer = Buffer.alloc(6 * 1024 * 1024);
    const responseLarge = await request(app)
      .post('/productos')
      .set('X-User-ID', admin.id.toString())
      .attach('images', largeBuffer, 'large.jpg');

    console.log('Response status:', responseLarge.status);
    console.log('Response body:', responseLarge.body);
    assert.strictEqual(responseLarge.status, 400);
    assert.ok(responseLarge.body.message.includes('demasiado grande'));

    console.log('Testing invalid file type (.txt)...');
    const responseType = await request(app)
      .post('/productos')
      .set('X-User-ID', admin.id.toString())
      .attach('images', Buffer.from('fake text content'), 'test.txt');

    console.log('Response status:', responseType.status);
    console.log('Response body:', responseType.body);
    assert.strictEqual(responseType.status, 400);
    assert.ok(responseType.body.message.includes('Solo se permiten imágenes'));

    console.log('SUCCESS: File upload restrictions verified.');
  } catch (error) {
    console.error('VERIFICATION FAILED:', error);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
}

run();
