import React, { useState } from 'react';
import type { Cita, EstadoCita, MetodoPago } from '../../types';

interface PropsModal {
  cita: Cita;
  onClose: () => void;
  onGuardar: (citaActualizada: Cita) => Promise<void>;
}

export const ModalDetalleCita: React.FC<PropsModal> = ({ cita, onClose, onGuardar }) => {
  const [metodoPago, setMetodoPago] = useState<MetodoPago | ''>(cita.metodoPago ?? '');
  const [estado, setEstado] = useState<EstadoCita>(cita.estado);
  const [guardando, setGuardando] = useState(false);
  const [errorGuardar, setErrorGuardar] = useState('');

  const handleGuardarCambios = async (nuevoEstado?: EstadoCita) => {
    const estadoFinal = nuevoEstado || estado;
    const actualizada: Cita = {
      ...cita,
      estado: estadoFinal,
      metodoPago: metodoPago || undefined,
      pagado:
        cita.pagado ||
        estadoFinal === 'Realizada' ||
        (estadoFinal !== 'Cancelada' && metodoPago !== ''),
    };

    setGuardando(true);
    setErrorGuardar('');
    try {
      await onGuardar(actualizada);
      onClose();
    } catch (error) {
      setErrorGuardar(
        error instanceof Error ? error.message : 'No se pudo guardar la cita.',
      );
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#272F4A] bg-[#161B2C] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#272F4A] bg-[linear-gradient(115deg,#272F4A_0%,#161B2C_100%)] px-6 py-4">
          <div>
            <h3 className="text-lg font-bold text-[#D9D9D9]">Detalles de Reserva</h3>
            <p className="text-xs text-[#D9D9D9]/55">Reserva {cita.id} · {cita.fecha} - {cita.hora}</p>
          </div>
          <button onClick={onClose} className="text-xl text-[#D9D9D9]/60 hover:text-[#D9D9D9]">✕</button>
        </div>

        <div className="p-6 space-y-5 text-sm">
          {/* Selector de Estado */}
          <div>
            <label className="mb-1 block text-xs text-[#D9D9D9]/65">Estado de la reserva</label>
            <select
              value={estado}
              onChange={(e) => setEstado(e.target.value as EstadoCita)}
              className="w-full rounded-lg border border-[#272F4A] bg-[#272F4A]/35 p-2.5 text-[#D9D9D9] focus:border-[#D9D9D9]/60 focus:outline-none"
            >
              <option value="Pendiente">Pendiente</option>
              <option value="Confirmada">Confirmada</option>
              <option value="Realizada">Realizada</option>
              <option value="Cancelada">Cancelada</option>
            </select>
          </div>

          <div>
            <p className="text-xs text-[#D9D9D9]/55">Nombre del Cliente</p>
            <p className="text-base font-semibold text-[#D9D9D9]">{cita.cliente}</p>
            {cita.contacto && <p className="mt-1 text-xs text-[#D9D9D9]/55">{cita.contacto}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-[#D9D9D9]/55">Detalles del Servicio</p>
              <p className="font-medium text-[#D9D9D9]/85">{cita.servicioOpaquete}</p>
            </div>
            <div>
              <p className="text-xs text-[#D9D9D9]/55">Barbero</p>
              <p className="font-medium text-[#D9D9D9]/85">{cita.barberoAsignado}</p>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-[#272F4A] bg-[#272F4A]/35 p-4">
            <span className="font-medium text-[#D9D9D9]/70">Precio Total</span>
            <span className="text-2xl font-bold text-[#D9D9D9]">${cita.precioTotal}.00 MXN</span>
          </div>

          <div>
            <p className="mb-2 text-xs text-[#D9D9D9]/55">Método de pago</p>
            <div className="flex gap-4">
              {(['Efectivo', 'Tarjeta', 'Transferencia'] as MetodoPago[]).map((metodo) => (
                <label key={metodo} className="flex cursor-pointer items-center gap-2 text-[#D9D9D9]/75">
                  <input
                    type="radio"
                    name="metodoPago"
                    value={metodo}
                    checked={metodoPago === metodo}
                    onChange={() => setMetodoPago(metodo)}
                    className="rounded border-[#272F4A] bg-[#272F4A] accent-[#D9D9D9] focus:ring-0"
                  />
                  <span>{metodo}</span>
                </label>
              ))}
            </div>
            <p className="mt-2 text-[11px] text-[#D9D9D9]/50">
              Al elegir un método y guardar, la cita quedará registrada como pagada.
            </p>
          </div>

          {errorGuardar && (
            <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
              {errorGuardar}
            </p>
          )}
        </div>

        <div className="flex justify-between border-t border-[#272F4A] bg-[#272F4A]/20 px-6 py-4">
          <button
            type="button"
            disabled={guardando}
            onClick={() => void handleGuardarCambios('Cancelada')}
            className="rounded-lg border border-red-500/30 px-4 py-2 text-sm font-medium text-red-400 hover:bg-red-500/10"
          >
            Cancelar cita
          </button>
          <div className="flex gap-3">
            <button
              type="button"
              disabled={guardando}
              onClick={onClose}
              className="rounded-lg border border-[#272F4A] px-4 py-2 text-sm font-medium text-[#D9D9D9]/75 hover:bg-[#272F4A]/50"
            >
              Cerrar
            </button>
            <button
              type="button"
              disabled={guardando}
              onClick={() => void handleGuardarCambios()}
              className="rounded-lg bg-[#D9D9D9] px-4 py-2 text-sm font-bold text-[#161B2C] hover:bg-[#D9D9D9]/85 disabled:cursor-wait disabled:opacity-60"
            >
              {guardando ? 'Guardando...' : 'Guardar cambios'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};