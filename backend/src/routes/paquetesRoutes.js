const express = require('express');
const router = express.Router();
const {
    obtenerPaquetes,
    obtenerPaquetesAdmin,
    crearPaquete,
    actualizarPaquete,
    eliminarPaquete,
    actualizarEstadoPaquete,
} = require('../controllers/paquetesController');
const { verificarToken } = require('../middlewares/authMiddleware');

router.get('/admin', verificarToken, obtenerPaquetesAdmin);
router.get('/', obtenerPaquetes);
router.post('/', verificarToken, crearPaquete);
router.put('/:id', verificarToken, actualizarPaquete);
router.patch('/:id/estado', verificarToken, actualizarEstadoPaquete);
router.delete('/:id', verificarToken, eliminarPaquete);

module.exports = router;