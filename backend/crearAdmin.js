const bcrypt = require('bcryptjs');
const db = require('./src/config/db'); 

const crearAdmin = async () => {
    const nombre = (process.env.ADMIN_NAME || 'Administrador').trim();
    const correo = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const passwordPlano = process.env.ADMIN_PASSWORD || '';

    if (!correo || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
        console.error('Define un ADMIN_EMAIL válido en backend/.env');
        process.exit(1);
    }
    if (passwordPlano.length < 12) {
        console.error('Define un ADMIN_PASSWORD de al menos 12 caracteres en backend/.env');
        process.exit(1);
    }

    try {
        const passwordHash = await bcrypt.hash(passwordPlano, 10);
        await db.query(
            `INSERT INTO administradores (nombre, correo, password_hash, rol, activo)
             VALUES (?, ?, ?, 'admin', TRUE)`,
            [nombre, correo, passwordHash]
        );

        console.log('Administrador creado correctamente.');
        process.exit(0);
    } catch (error) {
        console.error('Error al crear administrador:', error.message);
        process.exit(1);
    }
};

crearAdmin();