const { Sequelize, DataTypes } = require("sequelize");
const express = require("express");
const request = require("supertest");

async function runTests() {
  const sequelize = new Sequelize("sqlite::memory:", { logging: false });

  // Define models (simplified for testing)
  const Usuario = sequelize.define("Usuario", {
    name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    password: { type: DataTypes.STRING, allowNull: false },
    isAdmin: { type: DataTypes.BOOLEAN, defaultValue: false },
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
  });

  const Carrito = sequelize.define("Carrito", {});
  const Producto = sequelize.define("Producto", {
    name: { type: DataTypes.STRING, allowNull: false },
    price: { type: DataTypes.FLOAT, allowNull: false },
  });
  const CarritoProducto = sequelize.define("CarritoProducto", {
    quantity: { type: DataTypes.INTEGER, defaultValue: 1 },
  });

  Usuario.hasOne(Carrito);
  Carrito.belongsTo(Usuario);
  Carrito.belongsToMany(Producto, { through: CarritoProducto });
  Producto.belongsToMany(Carrito, { through: CarritoProducto });

  await sequelize.sync();

  // Create test data
  const user1 = await Usuario.create({ name: "User 1", email: "user1@test.com", password: "password", isAdmin: false, isActive: true });
  const user2 = await Usuario.create({ name: "User 2", email: "user2@test.com", password: "password", isAdmin: false, isActive: true });
  const admin = await Usuario.create({ name: "Admin", email: "admin@test.com", password: "password", isAdmin: true, isActive: true });
  const inactive = await Usuario.create({ name: "Inactive", email: "inactive@test.com", password: "password", isAdmin: false, isActive: false });

  await Carrito.create({ UsuarioId: user1.id });
  await Carrito.create({ UsuarioId: user2.id });

  const app = express();
  app.use(express.json());

  // Replicate middleware for testing
  const isOwnerOrAdmin = async (req, res, next) => {
    const userId = req.header("X-User-ID");
    const { usuarioId } = req.params;
    if (!userId) return res.status(401).json({ message: "Acceso denegado. Falta ID de usuario." });
    try {
      const usuario = await Usuario.findByPk(userId);
      if (!usuario || !usuario.isActive) return res.status(403).json({ message: "Acceso denegado. Usuario no encontrado o inactivo." });
      if (usuario.isAdmin || usuario.id.toString() === usuarioId.toString()) {
        next();
      } else {
        res.status(403).json({ message: "Acceso denegado. No tienes permiso para realizar esta acción." });
      }
    } catch (error) {
      res.status(500).json({ message: "Error al verificar permisos", error: error.message });
    }
  };

  const isAdmin = async (req, res, next) => {
    const userId = req.header("X-User-ID");
    if (!userId) return res.status(401).json({ message: "Acceso denegado. Falta ID de usuario." });
    try {
      const usuario = await Usuario.findByPk(userId);
      if (usuario && usuario.isAdmin && usuario.isActive) {
        next();
      } else {
        res.status(403).json({ message: "Acceso denegado. Se requieren permisos de administrador." });
      }
    } catch (error) {
      res.status(500).json({ message: "Error al verificar permisos", error: error.message });
    }
  };

  // Routes
  app.get("/carrito/:usuarioId", isOwnerOrAdmin, (req, res) => res.status(200).json({ ok: true }));
  app.get("/admin", isAdmin, (req, res) => res.status(200).json({ ok: true }));

  console.log("Starting security verification tests...");

  // Test cases
  const tests = [
    { name: "Owner can access own cart", method: "get", url: `/carrito/${user1.id}`, userId: user1.id, expectedStatus: 200 },
    { name: "Admin can access any cart", method: "get", url: `/carrito/${user1.id}`, userId: admin.id, expectedStatus: 200 },
    { name: "User CANNOT access another user's cart (IDOR FIX)", method: "get", url: `/carrito/${user2.id}`, userId: user1.id, expectedStatus: 403 },
    { name: "Unauthenticated cannot access cart", method: "get", url: `/carrito/${user1.id}`, userId: null, expectedStatus: 401 },
    { name: "Inactive user cannot access own cart", method: "get", url: `/carrito/${inactive.id}`, userId: inactive.id, expectedStatus: 403 },
    { name: "Admin can access admin route", method: "get", url: "/admin", userId: admin.id, expectedStatus: 200 },
    { name: "Regular user cannot access admin route", method: "get", url: "/admin", userId: user1.id, expectedStatus: 403 },
  ];

  let passed = 0;
  for (const t of tests) {
    const res = await request(app)[t.method](t.url).set("X-User-ID", t.userId || "");
    if (res.status === t.expectedStatus) {
      console.log(`✅ PASSED: ${t.name}`);
      passed++;
    } else {
      console.error(`❌ FAILED: ${t.name} (Expected ${t.expectedStatus}, got ${res.status})`);
    }
  }

  console.log(`\nTests finished: ${passed}/${tests.length} passed.`);
  process.exit(passed === tests.length ? 0 : 1);
}

runTests().catch(err => {
  console.error(err);
  process.exit(1);
});
