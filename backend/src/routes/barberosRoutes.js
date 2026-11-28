const express = require('express');
const router = express.Router();
const {
    obtenerBarberos,
    crearBarbero,
    actualizarBarbero,
    cambiarEstadoBarbero,
    agregarCorteBarbero,
} = require('../controllers/barberosController');
const { verificarToken } = require('../middlewares/authMiddleware');

router.get('/', obtenerBarberos);
router.post('/', verificarToken, crearBarbero);
router.put('/:id', verificarToken, actualizarBarbero);
router.patch('/:id/estado', verificarToken, cambiarEstadoBarbero);
router.post('/:id/cortes', verificarToken, agregarCorteBarbero);

module.exports = router;