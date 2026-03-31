const request = require('supertest');
const { app, Usuario, Carrito, sequelize } = require('./index');
const bcrypt = require('bcryptjs');

async function setupDatabase() {
  await sequelize.sync({ force: true });

  const hashedPassword = await bcrypt.hash('password123', 10);

  // Create Admin
  const admin = await Usuario.create({
    name: 'Admin User',
    email: 'admin@example.com',
    password: hashedPassword,
    isAdmin: true,
    isActive: true
  });
  await Carrito.create({ UsuarioId: admin.id });

  // Create User 1
  const user1 = await Usuario.create({
    name: 'User One',
    email: 'user1@example.com',
    password: hashedPassword,
    isAdmin: false,
    isActive: true
  });
  await Carrito.create({ UsuarioId: user1.id });

  // Create User 2
  const user2 = await Usuario.create({
    name: 'User Two',
    email: 'user2@example.com',
    password: hashedPassword,
    isAdmin: false,
    isActive: true
  });
  await Carrito.create({ UsuarioId: user2.id });

  // Create Inactive User
  const inactiveUser = await Usuario.create({
    name: 'Inactive User',
    email: 'inactive@example.com',
    password: hashedPassword,
    isAdmin: false,
    isActive: false
  });
  await Carrito.create({ UsuarioId: inactiveUser.id });

  return { admin, user1, user2, inactiveUser };
}

async function runTests() {
  console.log('--- Starting Security Verification Tests ---');
  let users;
  try {
    users = await setupDatabase();
  } catch (error) {
    console.error('Error setting up database:', error);
    process.exit(1);
  }

  const { admin, user1, user2, inactiveUser } = users;

  let failed = false;

  const testCases = [
    {
      name: 'User 1 accessing their own cart',
      path: `/carrito/${user1.id}`,
      method: 'get',
      userId: user1.id,
      expectedStatus: 200
    },
    {
      name: 'User 1 accessing User 2\'s cart (Should Fail)',
      path: `/carrito/${user2.id}`,
      method: 'get',
      userId: user1.id,
      expectedStatus: 403
    },
    {
      name: 'Admin accessing User 1\'s cart',
      path: `/carrito/${user1.id}`,
      method: 'get',
      userId: admin.id,
      expectedStatus: 200
    },
    {
      name: 'User with no ID accessing a cart (Should Fail)',
      path: `/carrito/${user1.id}`,
      method: 'get',
      userId: null,
      expectedStatus: 401
    },
    {
      name: 'Inactive user accessing their own cart (Should Fail)',
      path: `/carrito/${inactiveUser.id}`,
      method: 'get',
      userId: inactiveUser.id,
      expectedStatus: 403
    },
    {
      name: 'Admin (if inactive) accessing a resource (Should Fail)',
      path: '/usuarios',
      method: 'get',
      userId: null, // We'll set this to an inactive admin in a moment
      expectedStatus: 403
    }
  ];

  // Special case for inactive admin
  const inactiveAdmin = await Usuario.create({
    name: 'Inactive Admin',
    email: 'inactiveadmin@example.com',
    password: 'password',
    isAdmin: true,
    isActive: false
  });
  testCases[5].userId = inactiveAdmin.id;

  for (const tc of testCases) {
    const res = await request(app)[tc.method](tc.path)
      .set('X-User-ID', tc.userId || '');

    if (res.status === tc.expectedStatus) {
      console.log(`✅ PASS: ${tc.name}`);
    } else {
      console.error(`❌ FAIL: ${tc.name}. Expected ${tc.expectedStatus}, got ${res.status}`);
      console.error('Response body:', JSON.stringify(res.body));
      failed = true;
    }

    // Check for error leakage if status >= 400
    if (res.status >= 400 && res.body.error && typeof res.body.error === 'object') {
        console.error(`❌ FAIL: Error object leakage detected in ${tc.name}`);
        failed = true;
    }
  }

  await sequelize.close();

  if (failed) {
    console.error('--- Tests Failed ---');
    process.exit(1);
  } else {
    console.log('--- All Security Tests Passed ---');
    process.exit(0);
  }
}

runTests();
