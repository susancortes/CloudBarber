import React, { useState } from 'react';
import { TablaAgenda } from '../components/citas/TablaAgenda';
import { ModalDetalleCita } from '../components/citas/DetalleCita';
import { ModalNuevaCita } from '../components/citas/ModalNuevaCita';
import { CabeceraPagina } from '../components/common/CabeceraPagina';
import type { Cita } from '../types';
import type { NuevaCita } from '../services/citasApi';

interface PropsCitas {
  citas: Cita[];
  onActualizarCita: (cita: Cita) => Promise<void>;
  onCrearCita: (cita: NuevaCita) => Promise<Cita>;
  citaIdInicial?: string | null;
}

const convertirFechaAISO = (fechaStr: string) => {
  const partes = fechaStr.split('/');
  if (partes.length === 3) {
    return `${partes[2]}-${partes[1]}-${partes[0]}`;
  }
  return '';
};

const obtenerFechaLocalISO = () => {
  const fecha = new Date();
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
};

export const Citas: React.FC<PropsCitas> = ({
  citas,
  onActualizarCita,
  onCrearCita,
  citaIdInicial,
}) => {
  const citaInicial = citaIdInicial
    ? citas.find((cita) => cita.id === citaIdInicial)
    : undefined;
  const [filtroFecha, setFiltroFecha] = useState(() =>
    citaInicial ? convertirFechaAISO(citaInicial.fecha) : obtenerFechaLocalISO(),
  );
  const [filtroBarbero, setFiltroBarbero] = useState('todos');
  const [filtroEstado, setFiltroEstado] = useState('todos');

  const [citaSeleccionada, setCitaSeleccionada] = useState<Cita | null>(
    () => citaInicial ?? null,
  );
  const [modalNuevaCitaAbierto, setModalNuevaCitaAbierto] = useState(false);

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
  const barberos = Array.from(new Set(citas.map((cita) => cita.barberoAsignado))).sort(
    (a, b) => a.localeCompare(b),
  );

  return (
    <div className="space-y-6">
      <CabeceraPagina
        etiqueta="AGENDA"
        titulo="Gestión de Citas"
        descripcion="Consulta y administra las reservas de la barbería."
        accion={
          <button
            type="button"
            onClick={() => setModalNuevaCitaAbierto(true)}
            className="rounded-lg bg-[#D9D9D9] px-4 py-2.5 text-sm font-bold text-[#161B2C] shadow-lg transition hover:bg-[#D9D9D9]/85"
          >
            + Agendar cita
          </button>
        }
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
            {barberos.map((barbero) => (
              <option key={barbero} value={barbero}>{barbero}</option>
            ))}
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

      {modalNuevaCitaAbierto && (
        <ModalNuevaCita
          onClose={() => setModalNuevaCitaAbierto(false)}
          onCrear={async (nuevaCita) => {
            const citaCreada = await onCrearCita(nuevaCita);
            setFiltroFecha(convertirFechaAISO(citaCreada.fecha));
            setFiltroBarbero('todos');
            setFiltroEstado('todos');
          }}
        />
      )}
    </div>
  );
};