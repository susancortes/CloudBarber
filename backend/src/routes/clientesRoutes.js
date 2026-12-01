const express = require('express');
const router = express.Router();
const { rateLimit } = require('express-rate-limit');

const {
    registrarCliente,
    loginCliente
} = require('../controllers/clientesController');

const limite = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    message: {
        error: 'Demasiados intentos. Intenta más tarde'
    }
});

router.post('/registro', limite, registrarCliente);
router.post('/login', limite, loginCliente);

module.exports = router;