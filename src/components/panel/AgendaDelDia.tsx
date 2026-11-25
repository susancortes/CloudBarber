import React from 'react';
import type { Cita } from '../../types';

interface PropsAgenda {
  citas: Cita[];
  verTodasLasCitas: () => void;
}

export const AgendaDelDia: React.FC<PropsAgenda> = ({ citas, verTodasLasCitas }) => {
  return (
    <div className="mt-6 overflow-hidden rounded-2xl border border-[#272F4A] bg-[#161B2C]/85 shadow-xl">
      {/* Cabecera de la sección */}
      <div className="flex items-center justify-between border-b border-[#272F4A] bg-[#272F4A]/20 px-6 py-4">
        <div>
          <h2 className="text-lg font-semibold text-[#D9D9D9]">Agenda del día</h2>
          <p className="text-xs text-[#D9D9D9]/55">Próximas citas - {citas.length} reservas programadas</p>
        </div>
        <button
          onClick={verTodasLasCitas}
          className="flex items-center gap-1 text-sm font-medium text-[#D9D9D9]/70 transition-colors hover:text-[#D9D9D9]"
        >
          Ver todas las citas →
        </button>
      </div>

      {/* Tabla de la agenda */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#272F4A] text-xs uppercase tracking-wider text-[#D9D9D9]/55">
              <th className="px-6 py-3 font-medium">Hora</th>
              <th className="px-6 py-3 font-medium">Cliente / Servicio</th>
              <th className="px-6 py-3 font-medium">Barbero Asignado</th>
              <th className="px-6 py-3 font-medium">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#272F4A]/60 text-sm">
            {citas.map((cita) => (
              <tr key={cita.id} className="transition-colors hover:bg-[#272F4A]/20">
                <td className="px-6 py-4 font-semibold text-[#D9D9D9]">{cita.hora}</td>
                <td className="px-6 py-4">
                  <p className="font-medium text-[#D9D9D9]">{cita.cliente}</p>
                  <p className="text-xs text-[#D9D9D9]/55">{cita.servicioOpaquete}</p>
                </td>
                <td className="px-6 py-4 text-[#D9D9D9]/75">
                  <div className="flex items-center gap-2">
                    <input type="checkbox" readOnly checked={cita.estado === 'Confirmada'} className="rounded border-[#272F4A] bg-[#272F4A] accent-[#D9D9D9] focus:ring-0" />
                    <span>{cita.barberoAsignado}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${
                      cita.estado === 'Confirmada'
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                    }`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${cita.estado === 'Confirmada' ? 'bg-emerald-400' : 'bg-amber-400'}`}></span>
                    {cita.estado}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};