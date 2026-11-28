const db = require('../config/db');

const estadosValidos = ['Pendiente', 'Confirmada', 'Realizada', 'Cancelada'];
const metodosValidos = ['Efectivo', 'Tarjeta', 'Transferencia'];

const convertirFecha = (fecha) => {
    const coincidencia = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(fecha);
    if (!coincidencia) return null;

    const [, dia, mes, anio] = coincidencia;
    const fechaValidada = new Date(Number(anio), Number(mes) - 1, Number(dia));
    if (
        fechaValidada.getFullYear() !== Number(anio) ||
        fechaValidada.getMonth() !== Number(mes) - 1 ||
        fechaValidada.getDate() !== Number(dia)
    ) {
        return null;
    }

    return `${anio}-${mes}-${dia}`;
};

const obtenerCitas = async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT
                c.id,
                c.cliente,
                c.contacto,
                COALESCE(s.nombre_servicio, p.nombre_paquete) AS servicioOpaquete,
                b.nombre AS barberoAsignado,
                DATE_FORMAT(c.fecha, '%d/%m/%Y') AS fecha,
                c.hora,
                e.nombre_estado AS estado,
                c.precio_total AS precioTotal,
                c.pagado,
                c.metodo_pago AS metodoPago
             FROM citas c
             LEFT JOIN servicios s ON s.id = c.servicio_id
             LEFT JOIN paquetes p ON p.id = c.paquete_id
             LEFT JOIN barberos b ON b.id = c.barbero_id
             LEFT JOIN estados_cita e ON e.id = c.estado_id
             ORDER BY c.fecha, c.hora`
        );

        res.json(rows.map((cita) => ({
            id: cita.id,
            cliente: cita.cliente,
            contacto: cita.contacto || undefined,
            servicioOpaquete: cita.servicioOpaquete || 'Servicio no especificado',
            barberoAsignado: cita.barberoAsignado || 'Sin asignar',
            fecha: cita.fecha,
            hora: cita.hora,
            estado: cita.estado,
            precioTotal: Number(cita.precioTotal),
            pagado: Boolean(cita.pagado),
            metodoPago: cita.metodoPago || undefined,
        })));
    } catch (error) {
        console.error('Error al obtener citas:', error.message);
        res.status(500).json({ error: 'No se pudieron cargar las citas desde la base de datos' });
    }
};

const actualizarCita = async (req, res) => {
    const cita = req.body || {};
    const fecha = typeof cita.fecha === 'string' ? convertirFecha(cita.fecha) : null;

    if (
        typeof cita.id !== 'string' ||
        cita.id !== req.params.id ||
        cita.id.length > 10 ||
        typeof cita.cliente !== 'string' ||
        !cita.cliente.trim() ||
        (cita.contacto != null && typeof cita.contacto !== 'string') ||
        typeof cita.servicioOpaquete !== 'string' ||
        !cita.servicioOpaquete.trim() ||
        typeof cita.barberoAsignado !== 'string' ||
        !cita.barberoAsignado.trim() ||
        !fecha ||
        typeof cita.hora !== 'string' ||
        !cita.hora.trim() ||
        cita.hora.length > 10 ||
        !estadosValidos.includes(cita.estado) ||
        !Number.isFinite(Number(cita.precioTotal)) ||
        Number(cita.precioTotal) < 0 ||
        typeof cita.pagado !== 'boolean' ||
        (cita.metodoPago != null && !metodosValidos.includes(cita.metodoPago))
    ) {
        return res.status(400).json({ error: 'Los datos de la cita no son válidos' });
    }

    try {
        const [estados] = await db.query(
            'SELECT id FROM estados_cita WHERE nombre_estado = ? LIMIT 1',
            [cita.estado]
        );
        if (estados.length === 0) {
            return res.status(500).json({ error: `No existe el estado de cita "${cita.estado}" en la base de datos` });
        }

        const [servicios] = await db.query(
            'SELECT id FROM servicios WHERE nombre_servicio = ? LIMIT 1',
            [cita.servicioOpaquete]
        );
        let paquetes = [];
        if (servicios.length === 0) {
            [paquetes] = await db.query(
                'SELECT id FROM paquetes WHERE nombre_paquete = ? LIMIT 1',
                [cita.servicioOpaquete]
            );
        }
        const [barberos] = await db.query(
            'SELECT id FROM barberos WHERE nombre = ? LIMIT 1',
            [cita.barberoAsignado]
        );

        const servicioId = servicios[0]?.id ?? null;
        const paqueteId = servicioId === null ? paquetes[0]?.id ?? null : null;
        const barberoId = barberos[0]?.id ?? null;

        await db.query(
            `INSERT INTO citas
                (id, cliente, contacto, servicio_id, paquete_id, barbero_id, fecha, hora,
                 estado_id, precio_total, metodo_pago, pagado)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE
                cliente = VALUES(cliente),
                contacto = VALUES(contacto),
                servicio_id = VALUES(servicio_id),
                paquete_id = VALUES(paquete_id),
                barbero_id = VALUES(barbero_id),
                fecha = VALUES(fecha),
                hora = VALUES(hora),
                estado_id = VALUES(estado_id),
                precio_total = VALUES(precio_total),
                metodo_pago = VALUES(metodo_pago),
                pagado = VALUES(pagado)`,
            [
                cita.id,
                cita.cliente.trim(),
                cita.contacto || null,
                servicioId,
                paqueteId,
                barberoId,
                fecha,
                cita.hora.trim(),
                estados[0].id,
                Number(cita.precioTotal),
                cita.metodoPago || null,
                cita.pagado,
            ]
        );

        res.json({ mensaje: 'Cita guardada correctamente' });
    } catch (error) {
        console.error('Error al guardar cita:', error.message);
        res.status(500).json({ error: 'No se pudo guardar la cita en la base de datos' });
    }
};

module.exports = { obtenerCitas, actualizarCita };
