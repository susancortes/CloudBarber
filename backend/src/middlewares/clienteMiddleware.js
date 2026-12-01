const jwt = require('jsonwebtoken');
const db = require('../config/db');

const verificarCliente = async (req, res, next) => {
    const header = req.headers.authorization;

    if (!header || !header.startsWith('Bearer ')) {
        return res.status(401).json({
            error: 'Debes iniciar sesión'
        });
    }

    try {
        const token = header.split(' ')[1];

        const datos = jwt.verify(
            token,
            process.env.JWT_SECRET,
            {
                audience: 'cloudbarber-mobile',
                algorithms: ['HS256']
            }
        );

        if (datos.rol !== 'cliente') {
            return res.status(403).json({
                error: 'Acceso no autorizado'
            });
        }

        const [rows] = await db.execute(
            'SELECT id, nombre, telefono FROM clientes WHERE id = ?',
            [datos.id]
        );

        if (rows.length === 0) {
            return res.status(401).json({
                error: 'Cliente no encontrado'
            });
        }

        req.cliente = rows[0];

        next();

    } catch (error) {
        return res.status(401).json({
            error: 'Sesión inválida o expirada'
        });
    }
};

const verificarClienteOpcional = (req, res, next) => {
    if (!req.headers.authorization) {
        return next();
    }

    return verificarCliente(req, res, next);
};

module.exports = {
    verificarCliente,
    verificarClienteOpcional
};