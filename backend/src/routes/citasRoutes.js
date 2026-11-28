const express = require('express');
const router = express.Router();
const { obtenerCitas, actualizarCita } = require('../controllers/citasController');
const { verificarToken } = require('../middlewares/authMiddleware');

router.get('/', verificarToken, obtenerCitas);
router.put('/:id', verificarToken, actualizarCita);

module.exports = router;
