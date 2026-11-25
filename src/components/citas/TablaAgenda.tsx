import React from 'react';
import type { Cita } from '../../types';

interface PropsTablaAgenda {
  citas: Cita[];
  onVerDetalle: (cita: Cita) => void;
}

export const TablaAgenda: React.FC<PropsTablaAgenda> = ({ citas, onVerDetalle }) => {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#272F4A] bg-[#161B2C]/85 shadow-xl">
      <div className="flex items-center justify-between border-b border-[#272F4A] bg-[#272F4A]/20 px-6 py-4 text-xs text-[#D9D9D9]/55">
        <span className="font-semibold text-[#D9D9D9]/80">Reservas registradas</span>
        <span>{citas.length} citas encontradas</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#272F4A] bg-[#272F4A]/25 text-xs uppercase tracking-wider text-[#D9D9D9]/55">
              <th className="px-6 py-3 font-medium">ID</th>
              <th className="px-6 py-3 font-medium">Cliente</th>
              <th className="px-6 py-3 font-medium">Servicio</th>
              <th className="px-6 py-3 font-medium">Barbero</th>
              <th className="px-6 py-3 font-medium">Fecha/Hora</th>
              <th className="px-6 py-3 font-medium">Precio a pagar</th>
              <th className="px-6 py-3 font-medium">Estado</th>
              <th className="px-6 py-3 font-medium text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#272F4A]/60 text-sm">
            {citas.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-6 py-8 text-center text-[#D9D9D9]/50">
                  No se encontraron citas con los filtros seleccionados.
                </td>
              </tr>
            ) : (
              citas.map((cita) => (
                <tr key={cita.id} className="transition-colors hover:bg-[#272F4A]/20">
                  <td className="px-6 py-4 font-mono text-xs text-[#D9D9D9]/55">{cita.id}</td>
                  <td className="px-6 py-4 font-medium text-[#D9D9D9]">{cita.cliente}</td>
                  <td className="px-6 py-4 text-[#D9D9D9]/70">{cita.servicioOpaquete}</td>
                  <td className="px-6 py-4 text-[#D9D9D9]/70">{cita.barberoAsignado}</td>
                  <td className="px-6 py-4 text-[#D9D9D9]/70">
                    <p className="font-medium">{cita.fecha}</p>
                    <p className="text-xs text-[#D9D9D9]/45">{cita.hora}</p>
                  </td>
                  {/* Nueva Columna de Precio */}
                  <td className="px-6 py-4 font-bold text-[#D9D9D9]">
                    ${cita.precioTotal}.00 MXN
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${
                        cita.estado === 'Confirmada'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          : cita.estado === 'Realizada'
                          ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                          : cita.estado === 'Cancelada'
                          ? 'bg-red-500/10 text-red-400 border-red-500/20'
                          : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          cita.estado === 'Confirmada'
                            ? 'bg-emerald-400'
                            : cita.estado === 'Realizada'
                            ? 'bg-blue-400'
                            : cita.estado === 'Cancelada'
                            ? 'bg-red-400'
                            : 'bg-amber-400'
                        }`}
                      ></span>
                      {cita.estado}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => onVerDetalle(cita)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#272F4A] bg-[#272F4A]/35 text-[#D9D9D9]/75 shadow-sm transition-colors hover:bg-[#272F4A]/75 hover:text-[#D9D9D9]"
                      title="Ver detalle de reserva"
                    >
                      👁️
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};