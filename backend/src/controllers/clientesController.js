const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const crearToken = (cliente) => {
    return jwt.sign(
        {
            id: cliente.id,
            rol: 'cliente'
        },
        process.env.JWT_SECRET,
        {
            expiresIn: '8h',
            audience: 'cloudbarber-mobile'
        }
    );
};

const registrarCliente = async (req, res) => {
    try {
        const { nombre, edad, telefono, password } = req.body || {};

        if (
            typeof nombre !== 'string' ||
            nombre.trim().length < 2 ||
            nombre.trim().length > 100 ||
            !Number.isInteger(edad) ||
            edad < 1 ||
            edad > 120 ||
            typeof telefono !== 'string' ||
            !/^\d{10}$/.test(telefono) ||
            typeof password !== 'string' ||
            password.length < 8 ||
            Buffer.byteLength(password, 'utf8') > 72
        ) {
            return res.status(400).json({
                error: 'Los datos ingresados no son válidos'
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const [resultado] = await db.execute(
            `INSERT INTO clientes 
            (nombre, edad, telefono, password_hash)
            VALUES (?, ?, ?, ?)`,
            [nombre.trim(), edad, telefono, passwordHash]
        );

        const cliente = {
            id: resultado.insertId,
            nombre: nombre.trim(),
            edad,
            telefono
        };

        res.status(201).json({
            token: crearToken(cliente),
            cliente
        });

    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                error: 'El teléfono ya está registrado'
            });
        }

        res.status(500).json({
            error: 'No se pudo registrar el cliente'
        });
    }
};

const loginCliente = async (req, res) => {
    try {
        const { telefono, password } = req.body || {};

        if (
            typeof telefono !== 'string' ||
            !/^\d{10}$/.test(telefono) ||
            typeof password !== 'string' ||
            Buffer.byteLength(password, 'utf8') > 72
        ) {
            return res.status(400).json({
                error: 'Ingresa teléfono y contraseña válidos'
            });
        }

        const [rows] = await db.execute(
            'SELECT * FROM clientes WHERE telefono = ? LIMIT 1',
            [telefono]
        );

        if (rows.length === 0 ||
            !await bcrypt.compare(password, rows[0].password_hash)) {
            return res.status(401).json({
                error: 'Credenciales incorrectas'
            });
        }

        const cliente = {
            id: rows[0].id,
            nombre: rows[0].nombre,
            edad: rows[0].edad,
            telefono: rows[0].telefono
        };

        res.json({
            token: crearToken(cliente),
            cliente
        });

    } catch (error) {
        res.status(500).json({
            error: 'No se pudo iniciar sesión'
        });
    }
};

module.exports = {
    registrarCliente,
    loginCliente
};