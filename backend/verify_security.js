const request = require('supertest');
const { app, Usuario, Carrito, sequelize } = require('./index');

async function runTests() {
  console.log('--- Running Security Verification ---');
  let exitCode = 0;

  try {
    // Wait for DB sync
    await sequelize.sync({ force: true });

    // Create test users
    const admin = await Usuario.create({ name: 'Admin', email: 'admin@test.com', password: 'hash', isAdmin: true });
    const user1 = await Usuario.create({ name: 'User1', email: 'user1@test.com', password: 'hash', isAdmin: false });
    const user2 = await Usuario.create({ name: 'User2', email: 'user2@test.com', password: 'hash', isAdmin: false });
    const inactiveAdmin = await Usuario.create({ name: 'InactiveAdmin', email: 'off@test.com', password: 'hash', isAdmin: true, isActive: false });

    // Ensure users have IDs
    console.log(`Admin ID: ${admin.id}, User1 ID: ${user1.id}, User2 ID: ${user2.id}`);

    await Carrito.create({ UsuarioId: user1.id });
    await Carrito.create({ UsuarioId: user2.id });

    function assert(condition, message) {
      if (!condition) {
        console.error('❌ FAIL:', message);
        exitCode = 1;
      } else {
        console.log('✅ PASS:', message);
      }
    }

    // 1. IDOR: User1 accessing User2's cart
    let res = await request(app).get(`/carrito/${user2.id}`).set('X-User-ID', user1.id.toString());
    assert(res.status === 403, 'User1 should not access User2 cart (403)');

    // 2. IDOR: User1 accessing their own cart
    res = await request(app).get(`/carrito/${user1.id}`).set('X-User-ID', user1.id.toString());
    assert(res.status === 200, 'User1 should access their own cart (200)');

    // 3. IDOR: Admin accessing User1's cart
    res = await request(app).get(`/carrito/${user1.id}`).set('X-User-ID', admin.id.toString());
    assert(res.status === 200, 'Admin should access User1 cart (200)');

    // 4. Deactivated Admin accessing admin route
    res = await request(app).get('/usuarios').set('X-User-ID', inactiveAdmin.id.toString());
    assert(res.status === 403, 'Inactive admin should be denied (403)');
    assert(res.body.message.includes('cuenta activa'), 'Error message should mention active account');

    // 5. Middleware order: Non-admin POST /productos
    res = await request(app).post('/productos').set('X-User-ID', user1.id.toString()).send({ name: 'Hack' });
    assert(res.status === 403, 'Non-admin should be denied from product creation (403)');

    // 6. Error response leakage
    res = await request(app).get('/usuarios').set('X-User-ID', '99999'); // Non-existent user
    if (res.status === 500) {
        assert(typeof res.body.message === 'string', 'Error message should be string');
        assert(res.body.error === undefined, 'Full error object should not be leaked');
    } else {
        assert(res.status === 403, 'Non-existent user should be denied (403)');
    }

  } catch (error) {
    console.error('Test execution failed:', error);
    exitCode = 1;
  }

  process.exit(exitCode);
}

runTests();
