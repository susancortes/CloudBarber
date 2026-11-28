const express = require('express');
const router = express.Router();
const {
    obtenerServicios,
    obtenerServiciosAdmin,
    crearServicio,
    actualizarServicio,
    actualizarEstadoServicio,
    eliminarServicio
} = require('../controllers/serviciosController');
const { verificarToken } = require('../middlewares/authMiddleware');
const { subirImagen } = require('../middlewares/subirImagen');

// Definir endpoints
router.get('/admin', verificarToken, obtenerServiciosAdmin);
router.get('/', obtenerServicios);
router.post('/imagenes', verificarToken, subirImagen);
router.post('/', verificarToken, crearServicio);
router.put('/:id', verificarToken, actualizarServicio);
router.patch('/:id/estado', verificarToken, actualizarEstadoServicio);
router.delete('/:id', verificarToken, eliminarServicio);

module.exports = router;