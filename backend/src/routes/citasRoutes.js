const express = require('express');
const router = express.Router();
const {
    obtenerCitas,
    obtenerDisponibilidad,
    crearCita,
    reservarCita,
    actualizarCita,
} = require('../controllers/citasController');
const { verificarToken } = require('../middlewares/authMiddleware');

router.get('/disponibilidad', obtenerDisponibilidad);
router.post('/reservar', reservarCita);
router.get('/', verificarToken, obtenerCitas);
router.post('/', verificarToken, crearCita);
router.put('/:id', verificarToken, actualizarCita);

module.exports = router;
