import React, { useState } from 'react';
import { TarjetaBarbero } from '../components/barberos/TarjetaBarbero';
import { CabeceraPagina } from '../components/common/CabeceraPagina';
import { ModalBarbero } from '../components/barberos/ModalBarbero';
import type { Barbero, PublicacionCorte } from '../types';
import {
  API_BASE_URL,
  obtenerHeadersAutenticados,
  eliminarCorteBarbero,
} from '../services/api';

const obtenerBarberos = async (): Promise<Barbero[]> => {
  const response = await fetch(`${API_BASE_URL}/api/barberos/admin`, {
    headers: obtenerHeadersAutenticados(false),
  });
  if (!response.ok) {
    throw new Error(`Error al obtener barberos: ${response.status}`);
  }

  return response.json();
};

export const Barberos: React.FC = () => {
  const [barberos, setBarberos] = useState<Barbero[]>([]);
  const [errorEstado, setErrorEstado] = useState('');

  const [modalAbierto, setModalAbierto] = useState(false);
  const [barberoAEditar, setBarberoAEditar] = useState<Barbero | null>(null);

  React.useEffect(() => {
    let mounted = true;

    obtenerBarberos()
      .then((data) => {
        if (mounted) setBarberos(data);
      })
      .catch((error: unknown) => {
        console.error('Error al cargar barberos:', error);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const handleAbrirCrear = () => {
    setBarberoAEditar(null);
    setModalAbierto(true);
  };

  const handleAbrirEditar = (barbero: Barbero) => {
    setBarberoAEditar(barbero);
    setModalAbierto(true);
  };

  const handleGuardarBarbero = async (barb: Barbero) => {
    const response = await fetch(
      barberoAEditar
        ? `${API_BASE_URL}/api/barberos/${barb.id}`
        : `${API_BASE_URL}/api/barberos`,
      {
        method: barberoAEditar ? 'PUT' : 'POST',
        headers: obtenerHeadersAutenticados(),
        body: JSON.stringify(barb),
      }
    );

    if (!response.ok) {
      throw new Error(`No se pudo guardar el barbero (${response.status}).`);
    }

    const barberoGuardado = barberoAEditar
      ? barb
      : { ...barb, id: String((await response.json() as { id: string | number }).id) };

    setBarberos((prev) =>
      barberoAEditar
        ? prev.map((barbero) => (barbero.id === barb.id ? barberoGuardado : barbero))
        : [barberoGuardado, ...prev]
    );
  };

  const handleCambiarEstado = async (id: string) => {
    const barbero = barberos.find((item) => item.id === id);
    if (!barbero) return;

    const estado = barbero.estado === 'Activo' ? 'Inactivo' : 'Activo';
    setErrorEstado('');
    try {
      const response = await fetch(`${API_BASE_URL}/api/barberos/${id}/estado`, {
        method: 'PATCH',
        headers: obtenerHeadersAutenticados(),
        body: JSON.stringify({ estado }),
      });
      if (!response.ok) {
        throw new Error(`No se pudo actualizar el estado del barbero (${response.status}).`);
      }

      setBarberos((prev) =>
        prev.map((item) => (item.id === id ? { ...item, estado } : item))
      );
    } catch (error) {
      setErrorEstado(
        error instanceof Error ? error.message : 'No se pudo actualizar el estado del barbero.'
      );
    }
  };

  const handleAgregarCorte = async (
    idBarbero: string,
    publicacion: Omit<PublicacionCorte, 'id'>,
  ) => {
    const response = await fetch(`${API_BASE_URL}/api/barberos/${idBarbero}/cortes`, {
      method: 'POST',
      headers: obtenerHeadersAutenticados(),
      body: JSON.stringify({
        tituloCorte: publicacion.tituloCorte,
        descripcion: publicacion.descripcion,
        fotoAntes: publicacion.fotoAntes,
        fotoDespues: publicacion.fotoDespues,
      }),
    });

    if (!response.ok) {
      throw new Error(`No se pudo guardar la publicación (${response.status}).`);
    }

    const result: { id: string | number } = await response.json();
    setBarberos((prev) =>
      prev.map((barbero) =>
        barbero.id === idBarbero
          ? {
              ...barbero,
              historialCortes: [{ ...publicacion, id: String(result.id) }, ...barbero.historialCortes],
            }
          : barbero
      )
    );
  };

  const handleActualizarCorte = async (
    idBarbero: string,
    idPublicacion: string,
    publicacion: Omit<PublicacionCorte, 'id' | 'fecha'>,
  ) => {
    const response = await fetch(
      `${API_BASE_URL}/api/barberos/${idBarbero}/cortes/${idPublicacion}`,
      {
        method: 'PUT',
        headers: obtenerHeadersAutenticados(),
        body: JSON.stringify({
          tituloCorte: publicacion.tituloCorte,
          descripcion: publicacion.descripcion,
          fotoAntes: publicacion.fotoAntes,
          fotoDespues: publicacion.fotoDespues,
        }),
      },
    );

    if (!response.ok) {
      throw new Error(`No se pudo actualizar la publicación (${response.status}).`);
    }

    setBarberos((prev) =>
      prev.map((barbero) =>
        barbero.id === idBarbero
          ? {
              ...barbero,
              historialCortes: barbero.historialCortes.map((corte) =>
                corte.id === idPublicacion ? { ...corte, ...publicacion } : corte
              ),
            }
          : barbero
      )
    );
  };

  const handleEliminarCorte = async (
    idBarbero: string,
    idPublicacion: string,
  ) => {
    await eliminarCorteBarbero(idBarbero, idPublicacion);

    setBarberos((prev) =>
      prev.map((barbero) =>
        barbero.id === idBarbero
          ? {
              ...barbero,
              historialCortes: barbero.historialCortes.filter(
                (corte) => corte.id !== idPublicacion,
              ),
            }
          : barbero,
      ),
    );
  };

  const barberosOrdenados = [...barberos].sort((a, b) => {
    if (a.estado === 'Activo' && b.estado === 'Inactivo') return -1;
    if (a.estado === 'Inactivo' && b.estado === 'Activo') return 1;
    return 0;
  });

  const activosCount = barberos.filter((b) => b.estado === 'Activo').length;
  const inactivosCount = barberos.filter((b) => b.estado === 'Inactivo').length;

  return (
    <div className="space-y-6">
      <CabeceraPagina
        etiqueta="GESTIÓN DEL EQUIPO"
        titulo="Equipo de Barberos"
        descripcion="Administra los perfiles, la disponibilidad y el portafolio de tu equipo."
        icono="barberos"
        accion={
          <button
            onClick={handleAbrirCrear}
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-[#D9D9D9] px-4 py-3 text-sm font-bold text-[#161B2C] shadow-lg shadow-black/20 transition hover:bg-[#D9D9D9]/85 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9D9D9] sm:self-auto"
          >
            <span aria-hidden="true" className="text-lg leading-none">+</span>
            Añadir barbero
          </button>
        }
      />

      {errorEstado && (
        <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
          {errorEstado}
        </p>
      )}

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="flex items-center justify-between rounded-xl border border-[#272F4A]/80 bg-[#161B2C]/70 px-4 py-3">
          <span className="text-xs font-medium uppercase tracking-wider text-[#D9D9D9]/60">Equipo</span>
          <span className="text-2xl font-bold text-[#D9D9D9]">{barberos.length}</span>
        </div>
        <div className="flex items-center justify-between rounded-xl border border-[#272F4A]/80 bg-[#272F4A]/35 px-4 py-3">
          <span className="text-xs font-medium uppercase tracking-wider text-[#D9D9D9]/70">Activos</span>
          <span className="flex items-center gap-2 text-2xl font-bold text-emerald-400">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-emerald-400" />
            {activosCount}
          </span>
        </div>
        <div className="flex items-center justify-between rounded-xl border border-[#272F4A]/80 bg-[#161B2C]/70 px-4 py-3">
          <span className="text-xs font-medium uppercase tracking-wider text-[#D9D9D9]/60">Inactivos</span>
          <span className="text-2xl font-bold text-[#D9D9D9]/70">{inactivosCount}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5">
        {barberosOrdenados.map((barbero) => (
          <TarjetaBarbero
            key={barbero.id}
            barbero={barbero}
            onEditar={handleAbrirEditar}
            onCambiarEstado={handleCambiarEstado}
            onAgregarCorte={handleAgregarCorte}
            onActualizarCorte={handleActualizarCorte}
            onEliminarCorte={handleEliminarCorte}
          />
        ))}
      </div>

      {modalAbierto && (
        <ModalBarbero
          onClose={() => setModalAbierto(false)}
          onGuardar={handleGuardarBarbero}
          barberoAEditar={barberoAEditar}
        />
      )}
    </div>
  );
};