const db = require('../config/db');
const crypto = require('crypto');
const {
    convertirDuracionAMinutos,
    convertirHoraAMinutos,
    obtenerHorariosDisponibles,
} = require('../utils/citasDisponibilidad');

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

const validarFechaISO = (fecha) => {
    if (typeof fecha !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return false;
    const fechaValidada = new Date(`${fecha}T00:00:00.000Z`);
    return !Number.isNaN(fechaValidada.getTime()) && fechaValidada.toISOString().slice(0, 10) === fecha;
};

const esIdPositivo = (valor) => /^\d+$/.test(String(valor)) && Number(valor) > 0;

const obtenerCatalogoSeleccionado = async (conexion, servicioId, paqueteId) => {
    if (servicioId != null) {
        const [servicios] = await conexion.query(
            `SELECT id, nombre_servicio AS nombre, duracion, precio,
                    tiene_oferta, precio_ofertado
             FROM servicios
             WHERE id = ? AND estado = 'Activo'`,
            [servicioId]
        );
        if (servicios.length === 0) return null;

        const servicio = servicios[0];
        return {
            id: servicio.id,
            nombre: servicio.nombre,
            duracionMinutos: convertirDuracionAMinutos(servicio.duracion),
            precio: Number(
                servicio.tiene_oferta && servicio.precio_ofertado != null
                    ? servicio.precio_ofertado
                    : servicio.precio
            ),
            servicioId: servicio.id,
            paqueteId: null,
        };
    }

    const [paquetes] = await conexion.query(
        `SELECT id, nombre_paquete AS nombre, duracion_total, precio_regular,
                tiene_oferta, precio_ofertado
         FROM paquetes
         WHERE id = ? AND estado = 'Activo'
           AND EXISTS (
               SELECT 1 FROM paquete_servicios ps WHERE ps.paquete_id = paquetes.id
           )
           AND NOT EXISTS (
               SELECT 1
               FROM paquete_servicios ps
               JOIN servicios s ON s.id = ps.servicio_id
               WHERE ps.paquete_id = paquetes.id AND s.estado <> 'Activo'
           )`,
        [paqueteId]
    );
    if (paquetes.length === 0) return null;

    const paquete = paquetes[0];
    return {
        id: paquete.id,
        nombre: paquete.nombre,
        duracionMinutos: convertirDuracionAMinutos(paquete.duracion_total),
        precio: Number(
            paquete.tiene_oferta && paquete.precio_ofertado != null
                ? paquete.precio_ofertado
                : paquete.precio_regular
        ),
        servicioId: null,
        paqueteId: paquete.id,
    };
};

const obtenerCitasOcupadas = async (conexion, fecha, barberoId) => {
    const [citas] = await conexion.query(
        `SELECT c.hora, c.duracion_minutos, s.duracion AS duracion_servicio,
                p.duracion_total AS duracion_paquete
         FROM citas c
         LEFT JOIN servicios s ON s.id = c.servicio_id
         LEFT JOIN paquetes p ON p.id = c.paquete_id
         LEFT JOIN estados_cita e ON e.id = c.estado_id
         WHERE c.fecha = ? AND c.barbero_id = ?
           AND (e.nombre_estado IS NULL OR e.nombre_estado <> 'Cancelada')`,
        [fecha, barberoId]
    );

    return citas.map((cita) => ({
        hora: cita.hora,
        duracionMinutos: cita.duracion_minutos == null
            ? convertirDuracionAMinutos(cita.duracion_servicio || cita.duracion_paquete)
            : Number(cita.duracion_minutos),
    }));
};

const obtenerDisponibilidad = async (req, res) => {
    const { fecha, barberoId, servicioId, paqueteId } = req.query;
    const tieneServicio = servicioId != null;
    const tienePaquete = paqueteId != null;

    if (
        !validarFechaISO(fecha) ||
        !esIdPositivo(barberoId) ||
        tieneServicio === tienePaquete ||
        (tieneServicio && !esIdPositivo(servicioId)) ||
        (tienePaquete && !esIdPositivo(paqueteId))
    ) {
        return res.status(400).json({ error: 'Los datos para consultar disponibilidad no son válidos' });
    }

    try {
        const [barberos] = await db.query(
            `SELECT id FROM barberos WHERE id = ? AND estado = 'Activo'`,
            [barberoId]
        );
        if (barberos.length === 0) {
            return res.status(404).json({ error: 'No se encontró un barbero activo con ese identificador' });
        }

        const catalogo = await obtenerCatalogoSeleccionado(
            db,
            tieneServicio ? servicioId : null,
            tienePaquete ? paqueteId : null
        );
        if (!catalogo) {
            return res.status(404).json({ error: 'No se encontró un servicio o paquete activo con ese identificador' });
        }
        if (!catalogo.duracionMinutos) {
            return res.status(400).json({ error: 'La duración del servicio o paquete no tiene un formato válido' });
        }

        const citasOcupadas = await obtenerCitasOcupadas(db, fecha, barberoId);
        res.json({
            duracionMinutos: catalogo.duracionMinutos,
            horarios: obtenerHorariosDisponibles(fecha, catalogo.duracionMinutos, citasOcupadas),
        });
    } catch (error) {
        console.error('Error al consultar disponibilidad:', error.message);
        res.status(500).json({ error: 'No se pudo consultar la disponibilidad de citas' });
    }
};

const crearCita = async (req, res) => {
    const cita = req.body || {};
    const servicioId = cita.servicioId == null ? null : cita.servicioId;
    const paqueteId = cita.paqueteId == null ? null : cita.paqueteId;

    if (
        typeof cita.cliente !== 'string' ||
        !cita.cliente.trim() ||
        cita.cliente.trim().length > 100 ||
        (cita.contacto != null &&
            (typeof cita.contacto !== 'string' || cita.contacto.trim().length > 150)) ||
        !validarFechaISO(cita.fecha) ||
        convertirHoraAMinutos(cita.hora) === null ||
        !esIdPositivo(cita.barberoId) ||
        (servicioId == null) === (paqueteId == null) ||
        (servicioId != null && !esIdPositivo(servicioId)) ||
        (paqueteId != null && !esIdPositivo(paqueteId)) ||
        (cita.metodoPago != null && !metodosValidos.includes(cita.metodoPago))
    ) {
        return res.status(400).json({ error: 'Los datos de la nueva cita no son válidos' });
    }

    let conexion;
    let transaccionIniciada = false;
    try {
        conexion = await db.getConnection();
        await conexion.beginTransaction();
        transaccionIniciada = true;

        const [barberos] = await conexion.query(
            `SELECT id, nombre FROM barberos
             WHERE id = ? AND estado = 'Activo'
             FOR UPDATE`,
            [cita.barberoId]
        );
        if (barberos.length === 0) {
            await conexion.rollback();
            transaccionIniciada = false;
            return res.status(404).json({ error: 'El barbero seleccionado no está disponible' });
        }

        const catalogo = await obtenerCatalogoSeleccionado(conexion, servicioId, paqueteId);
        if (!catalogo) {
            await conexion.rollback();
            transaccionIniciada = false;
            return res.status(404).json({ error: 'El servicio o paquete seleccionado ya no está disponible' });
        }
        if (!catalogo.duracionMinutos) {
            await conexion.rollback();
            transaccionIniciada = false;
            return res.status(400).json({ error: 'La duración del servicio o paquete no tiene un formato válido' });
        }

        const citasOcupadas = await obtenerCitasOcupadas(conexion, cita.fecha, cita.barberoId);
        const horarios = obtenerHorariosDisponibles(
            cita.fecha,
            catalogo.duracionMinutos,
            citasOcupadas
        );
        if (!horarios.includes(cita.hora)) {
            await conexion.rollback();
            transaccionIniciada = false;
            return res.status(409).json({ error: 'Ese horario ya no está disponible; selecciona otro' });
        }

        const [estados] = await conexion.query(
            `SELECT id FROM estados_cita WHERE nombre_estado = 'Pendiente' ORDER BY id LIMIT 1`
        );
        if (estados.length === 0) {
            throw new Error('No existe el estado "Pendiente" en la base de datos');
        }

        const id = crypto.randomBytes(5).toString('hex').toUpperCase();
        const hora = `${cita.hora} h`;
       await conexion.query(
    `INSERT INTO citas
    (id, cliente, contacto, servicio_id, paquete_id,
     barbero_id, fecha, hora, duracion_minutos,
     estado_id, precio_total, metodo_pago, pagado,
     cliente_id)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
        id,
        cita.cliente.trim(),
        req.cliente
            ? req.cliente.telefono
            : cita.contacto?.trim() || null,
        catalogo.servicioId,
        catalogo.paqueteId,
        cita.barberoId,
        cita.fecha,
        hora,
        catalogo.duracionMinutos,
        estados[0].id,
        catalogo.precio,
        cita.metodoPago || null,
        Boolean(cita.metodoPago),
        req.cliente?.id || null
    ]
);

        await conexion.commit();
        transaccionIniciada = false;
        const [anio, mes, dia] = cita.fecha.split('-');
        res.status(201).json({
            id,
            cliente: cita.cliente.trim(),
            contacto: cita.contacto?.trim() || undefined,
            servicioOpaquete: catalogo.nombre,
            barberoAsignado: barberos[0].nombre,
            fecha: `${dia}/${mes}/${anio}`,
            hora,
            estado: 'Pendiente',
            precioTotal: catalogo.precio,
            pagado: Boolean(cita.metodoPago),
            metodoPago: cita.metodoPago || undefined,
        });
    } catch (error) {
        if (conexion && transaccionIniciada) await conexion.rollback();
        console.error('Error al crear cita:', error.message);
        res.status(500).json({ error: 'No se pudo registrar la cita en la base de datos' });
    } finally {
        if (conexion) conexion.release();
    }
};

const reservarCita = async (req, res) => {
    const cita = req.body || {};
    if (cita.metodoPago != null || cita.pagado != null) {
        return res.status(400).json({
            error: 'Las reservas públicas no pueden registrar pagos',
        });
    }

    return crearCita(req, res);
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
const obtenerMisCitas = async (req, res) => {
    try {
        const [rows] = await db.execute(
            `SELECT
                c.id,
                c.cliente,
                COALESCE(
                    s.nombre_servicio,
                    p.nombre_paquete
                ) AS servicioOpaquete,
                b.nombre AS barberoAsignado,
                DATE_FORMAT(c.fecha, '%Y-%m-%d') AS fecha,
                c.hora,
                c.duracion_minutos AS duracionMinutos,
                e.nombre_estado AS estado,
                c.precio_total AS precioTotal
            FROM citas c
            LEFT JOIN servicios s ON s.id = c.servicio_id
            LEFT JOIN paquetes p ON p.id = c.paquete_id
            LEFT JOIN barberos b ON b.id = c.barbero_id
            LEFT JOIN estados_cita e ON e.id = c.estado_id
            WHERE c.cliente_id = ?
            ORDER BY c.fecha DESC, c.hora DESC`,
            [req.cliente.id]
        );

        res.json(rows);

    } catch (error) {
        res.status(500).json({
            error: 'No se pudieron cargar tus citas'
        });
    }
};

const obtenerEstadoMiCita = async (req, res) => {
    try {
        const [rows] = await db.execute(
            `SELECT c.id, e.nombre_estado AS estado
             FROM citas c
             LEFT JOIN estados_cita e ON e.id = c.estado_id
             WHERE c.id = ? AND c.cliente_id = ?`,
            [req.params.id, req.cliente.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ error: 'No se encontró la cita' });
        }

        res.json(rows[0]);
    } catch (error) {
        console.error('Error al consultar el estado de la cita:', error.message);
        res.status(500).json({ error: 'No se pudo consultar el estado de la cita' });
    }
};

const cancelarMiCita = async (req, res) => {
    try {
        const { id } = req.params;

        const [resultado] = await db.execute(
            `UPDATE citas c
             JOIN estados_cita actual
                ON actual.id = c.estado_id
             SET c.estado_id = (
                 SELECT id FROM estados_cita
                 WHERE nombre_estado = 'Cancelada'
                 ORDER BY id LIMIT 1
             )
             WHERE c.id = ?
             AND c.cliente_id = ?
             AND actual.nombre_estado IN ('Confirmada', 'Pendiente')
             AND c.pagado = 0
             AND TIMESTAMP(
                 c.fecha,
                 STR_TO_DATE(LEFT(c.hora, 5), '%H:%i')
             ) > NOW()`,
            [id, req.cliente.id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(409).json({
                error: 'Esta cita no se puede cancelar'
            });
        }

        res.json({
            mensaje: 'Cita cancelada correctamente'
        });

    } catch (error) {
        res.status(500).json({
            error: 'No se pudo cancelar la cita'
        });
    }
};
module.exports = {
    obtenerCitas,
    obtenerDisponibilidad,
    obtenerMisCitas,
    obtenerEstadoMiCita,
    crearCita,
    reservarCita,
    actualizarCita,
    cancelarMiCita,
};
