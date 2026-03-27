const { Sequelize, DataTypes } = require('sequelize');
const { expect } = require('chai');
const express = require('express');
const request = require('supertest');

// We'll mock the database since we can't easily start a real one here
// and we want to test the logic of the middleware.

describe('IDOR Vulnerability Test', () => {
  let app;
  let Usuario;
  let Carrito;
  let sequelize;

  before(async () => {
    sequelize = new Sequelize('sqlite::memory:', { logging: false });

    Usuario = sequelize.define("Usuario", {
      name: { type: DataTypes.STRING, allowNull: false },
      email: { type: DataTypes.STRING, allowNull: false, unique: true },
      password: { type: DataTypes.STRING, allowNull: false },
      isAdmin: { type: DataTypes.BOOLEAN, defaultValue: false },
      isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
    });

    Carrito = sequelize.define("Carrito", {});
    Usuario.hasOne(Carrito);
    Carrito.belongsTo(Usuario);

    await sequelize.sync();

    // Create users
    await Usuario.create({ id: 1, name: 'User 1', email: 'user1@test.com', password: 'password', isAdmin: false });
    await Usuario.create({ id: 2, name: 'User 2', email: 'user2@test.com', password: 'password', isAdmin: false });

    await Carrito.create({ id: 1, UsuarioId: 1 });
    await Carrito.create({ id: 2, UsuarioId: 2 });

    app = express();
    app.use(express.json());

    // Mocking the routes from index.js but with the vulnerable logic
    app.get("/carrito/:usuarioId", async (req, res) => {
        try {
            const carrito = await Carrito.findOne({
                where: { UsuarioId: req.params.usuarioId }
            });
            if (carrito) {
                res.json(carrito);
            } else {
                res.status(404).json({ message: "Carrito no encontrado" });
            }
        } catch (error) {
            res.status(500).json({ message: "Error al obtener el carrito", error: error.message });
        }
    });
  });

  it('should allow User 1 to see User 2\'s cart (Vulnerability)', async () => {
    const response = await request(app)
      .get('/carrito/2')
      .set('X-User-ID', '1'); // User 1 requesting User 2's cart

    expect(response.status).to.equal(200);
    expect(response.body.UsuarioId).to.equal(2);
  });
});
