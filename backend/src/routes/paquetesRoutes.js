const express = require('express');
const router = express.Router();
const {
    obtenerPaquetes,
    crearPaquete,
    actualizarPaquete,
    eliminarPaquete
} = require('../controllers/paquetesController');
const { verificarToken } = require('../middlewares/authMiddleware');

router.get('/', obtenerPaquetes);
router.post('/', verificarToken, crearPaquete);
router.put('/:id', verificarToken, actualizarPaquete);
router.delete('/:id', verificarToken, eliminarPaquete);

module.exports = router;