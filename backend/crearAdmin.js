const bcrypt = require('bcryptjs');
const db = require('./src/config/db'); 

const crearAdmin = async () => {
    const nombre = 'Administrador';
    const correo = 'admin@cloudbarber.com'; // Cámbiala por el correo que prefieras
    const passwordPlano = 'CloudBarberAdmin1.'; // Cámbiala por la contraseña que prefieras

    try {
        // 1. Revuelve y encripta la contraseña
        const passwordHash = await bcrypt.hash(passwordPlano, 10);

        // 2. Guarda o actualiza el administrador en MySQL
        await db.query(
            `INSERT INTO administradores (nombre, correo, password_hash, rol, activo)
             VALUES (?, ?, ?, 'admin', TRUE)
             ON DUPLICATE KEY UPDATE
               nombre = VALUES(nombre),
               password_hash = VALUES(password_hash),
               activo = TRUE`,
            [nombre, correo.trim().toLowerCase(), passwordHash]
        );

        console.log('Administrador listo para iniciar sesión:', correo);
        process.exit(0);
    } catch (error) {
        console.error('Error al crear administrador:', error.message);
        process.exit(1);
    }
};

crearAdmin();