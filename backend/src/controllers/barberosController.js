const db = require('../config/db');
const fs = require('fs/promises');
const path = require('path');

const listarBarberos = async (res, incluirInactivos) => {
    try {
        const [barberos] = await db.query(
            incluirInactivos
                ? 'SELECT * FROM barberos'
                : `SELECT * FROM barberos WHERE estado = 'Activo'`
        );

        const barberosCompletos = await Promise.all(
            barberos.map(async (barbero) => {
                const [publicaciones] = await db.query(
                    'SELECT id, titulo_corte, descripcion, foto_antes, foto_despues, fecha_publicacion FROM barbero_cortes WHERE barbero_id = ? ORDER BY fecha_publicacion DESC',
                    [barbero.id]
                );

                return {
                    id: String(barbero.id),
                    nombre: barbero.nombre,
                    rol: barbero.rol,
                    fotoPerfil: barbero.foto_perfil || '',
                    estado: barbero.estado,
                    // Mapeamos cada registro de la tabla para que coincida con la vista de portafolio
                    historialCortes: publicaciones.map((p) => ({
                        id: String(p.id),
                        tituloCorte: p.titulo_corte,
                        descripcion: p.descripcion,
                        fotoAntes: p.foto_antes,
                        fotoDespues: p.foto_despues,
                        fecha: p.fecha_publicacion,
                    })),
                };
            })
        );

        res.json(barberosCompletos);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const obtenerBarberos = async (req, res) => listarBarberos(res, false);
const obtenerBarberosAdmin = async (req, res) => listarBarberos(res, true);

// 2. Crear un nuevo barbero
const crearBarbero = async (req, res) => {
    try {
        const { nombre, rol, fotoPerfil, estado } = req.body;

        const [result] = await db.query(
            'INSERT INTO barberos (nombre, rol, foto_perfil, estado) VALUES (?, ?, ?, ?)',
            [nombre, rol || 'Barbero', fotoPerfil || '', estado || 'Activo']
        );

        res.status(201).json({
            id: String(result.insertId),
            mensaje: 'Barbero registrado correctamente',
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 3. Editar datos de un barbero
const actualizarBarbero = async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, rol, fotoPerfil, estado } = req.body;

        await db.query(
            'UPDATE barberos SET nombre = ?, rol = ?, foto_perfil = ?, estado = ? WHERE id = ?',
            [nombre, rol, fotoPerfil || '', estado, id]
        );

        res.json({ mensaje: 'Barbero actualizado correctamente' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 4. Cambiar estado (Activo / Inactivo)
const cambiarEstadoBarbero = async (req, res) => {
    const { estado } = req.body || {};
    if (estado !== 'Activo' && estado !== 'Inactivo') {
        return res.status(400).json({ error: 'El estado debe ser Activo o Inactivo' });
    }

    try {
        const [result] = await db.query(
            'UPDATE barberos SET estado = ? WHERE id = ?',
            [estado, req.params.id]
        );
        if (result.affectedRows === 0) {
            const [rows] = await db.query('SELECT id FROM barberos WHERE id = ?', [req.params.id]);
            if (rows.length === 0) {
                return res.status(404).json({ error: 'Barbero no encontrado' });
            }
        }

        res.json({ mensaje: 'Estado actualizado correctamente' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 5. Agregar una nueva publicación de corte (Antes y Después) al portafolio
const agregarCorteBarbero = async (req, res) => {
    try {
        const { id } = req.params; // ID del barbero
        const { tituloCorte, descripcion, fotoAntes, fotoDespues } = req.body;

        const [result] = await db.query(
            'INSERT INTO barbero_cortes (barbero_id, titulo_corte, descripcion, foto_antes, foto_despues) VALUES (?, ?, ?, ?, ?)',
            [id, tituloCorte, descripcion || '', fotoAntes || null, fotoDespues]
        );

        res.status(201).json({
            id: String(result.insertId),
            mensaje: 'Publicación agregada al portafolio con éxito'
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const actualizarCorteBarbero = async (req, res) => {
    const publicacion = req.body || {};
    if (
        !/^\d+$/.test(req.params.id) ||
        !/^\d+$/.test(req.params.idCorte) ||
        typeof publicacion.tituloCorte !== 'string' ||
        !publicacion.tituloCorte.trim() ||
        publicacion.tituloCorte.trim().length > 100 ||
        typeof publicacion.descripcion !== 'string' ||
        (publicacion.fotoAntes != null && typeof publicacion.fotoAntes !== 'string') ||
        typeof publicacion.fotoDespues !== 'string' ||
        !publicacion.fotoDespues.trim()
    ) {
        return res.status(400).json({ error: 'Los datos de la publicación no son válidos' });
    }

    try {
        const [result] = await db.query(
            `UPDATE barbero_cortes
             SET titulo_corte = ?, descripcion = ?, foto_antes = ?, foto_despues = ?
             WHERE id = ? AND barbero_id = ?`,
            [
                publicacion.tituloCorte.trim(),
                publicacion.descripcion.trim(),
                publicacion.fotoAntes?.trim() || null,
                publicacion.fotoDespues.trim(),
                req.params.idCorte,
                req.params.id,
            ]
        );

        if (result.affectedRows === 0) {
            const [rows] = await db.query(
                'SELECT id FROM barbero_cortes WHERE id = ? AND barbero_id = ?',
                [req.params.idCorte, req.params.id]
            );
            if (rows.length === 0) {
                return res.status(404).json({ error: 'No se encontró la publicación de ese barbero' });
            }
        }

        res.json({ mensaje: 'Publicación actualizada correctamente' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Elimina de forma segura una imagen almacenada en backend/uploads/
const eliminarArchivoSubido = async (urlImagen) => {
    if (
        typeof urlImagen !== 'string' ||
        !urlImagen.startsWith('/uploads/')
    ) {
        return;
    }

    const rutaPublica = urlImagen.split(/[?#]/, 1)[0];

    let rutaRelativa;

    try {
        rutaRelativa = decodeURIComponent(
            rutaPublica.slice('/uploads/'.length)
        );
    } catch {
        return;
    }

    if (!rutaRelativa || rutaRelativa.includes('\0')) {
        return;
    }

    const carpetaUploads = path.resolve(__dirname, '../../uploads');
    const rutaArchivo = path.resolve(carpetaUploads, rutaRelativa);

    // Impide salir de la carpeta uploads mediante rutas manipuladas.
    const estaDentroDeCarpeta = (base, archivo) => {
        const relativa = path.relative(base, archivo);

        return (
            relativa !== '' &&
            relativa !== '..' &&
            !relativa.startsWith(`..${path.sep}`) &&
            !path.isAbsolute(relativa)
        );
    };

    if (!estaDentroDeCarpeta(carpetaUploads, rutaArchivo)) {
        return;
    }

    try {
        // Comprueba también la ubicación real para evitar enlaces simbólicos externos.
        const [uploadsReal, archivoReal] = await Promise.all([
            fs.realpath(carpetaUploads),
            fs.realpath(rutaArchivo),
        ]);

        if (!estaDentroDeCarpeta(uploadsReal, archivoReal)) {
            return;
        }

        await fs.unlink(rutaArchivo);
    } catch (error) {
        // Si la imagen ya no existe, no interrumpimos la eliminación.
        if (error.code !== 'ENOENT') {
            console.error('No se pudo eliminar una imagen del portafolio:', error);
        }
    }
};

// Eliminar publicación del portafolio de un barbero
const eliminarCorteBarbero = async (req, res) => {
    const { id, idCorte } = req.params;

    // Validar que ambos identificadores sean numéricos.
    if (!/^\d+$/.test(id) || !/^\d+$/.test(idCorte)) {
        return res.status(400).json({
            error: 'Los identificadores del barbero y la publicación no son válidos',
        });
    }

    try {
        // Primero comprobamos que la publicación pertenezca al barbero.
        const [publicaciones] = await db.query(
            `SELECT foto_antes, foto_despues
             FROM barbero_cortes
             WHERE id = ? AND barbero_id = ?`,
            [idCorte, id]
        );

        if (publicaciones.length === 0) {
            return res.status(404).json({
                error: 'No se encontró la publicación de ese barbero',
            });
        }

        const publicacion = publicaciones[0];

        // Eliminar exclusivamente la publicación perteneciente a ese barbero.
        const [resultado] = await db.query(
            `DELETE FROM barbero_cortes
             WHERE id = ? AND barbero_id = ?`,
            [idCorte, id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                error: 'No se encontró la publicación de ese barbero',
            });
        }

        // Limpiar las imágenes locales después de eliminar el registro.
        await Promise.all([
            eliminarArchivoSubido(publicacion.foto_antes),
            eliminarArchivoSubido(publicacion.foto_despues),
        ]);

        return res.json({
            mensaje: 'Publicación eliminada correctamente',
        });

    } catch (error) {
        console.error('Error al eliminar publicación:', error);

        return res.status(500).json({
            error: 'No se pudo eliminar la publicación',
        });
    }
};

module.exports = {
    obtenerBarberos,
    obtenerBarberosAdmin,
    crearBarbero,
    actualizarBarbero,
    cambiarEstadoBarbero,
    agregarCorteBarbero,
    actualizarCorteBarbero,
    eliminarCorteBarbero,
};