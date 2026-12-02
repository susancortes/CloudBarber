const express = require('express');
const router = express.Router();
const {
    obtenerBarberos,
    obtenerBarberosAdmin,
    crearBarbero,
    actualizarBarbero,
    cambiarEstadoBarbero,
    agregarCorteBarbero,
    actualizarCorteBarbero,
    eliminarCorteBarbero,
} = require('../controllers/barberosController');
const { verificarToken } = require('../middlewares/authMiddleware');
const { subirImagen } = require('../middlewares/subirImagen');

router.get('/admin', verificarToken, obtenerBarberosAdmin);
router.get('/', obtenerBarberos);
router.post('/imagenes', verificarToken, subirImagen);
router.post('/', verificarToken, crearBarbero);
router.put('/:id', verificarToken, actualizarBarbero);
router.patch('/:id/estado', verificarToken, cambiarEstadoBarbero);
router.put('/:id/cortes/:idCorte', verificarToken, actualizarCorteBarbero);
router.post('/:id/cortes', verificarToken, agregarCorteBarbero);
router.delete('/:id/cortes/:idCorte', verificarToken, eliminarCorteBarbero);
module.exports = router;