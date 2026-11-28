import React, { useState } from 'react';
import { TablaAgenda } from '../components/citas/TablaAgenda';
import { ModalDetalleCita } from '../components/citas/DetalleCita';
import { CabeceraPagina } from '../components/common/CabeceraPagina';
import type { Cita } from '../types';

interface PropsCitas {
  citas: Cita[];
  onActualizarCita: (cita: Cita) => Promise<void>;
  citaIdInicial?: string | null;
}

const convertirFechaAISO = (fechaStr: string) => {
  const partes = fechaStr.split('/');
  if (partes.length === 3) {
    return `${partes[2]}-${partes[1]}-${partes[0]}`;
  }
  return '';
};

export const Citas: React.FC<PropsCitas> = ({
  citas,
  onActualizarCita,
  citaIdInicial,
}) => {
  const citaInicial = citaIdInicial
    ? citas.find((cita) => cita.id === citaIdInicial)
    : undefined;
  const [filtroFecha, setFiltroFecha] = useState(() =>
    citaInicial ? convertirFechaAISO(citaInicial.fecha) : '2026-10-17',
  );
  const [filtroBarbero, setFiltroBarbero] = useState('todos');
  const [filtroEstado, setFiltroEstado] = useState('todos');

  const [citaSeleccionada, setCitaSeleccionada] = useState<Cita | null>(
    () => citaInicial ?? null,
  );

  const citasFiltradas = citas.filter((cita) => {
    if (filtroFecha) {
      const fechaCitaISO = convertirFechaAISO(cita.fecha);
      if (fechaCitaISO !== filtroFecha) return false;
    }
    if (filtroBarbero !== 'todos') {
      const barberoMatch = cita.barberoAsignado.toLowerCase().includes(filtroBarbero.toLowerCase());
      if (!barberoMatch) return false;
    }
    if (filtroEstado !== 'todos') {
      if (cita.estado.toLowerCase() !== filtroEstado.toLowerCase()) return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <CabeceraPagina
        etiqueta="AGENDA"
        titulo="Gestión de Citas"
        descripcion="Consulta y administra las reservas de la barbería."
      />

      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#272F4A] bg-[#161B2C]/80 p-4 shadow-lg md:grid-cols-3 md:p-5">
        <div>
          <label className="mb-1 block text-xs text-[#D9D9D9]/65">Fecha</label>
          <input
            type="date"
            value={filtroFecha}
            onChange={(e) => setFiltroFecha(e.target.value)}
            className="w-full rounded-lg border border-[#272F4A] bg-[#272F4A]/35 p-2.5 text-sm text-[#D9D9D9] focus:border-[#D9D9D9]/60 focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-[#D9D9D9]/65">Barbero</label>
          <select
            value={filtroBarbero}
            onChange={(e) => setFiltroBarbero(e.target.value)}
            className="w-full rounded-lg border border-[#272F4A] bg-[#272F4A]/35 p-2.5 text-sm text-[#D9D9D9] focus:border-[#D9D9D9]/60 focus:outline-none"
          >
            <option value="todos">Todos los barberos</option>
            <option value="Carlos Ruiz">Carlos Ruiz</option>
            <option value="Diego Martín">Diego Martín</option>
            <option value="Luis Torres">Luis Torres</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs text-[#D9D9D9]/65">Estado</label>
          <select
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value)}
            className="w-full rounded-lg border border-[#272F4A] bg-[#272F4A]/35 p-2.5 text-sm text-[#D9D9D9] focus:border-[#D9D9D9]/60 focus:outline-none"
          >
            <option value="todos">Todos los estados</option>
            <option value="Confirmada">Confirmada</option>
            <option value="Pendiente">Pendiente</option>
            <option value="Realizada">Realizada</option>
            <option value="Cancelada">Cancelada</option>
          </select>
        </div>
      </div>

      <TablaAgenda citas={citasFiltradas} onVerDetalle={(cita) => setCitaSeleccionada(cita)} />

      {citaSeleccionada && (
        <ModalDetalleCita
          key={citaSeleccionada.id}
          cita={citaSeleccionada}
          onClose={() => setCitaSeleccionada(null)}
          onGuardar={onActualizarCita}
        />
      )}
    </div>
  );
};