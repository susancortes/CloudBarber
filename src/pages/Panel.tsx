import React from 'react';
import { TarjetaMetrica } from '../components/panel/TarjetaMetrica';
import { CabeceraPagina } from '../components/common/CabeceraPagina';
import type { Cita } from '../types';

interface PropsPanel {
  citas: Cita[];
  irACitas: () => void;
}

export const Panel: React.FC<PropsPanel> = ({ citas, irACitas }) => {
  // Filtrar citas del día (ej. 17/10/2026)
  const citasHoy = citas.filter((c) => c.fecha === '17/10/2026');
  const confirmadasHoy = citasHoy.filter((c) => c.estado === 'Confirmada').length;
  const realizadasHoy = citasHoy.filter((c) => c.estado === 'Realizada').length;
  const pendientesHoy = citasHoy.filter((c) => c.estado === 'Pendiente').length;

  // Calcular ingresos del día sumando las citas marcadas como 'Realizada' o pagadas
  const ingresosDia = citasHoy
    .filter((c) => c.estado === 'Realizada' || c.pagado)
    .reduce((acc, curr) => acc + curr.precioTotal, 0);

  const ingresosPrevistos = citasHoy
    .filter((c) => c.estado !== 'Cancelada')
    .reduce((acc, curr) => acc + curr.precioTotal, 0);

  return (
    <div className="space-y-6">
      <CabeceraPagina
        etiqueta="VISTA GENERAL"
        titulo="Panel de Control"
        descripcion="Resumen de la actividad de tu barbería."
        accion={
          <span className="w-fit rounded-lg border border-[#D9D9D9]/15 bg-[#161B2C]/50 px-3 py-2 text-xs text-[#D9D9D9]/70">
            Sábado, 17 de octubre de 2026
          </span>
        }
      />

      {/* Tarjetas de Métricas actualizadas */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <TarjetaMetrica
          titulo="Citas hoy"
          valor={citasHoy.length}
          subtitulo={`${confirmadasHoy} confirmadas · ${realizadasHoy} realizadas`}
          icono="📅"
        />
        <TarjetaMetrica
          titulo="Pendientes"
          valor={pendientesHoy}
          subtitulo="Reservas por confirmar"
          icono="⏱️"
        />
        <TarjetaMetrica
          titulo="Ingresos del día"
          valor={`$${ingresosDia}.00 MXN`}
          subtitulo={`$${ingresosPrevistos}.00 MXN previstos en reservas`}
          icono="💳"
        />
      </div>

      {/* Sección Agenda del Día (Sin checkboxes molestos) */}
      <div className="overflow-hidden rounded-2xl border border-[#272F4A] bg-[#161B2C]/80 shadow-xl">
        <div className="flex flex-col gap-3 border-b border-[#272F4A] bg-[#272F4A]/25 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 className="text-lg font-semibold text-[#D9D9D9]">Agenda del día</h2>
            <p className="text-xs text-[#D9D9D9]/60">Próximas citas - {citasHoy.length} reservas programadas</p>
          </div>
          <button
            onClick={irACitas}
            className="rounded-lg border border-[#272F4A] bg-[#272F4A]/60 px-3.5 py-2 text-xs font-semibold text-[#D9D9D9] shadow-sm transition-colors hover:bg-[#272F4A]"
          >
            Ver todas las citas →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#272F4A] bg-[#161B2C]/70 text-xs uppercase tracking-wider text-[#D9D9D9]/55">
                <th className="px-6 py-3 font-medium">Hora</th>
                <th className="px-6 py-3 font-medium">Cliente / Servicio</th>
                <th className="px-6 py-3 font-medium">Barbero Asignado</th>
                <th className="px-6 py-3 font-medium">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#272F4A]/60 text-sm">
              {citasHoy.map((cita) => (
                <tr key={cita.id} className="transition-colors hover:bg-[#272F4A]/20">
                  <td className="px-6 py-4 font-semibold text-[#D9D9D9]">{cita.hora}</td>
                  <td className="px-6 py-4">
                    <p className="font-medium text-[#D9D9D9]">{cita.cliente}</p>
                    <p className="text-xs text-[#D9D9D9]/55">{cita.servicioOpaquete}</p>
                  </td>
                  {/* Columna de Barbero limpia sin checkboxes */}
                  <td className="px-6 py-4 font-medium text-[#D9D9D9]/75">
                    {cita.barberoAsignado}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${
                        cita.estado === 'Confirmada'
                          ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400'
                          : cita.estado === 'Realizada'
                          ? 'border-blue-500/20 bg-blue-500/10 text-blue-400'
                          : cita.estado === 'Cancelada'
                          ? 'border-red-500/20 bg-red-500/10 text-red-400'
                          : 'border-amber-500/20 bg-amber-500/10 text-amber-400'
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
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};