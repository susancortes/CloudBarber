const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const loginAdmin = async (req, res) => {
    try {
        const { correo, password } = req.body;

        if (!correo || !password) {
            return res.status(400).json({ error: 'Ingresa correo y contraseña' });
        }

        const [rows] = await db.query(
            'SELECT id, nombre, correo, password_hash, rol, activo FROM administradores WHERE correo = ? LIMIT 1',
            [correo.trim().toLowerCase()]
        );

        if (rows.length === 0 || !rows[0].activo) {
            return res.status(401).json({ error: 'Credenciales inválidas' });
        }

        const admin = rows[0];
        const passwordValida = await bcrypt.compare(password, admin.password_hash);

        if (!passwordValida) {
            return res.status(401).json({ error: 'Credenciales inválidas' });
        }

        const token = jwt.sign(
            { id: admin.id, correo: admin.correo, rol: admin.rol },
            process.env.JWT_SECRET,
            { expiresIn: '8h' }
        );

        res.json({
            token,
            admin: {
                id: admin.id,
                nombre: admin.nombre,
                correo: admin.correo,
                rol: admin.rol,
            },
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const verificarSesion = async (req, res) => {
    res.json({
        autenticado: true,
        admin: {
            id: req.admin.id,
            correo: req.admin.correo,
            rol: req.admin.rol,
        },
    });
};

module.exports = { loginAdmin, verificarSesion };