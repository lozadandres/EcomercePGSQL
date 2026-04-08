const request = require('supertest');
const { app, Usuario, Carrito, sequelize } = require('./index');

async function runTests() {
  console.log('Running security verification tests...');
  let passed = 0;
  let failed = 0;

  const assert = (condition, message) => {
    if (condition) {
      console.log(`✅ PASS: ${message}`);
      passed++;
    } else {
      console.error(`❌ FAIL: ${message}`);
      failed++;
    }
  };

  // Mock implementation for simple runner
  Usuario.findByPk = async (id) => {
    if (id === '1') return { id: 1, isAdmin: false, isActive: true };
    if (id === '2') return { id: 2, isAdmin: false, isActive: true };
    if (id === 'admin') return { id: 99, isAdmin: true, isActive: true };
    if (id === 'inactive') return { id: 1, isAdmin: false, isActive: false };
    if (id === 'admin-inactive') return { id: 99, isAdmin: true, isActive: false };
    return null;
  };

  try {
    // Test 1: IDOR - Missing header
    let res = await request(app).get('/carrito/1');
    assert(res.status === 401, 'Deny access without X-User-ID');

    // Test 2: IDOR - Wrong user
    res = await request(app).get('/carrito/1').set('X-User-ID', '2');
    assert(res.status === 403, 'Deny access to other user\'s cart');

    // Test 3: IDOR - Right user
    // We expect 404 because the record won't be found in the real DB (not fully mocked), but not 401/403
    res = await request(app).get('/carrito/1').set('X-User-ID', '1');
    assert(res.status !== 403 && res.status !== 401, 'Allow access to own cart');

    // Test 4: Admin bypass
    res = await request(app).get('/carrito/1').set('X-User-ID', 'admin');
    assert(res.status !== 403 && res.status !== 401, 'Allow admin access to any cart');

    // Test 5: Inactive user
    res = await request(app).get('/carrito/1').set('X-User-ID', 'inactive');
    assert(res.status === 403, 'Deny access to inactive user');

    // Test 6: Inactive admin
    res = await request(app).get('/usuarios').set('X-User-ID', 'admin-inactive');
    assert(res.status === 403, 'Deny admin access to inactive admin');
  } catch (err) {
    console.error('Error during test execution:', err);
    failed++;
  }

  console.log(`\nTests finished: ${passed} passed, ${failed} failed.`);

  // Clean up
  await sequelize.close();

  if (failed > 0) process.exit(1);
  process.exit(0);
}

runTests().catch(err => {
  console.error(err);
  process.exit(1);
});
