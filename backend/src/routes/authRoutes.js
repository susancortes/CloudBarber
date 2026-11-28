const express = require('express');
const router = express.Router();
const { loginAdmin, verificarSesion } = require('../controllers/authController');
const { verificarToken } = require('../middlewares/authMiddleware');

router.post('/login', loginAdmin);
router.get('/verify', verificarToken, verificarSesion);

module.exports = router;