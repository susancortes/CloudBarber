const express = require('express');
const router = express.Router();
const {
    obtenerCitas,
    obtenerDisponibilidad,
    obtenerMisCitas,
    obtenerEstadoMiCita,
    crearCita,
    reservarCita,
    actualizarCita,
    cancelarMiCita,
} = require('../controllers/citasController');
const { verificarToken } = require('../middlewares/authMiddleware');
const {
    verificarCliente,
    verificarClienteOpcional
} = require('../middlewares/clienteMiddleware');

router.get('/disponibilidad', obtenerDisponibilidad);
router.post('/reservar', verificarCliente, reservarCita);
router.get('/', verificarToken, obtenerCitas);
router.post('/', verificarToken, crearCita);
router.put('/:id', verificarToken, actualizarCita);
router.get(
    '/mis-citas',
    verificarCliente,
    obtenerMisCitas
);
router.get(
    '/mis-citas/:id/estado',
    verificarCliente,
    obtenerEstadoMiCita
);
router.patch(
    '/mis-citas/:id/cancelar',
    verificarCliente,
    cancelarMiCita
);
module.exports = router;
