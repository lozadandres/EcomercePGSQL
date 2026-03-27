const { Sequelize, DataTypes } = require('sequelize');
const { expect } = require('chai');
const express = require('express');
const request = require('supertest');

describe('IDOR Fix Test', () => {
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
    await Usuario.create({ id: 3, name: 'Admin', email: 'admin@test.com', password: 'password', isAdmin: true });

    await Carrito.create({ id: 1, UsuarioId: 1 });
    await Carrito.create({ id: 2, UsuarioId: 2 });

    app = express();
    app.use(express.json());

    // Middleware to be implemented
    const isOwnerOrAdmin = async (req, res, next) => {
        const userId = req.header("X-User-ID");
        const targetUserId = req.params.usuarioId;

        if (!userId) {
            return res.status(401).json({ message: "Acceso denegado. Falta ID de usuario." });
        }

        try {
            const requester = await Usuario.findByPk(userId);
            if (!requester) {
                return res.status(403).json({ message: "Acceso denegado. Usuario no encontrado." });
            }

            if (requester.isAdmin || userId === targetUserId) {
                next();
            } else {
                res.status(403).json({ message: "Acceso denegado. No tienes permisos para esta acción." });
            }
        } catch (error) {
            res.status(500).json({ message: "Error al verificar permisos", error: error.message });
        }
    };

    app.get("/carrito/:usuarioId", isOwnerOrAdmin, async (req, res) => {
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

  it('should deny access if User 1 requests User 2\'s cart', async () => {
    const response = await request(app)
      .get('/carrito/2')
      .set('X-User-ID', '1');

    expect(response.status).to.equal(403);
    expect(response.body.message).to.contain('No tienes permisos');
  });

  it('should allow access if User 1 requests User 1\'s cart', async () => {
    const response = await request(app)
      .get('/carrito/1')
      .set('X-User-ID', '1');

    expect(response.status).to.equal(200);
    expect(response.body.UsuarioId).to.equal(1);
  });

  it('should allow access if Admin requests User 2\'s cart', async () => {
    const response = await request(app)
      .get('/carrito/2')
      .set('X-User-ID', '3'); // Admin

    expect(response.status).to.equal(200);
    expect(response.body.UsuarioId).to.equal(2);
  });
});
