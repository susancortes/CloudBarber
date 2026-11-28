const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

const directorioImagenes = path.join(__dirname, '..', '..', 'uploads');
const extensionesPorTipo = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
    'image/gif': '.gif',
};

fs.mkdirSync(directorioImagenes, { recursive: true });

const almacenamiento = multer.diskStorage({
    destination: (req, file, callback) => callback(null, directorioImagenes),
    filename: (req, file, callback) => {
        callback(null, `${crypto.randomUUID()}${extensionesPorTipo[file.mimetype]}`);
    },
});

const cargaImagen = multer({
    storage: almacenamiento,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, callback) => {
        if (!Object.prototype.hasOwnProperty.call(extensionesPorTipo, file.mimetype)) {
            const error = new Error('Formato no permitido. Usa JPG, PNG, WEBP o GIF.');
            error.code = 'INVALID_IMAGE_TYPE';
            return callback(error);
        }

        callback(null, true);
    },
});

const subirImagen = (req, res, next) => {
    cargaImagen.single('imagen')(req, res, (error) => {
        if (error) {
            if (error.code === 'LIMIT_FILE_SIZE') {
                return res.status(413).json({ error: 'La imagen no puede superar los 5 MB.' });
            }
            if (error.code === 'INVALID_IMAGE_TYPE') {
                return res.status(400).json({ error: error.message });
            }
            if (error instanceof multer.MulterError) {
                return res.status(400).json({ error: error.message });
            }
            return next(error);
        }

        if (!req.file) {
            return res.status(400).json({ error: 'Selecciona una imagen para subir.' });
        }

        res.status(201).json({ url: `/uploads/${req.file.filename}` });
    });
};

module.exports = { subirImagen };
