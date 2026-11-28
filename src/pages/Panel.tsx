import React, { useState } from 'react';
import { TarjetaMetrica } from '../components/panel/TarjetaMetrica';
import { CabeceraPagina } from '../components/common/CabeceraPagina';
import type { Cita } from '../types';

interface PropsPanel {
  citas: Cita[];
  irACitas: () => void;
}

export const Panel: React.FC<PropsPanel> = ({ citas, irACitas }) => {
  const [mostrarDetalleIngresos, setMostrarDetalleIngresos] = useState(false);

  const fechaActual = new Date();
  const fechaHoy = [
    String(fechaActual.getDate()).padStart(2, '0'),
    String(fechaActual.getMonth() + 1).padStart(2, '0'),
    fechaActual.getFullYear(),
  ].join('/');
  const fechaFormateada = new Intl.DateTimeFormat('es-MX', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(fechaActual);
  const fechaFormateadaCapitalizada =
    fechaFormateada.charAt(0).toLocaleUpperCase('es-MX') + fechaFormateada.slice(1);
  const citasHoy = citas.filter((c) => c.fecha === fechaHoy);
  const confirmadasHoy = citasHoy.filter((c) => c.estado === 'Confirmada').length;
  const realizadasHoy = citasHoy.filter((c) => c.estado === 'Realizada').length;
  const pendientesHoy = citasHoy.filter((c) => c.estado === 'Pendiente').length;

  const serviciosPagados = citasHoy.filter((c) => c.pagado);
  const ingresosDia = serviciosPagados.reduce((acc, curr) => acc + curr.precioTotal, 0);

  const ingresosPrevistos = citasHoy
    .filter((c) => c.estado !== 'Cancelada')
    .reduce((acc, curr) => acc + curr.precioTotal, 0);

  return (
    <div className="space-y-6">
      <CabeceraPagina
        etiqueta="VISTA GENERAL"
        titulo="Panel de Control"
        descripcion="Resumen de la actividad de tu barbería."
        icono="panel"
        accion={
          <span className="w-fit rounded-lg border border-[#D9D9D9]/15 bg-[#161B2C]/50 px-3 py-2 text-xs text-[#D9D9D9]/70">
            {fechaFormateadaCapitalizada}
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
          marcaAgua="citas"
        />
        <TarjetaMetrica
          titulo="Pendientes"
          valor={pendientesHoy}
          subtitulo="Reservas por confirmar"
          icono="⏱️"
          marcaAgua="reloj"
        />
        <TarjetaMetrica
          titulo="Ingresos del día"
          valor={`$${ingresosDia}.00 MXN`}
          subtitulo={`$${ingresosPrevistos}.00 MXN previstos en reservas`}
          icono="💳"
          marcaAgua="ingresos"
          onClick={() => setMostrarDetalleIngresos((mostrar) => !mostrar)}
          expanded={mostrarDetalleIngresos}
          controls="detalle-ingresos"
        />
      </div>

      {mostrarDetalleIngresos && (
        <section
          id="detalle-ingresos"
          aria-labelledby="titulo-detalle-ingresos"
          className="overflow-hidden rounded-2xl border border-[#272F4A] bg-[#161B2C]/80 shadow-lg"
        >
          <div className="flex flex-col gap-2 border-b border-[#272F4A] bg-[#272F4A]/20 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <h2 id="titulo-detalle-ingresos" className="text-sm font-semibold text-[#D9D9D9]">
                Detalle de ingresos
              </h2>
              <p className="text-xs text-[#D9D9D9]/55">
                {serviciosPagados.length} {serviciosPagados.length === 1 ? 'servicio pagado' : 'servicios pagados'} hoy
              </p>
            </div>
            <p className="text-sm font-bold text-emerald-400">${ingresosDia}.00 MXN</p>
          </div>

          {serviciosPagados.length === 0 ? (
            <p className="px-6 py-8 text-center text-sm text-[#D9D9D9]/55">
              Aún no hay servicios pagados hoy.
            </p>
          ) : (
            <ul className="divide-y divide-[#272F4A]/60">
              {serviciosPagados.map((cita) => (
                <li
                  key={cita.id}
                  className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#D9D9D9]">
                      {cita.servicioOpaquete}
                    </p>
                    <p className="mt-1 text-xs text-[#D9D9D9]/70">
                      <span className="font-medium text-[#D9D9D9]/55">Cliente:</span> {cita.cliente}
                    </p>
                    <p className="mt-1 text-xs text-[#D9D9D9]/70">
                      <span className="font-medium text-[#D9D9D9]/55">Barbero:</span> {cita.barberoAsignado}
                    </p>
                    <p className="mt-1 text-[11px] text-[#D9D9D9]/50">
                      {cita.hora} · Método de pago: {cita.metodoPago ?? 'No registrado'}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center justify-between gap-4 sm:flex-col sm:items-end sm:gap-1">
                    <span className="text-sm font-bold text-[#D9D9D9]">
                      ${cita.precioTotal}.00 MXN
                    </span>
                    <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-400">
                      Pagado
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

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
              {citasHoy.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-[#D9D9D9]/50">
                    No hay citas programadas para hoy.
                  </td>
                </tr>
              ) : citasHoy.map((cita) => (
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