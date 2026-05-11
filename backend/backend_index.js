/**
 * API REST - Gestión de Usuarios
 * Taller AA1 - Prueba y Calidad de Software
 * Autor: [NombreEstudiante]
 */

const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3001;

// Middlewares
app.use(cors());
app.use(express.json());

// Base de datos simulada en memoria
let usuarios = [
  { id: 1, nombre: 'Ana García', email: 'ana@correo.com', edad: 25 },
  { id: 2, nombre: 'Carlos López', email: 'carlos@correo.com', edad: 30 },
];
let nextId = 3;

// ─────────────────────────────────────────────
// ENDPOINTS
// ─────────────────────────────────────────────

/**
 * GET /api/usuarios
 * Retorna la lista completa de usuarios
 */
app.get('/api/usuarios', (req, res) => {
  res.status(200).json({
    success: true,
    total: usuarios.length,
    data: usuarios,
  });
});

/**
 * GET /api/usuarios/:id
 * Retorna un usuario por ID
 */
app.get('/api/usuarios/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const usuario = usuarios.find((u) => u.id === id);

  if (!usuario) {
    return res.status(404).json({
      success: false,
      message: `Usuario con id ${id} no encontrado`,
    });
  }

  res.status(200).json({ success: true, data: usuario });
});

/**
 * POST /api/usuarios
 * Crea un nuevo usuario
 * Body: { nombre, email, edad }
 */
app.post('/api/usuarios', (req, res) => {
  const { nombre, email, edad } = req.body;

  // Validaciones
  if (!nombre || !email || !edad) {
    return res.status(400).json({
      success: false,
      message: 'Los campos nombre, email y edad son obligatorios',
    });
  }

  if (typeof edad !== 'number' || edad < 1 || edad > 120) {
    return res.status(400).json({
      success: false,
      message: 'La edad debe ser un número entre 1 y 120',
    });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      success: false,
      message: 'El email no tiene un formato válido',
    });
  }

  const existe = usuarios.find((u) => u.email === email);
  if (existe) {
    return res.status(409).json({
      success: false,
      message: 'Ya existe un usuario con ese email',
    });
  }

  const nuevoUsuario = { id: nextId++, nombre, email, edad };
  usuarios.push(nuevoUsuario);

  res.status(201).json({
    success: true,
    message: 'Usuario creado exitosamente',
    data: nuevoUsuario,
  });
});

/**
 * DELETE /api/usuarios/:id
 * Elimina un usuario por ID
 */
app.delete('/api/usuarios/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = usuarios.findIndex((u) => u.id === id);

  if (index === -1) {
    return res.status(404).json({
      success: false,
      message: `Usuario con id ${id} no encontrado`,
    });
  }

  const eliminado = usuarios.splice(index, 1)[0];
  res.status(200).json({
    success: true,
    message: 'Usuario eliminado exitosamente',
    data: eliminado,
  });
});

/**
 * PUT /api/usuarios/:id
 * Actualiza un usuario por ID
 * Body: { nombre, email, edad }
 */
app.put('/api/usuarios/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = usuarios.findIndex((u) => u.id === id);

  if (index === -1) {
    return res.status(404).json({
      success: false,
      message: `Usuario con id ${id} no encontrado`,
    });
  }

  const { nombre, email, edad } = req.body;

  if (!nombre || !email || !edad) {
    return res.status(400).json({
      success: false,
      message: 'Los campos nombre, email y edad son obligatorios',
    });
  }

  if (typeof edad !== 'number' || edad < 1 || edad > 120) {
    return res.status(400).json({
      success: false,
      message: 'La edad debe ser un número entre 1 y 120',
    });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      success: false,
      message: 'El email no tiene un formato válido',
    });
  }

  const emailExiste = usuarios.find((u) => u.email === email && u.id !== id);
  if (emailExiste) {
    return res.status(409).json({
      success: false,
      message: 'Ya existe un usuario con ese email',
    });
  }

  usuarios[index] = { id, nombre, email, edad };

  res.status(200).json({
    success: true,
    message: 'Usuario actualizado exitosamente',
    data: usuarios[index],
  });
});

// Ruta raíz para verificar que el servidor funciona
app.get('/', (req, res) => {
  res.json({ message: 'API de Usuarios funcionando correctamente ✅' });
});

// Inicio del servidor
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
