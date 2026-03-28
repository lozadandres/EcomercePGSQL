const request = require('supertest');
const { expect } = require('chai');
const app = require('../index');

describe('Security: IDOR on Cart Routes', () => {
  let user1, user2, admin;

  before(async () => {
    // Wait for the sync
    await new Promise(resolve => setTimeout(resolve, 1000));

    // First user is admin
    const resAdmin = await request(app)
      .post('/registro')
      .send({
        name: 'Admin User',
        email: 'admin@example.com',
        password: 'password123'
      });
    admin = resAdmin.body;
    console.log('Admin:', admin);

    const res1 = await request(app)
      .post('/registro')
      .send({
        name: 'User 1',
        email: 'user1@example.com',
        password: 'password123'
      });
    user1 = res1.body;
    console.log('User 1:', user1);

    const res2 = await request(app)
      .post('/registro')
      .send({
        name: 'User 2',
        email: 'user2@example.com',
        password: 'password123'
      });
    user2 = res2.body;
    console.log('User 2:', user2);
  });

  it('should deny access to another user\'s cart', async () => {
    const response = await request(app)
      .get(`/carrito/${user2.id}`)
      .set('X-User-ID', user1.id.toString());

    expect(response.status).to.equal(403);
    expect(response.body.message).to.contain('No tienes permisos');
  });

  it('should allow access to own cart', async () => {
    const response = await request(app)
      .get(`/carrito/${user1.id}`)
      .set('X-User-ID', user1.id.toString());

    expect(response.status).to.equal(200);
  });

  it('should allow admin to access any cart', async () => {
    expect(admin.isAdmin).to.be.true;

    const response = await request(app)
      .get(`/carrito/${user1.id}`)
      .set('X-User-ID', admin.id.toString());

    expect(response.status).to.equal(200);
  });

  it('should deny access if X-User-ID is missing', async () => {
    const response = await request(app)
      .get(`/carrito/${user1.id}`);

    expect(response.status).to.equal(401);
  });
});
