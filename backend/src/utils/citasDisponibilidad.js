const INTERVALO_CITAS_MINUTOS = 30;
const CIERRE_MINUTOS = 20 * 60;

const convertirDuracionAMinutos = (duracion) => {
    if (typeof duracion !== 'string' && typeof duracion !== 'number') return null;

    const texto = String(duracion).trim();
    if (/^\d+$/.test(texto)) {
        const minutos = Number(texto);
        return minutos > 0 ? minutos : null;
    }

    const coincidencia = /^(?:(\d+)\s*(?:horas?|h))?\s*(?:(\d+)\s*(?:minutos?|mins|min|m))?$/i.exec(texto);
    if (!coincidencia || (!coincidencia[1] && !coincidencia[2])) return null;

    const minutos = Number(coincidencia[1] || 0) * 60 + Number(coincidencia[2] || 0);
    return minutos > 0 ? minutos : null;
};

const convertirHoraAMinutos = (hora) => {
    if (typeof hora !== 'string') return null;
    const coincidencia = /^([01]\d|2[0-3]):([0-5]\d)(?:\s*h)?$/i.exec(hora.trim());
    if (!coincidencia) return null;

    return Number(coincidencia[1]) * 60 + Number(coincidencia[2]);
};

const obtenerHorarioAtencion = (fecha) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return null;
    const fechaValidada = new Date(`${fecha}T00:00:00.000Z`);
    if (Number.isNaN(fechaValidada.getTime()) || fechaValidada.toISOString().slice(0, 10) !== fecha) {
        return null;
    }

    const dia = fechaValidada.getUTCDay();
    return {
        apertura: dia >= 1 && dia <= 5 ? 10 * 60 : 13 * 60,
        cierre: CIERRE_MINUTOS,
    };
};

const obtenerFechaLocalISO = (fecha) => {
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return `${anio}-${mes}-${dia}`;
};

const obtenerHorariosDisponibles = (fecha, duracionMinutos, citasOcupadas, ahora = new Date()) => {
    const horario = obtenerHorarioAtencion(fecha);
    if (!horario || !Number.isInteger(duracionMinutos) || duracionMinutos <= 0) return [];

    const citas = citasOcupadas.map((cita) => ({
        inicio: convertirHoraAMinutos(cita.hora),
        duracion: Number(cita.duracionMinutos),
    }));
    if (citas.some((cita) => cita.inicio === null || !Number.isInteger(cita.duracion) || cita.duracion <= 0)) {
        return [];
    }

    const minutosAhora = ahora.getHours() * 60 + ahora.getMinutes();
    const esHoy = fecha === obtenerFechaLocalISO(ahora);
    const horarios = [];

    for (
        let inicio = horario.apertura;
        inicio + duracionMinutos <= horario.cierre;
        inicio += INTERVALO_CITAS_MINUTOS
    ) {
        if (esHoy && inicio <= minutosAhora) continue;

        const fin = inicio + duracionMinutos;
        const tieneTraslape = citas.some((cita) => {
            const finCita = cita.inicio + cita.duracion;
            return inicio < finCita && fin > cita.inicio;
        });
        if (!tieneTraslape) {
            const hora = String(Math.floor(inicio / 60)).padStart(2, '0');
            const minuto = String(inicio % 60).padStart(2, '0');
            horarios.push(`${hora}:${minuto}`);
        }
    }

    return horarios;
};

module.exports = {
    convertirDuracionAMinutos,
    convertirHoraAMinutos,
    obtenerHorarioAtencion,
    obtenerHorariosDisponibles,
};
