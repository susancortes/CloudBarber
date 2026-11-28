const express = require('express');
const router = express.Router();
const {
    obtenerServicios,
    crearServicio,
    actualizarServicio,
    actualizarEstadoServicio,
    eliminarServicio
} = require('../controllers/serviciosController');
const { verificarToken } = require('../middlewares/authMiddleware');

// Definir endpoints
router.get('/', obtenerServicios);
router.post('/', verificarToken, crearServicio);
router.put('/:id', verificarToken, actualizarServicio);
router.patch('/:id/estado', verificarToken, actualizarEstadoServicio);
router.delete('/:id', verificarToken, eliminarServicio);

module.exports = router;