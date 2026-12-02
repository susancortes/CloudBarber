import React, { useState } from 'react';
import type { Barbero, PublicacionCorte } from '../../types';
import { obtenerUrlImagen, subirImagenLocal } from '../../services/api';
import { SelectorImagenLocal } from '../common/SelectorImagenLocal';

interface TarjetaBarberoProps {
  barbero: Barbero;
  onEditar: (barbero: Barbero) => void;
  onCambiarEstado: (id: string) => void;
  onAgregarCorte: (idBarbero: string, publicacion: Omit<PublicacionCorte, 'id'>) => Promise<void> | void;
  onActualizarCorte: (
    idBarbero: string,
    idPublicacion: string,
    publicacion: Omit<PublicacionCorte, 'id' | 'fecha'>,
  ) => Promise<void> | void;
  onEliminarCorte: (
    idBarbero: string,
    idPublicacion: string,
  ) => Promise<void> | void;
}

export const TarjetaBarbero: React.FC<TarjetaBarberoProps> = ({
  barbero,
  onEditar,
  onCambiarEstado,
  onAgregarCorte,
  onActualizarCorte,
  onEliminarCorte,
}) => {
  const [modalCorteAbierto, setModalCorteAbierto] = useState(false);
  const [publicacionAEditar, setPublicacionAEditar] = useState<PublicacionCorte | null>(null);
  const [publicacionAEliminar, setPublicacionAEliminar] = useState<PublicacionCorte | null>(null);
  const [tituloCorte, setTituloCorte] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [fotoAntes, setFotoAntes] = useState('');
  const [fotoDespues, setFotoDespues] = useState('');
  const [archivoFotoAntes, setArchivoFotoAntes] = useState<File | null>(null);
  const [archivoFotoDespues, setArchivoFotoDespues] = useState<File | null>(null);
  const [errorPublicacion, setErrorPublicacion] = useState<string | null>(null);
  const [guardandoPublicacion, setGuardandoPublicacion] = useState(false);
  const [eliminandoId, setEliminandoId] = useState<string | null>(null);

  const activo = barbero.estado === 'Activo';

  const abrirFormularioNuevaPublicacion = () => {
    setPublicacionAEditar(null);
    setTituloCorte('');
    setDescripcion('');
    setFotoAntes('');
    setFotoDespues('');
    setArchivoFotoAntes(null);
    setArchivoFotoDespues(null);
    setErrorPublicacion(null);
    setModalCorteAbierto(true);
  };

  const abrirFormularioEdicion = (publicacion: PublicacionCorte) => {
    setPublicacionAEditar(publicacion);
    setTituloCorte(publicacion.tituloCorte);
    setDescripcion(publicacion.descripcion);
    setFotoAntes(publicacion.fotoAntes ?? '');
    setFotoDespues(publicacion.fotoDespues);
    setArchivoFotoAntes(null);
    setArchivoFotoDespues(null);
    setErrorPublicacion(null);
    setModalCorteAbierto(true);
  };

  const solicitarEliminarPublicacion = (publicacion: PublicacionCorte) => {
    setErrorPublicacion(null);
    setPublicacionAEliminar(publicacion);
  };

  const confirmarEliminarPublicacion = async () => {
    if (!publicacionAEliminar) return;

    const idObjetivo = publicacionAEliminar.id;
    setEliminandoId(idObjetivo);
    setErrorPublicacion(null);
    try {
      await onEliminarCorte(barbero.id, idObjetivo);
      setPublicacionAEliminar(null);
    } catch (error) {
      setErrorPublicacion(
        error instanceof Error ? error.message : 'No se pudo eliminar la publicación.'
      );
    } finally {
      setEliminandoId(null);
    }
  };

  const handleSubmitCorte = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!fotoDespues && !archivoFotoDespues) || !tituloCorte.trim()) return;

    setGuardandoPublicacion(true);
    setErrorPublicacion(null);
    try {
      const datosPublicacion = {
        tituloCorte: tituloCorte.trim(),
        descripcion: descripcion.trim(),
        fotoAntes: archivoFotoAntes ? await subirImagenLocal(archivoFotoAntes) : fotoAntes,
        fotoDespues: archivoFotoDespues ? await subirImagenLocal(archivoFotoDespues) : fotoDespues,
      };

      if (publicacionAEditar) {
        await onActualizarCorte(barbero.id, publicacionAEditar.id, datosPublicacion);
      } else {
        await onAgregarCorte(barbero.id, datosPublicacion);
      }

      setTituloCorte('');
      setDescripcion('');
      setFotoAntes('');
      setFotoDespues('');
      setArchivoFotoAntes(null);
      setArchivoFotoDespues(null);
      setPublicacionAEditar(null);
      setModalCorteAbierto(false);
    } catch (error) {
      setErrorPublicacion(
        error instanceof Error ? error.message : 'No se pudo guardar la publicación.'
      );
    } finally {
      setGuardandoPublicacion(false);
    }
  };

  return (
    <div className={`relative flex flex-col gap-5 overflow-hidden rounded-2xl border bg-[linear-gradient(135deg,#272F4A_0%,#161B2C_42%)] p-4 shadow-xl transition-all sm:p-5 xl:flex-row xl:p-6 ${activo ? 'border-[#272F4A]' : 'border-[#272F4A]/50 opacity-70'}`}>
      <div className="flex flex-col gap-4 rounded-xl border border-[#272F4A]/70 bg-[#161B2C]/60 p-4 xl:w-64 xl:shrink-0">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 border-[#D9D9D9]/30 bg-[#272F4A] text-3xl shadow-lg shadow-black/20">
            {barbero.fotoPerfil ? (
              <img src={obtenerUrlImagen(barbero.fotoPerfil)} alt={barbero.nombre} className="h-full w-full object-cover" />
            ) : (
              '✂️'
            )}
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#D9D9D9]">{barbero.nombre}</h3>
            <p className="text-xs font-medium text-[#D9D9D9]/65">{barbero.rol}</p>
            <span className={`mt-2 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${activo ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400' : 'border-[#272F4A] bg-[#272F4A]/50 text-[#D9D9D9]/60'}`}>
              <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${activo ? 'bg-emerald-400' : 'bg-[#D9D9D9]/40'}`} />
              {barbero.estado}
            </span>
          </div>
        </div>

        <button
          onClick={abrirFormularioNuevaPublicacion}
          className="mt-auto flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#D9D9D9] py-2.5 text-xs font-bold text-[#161B2C] shadow-md shadow-black/15 transition hover:bg-[#D9D9D9]/85 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9D9D9]"
        >
          <span>📸 + Subir Antes / Después</span>
        </button>

        <div className="mt-auto flex w-full flex-col gap-2 border-t border-[#272F4A]/70 pt-4">
          <button
            onClick={() => onEditar(barbero)}
            className="w-full rounded-lg border border-[#272F4A] bg-[#272F4A]/35 px-2.5 py-2 text-xs font-medium text-[#D9D9D9]/80 transition-colors hover:bg-[#272F4A]"
          >
            ✏️ Editar
          </button>
          <button
            onClick={() => onCambiarEstado(barbero.id)}
            className="w-full rounded-lg border border-[#272F4A] bg-[#272F4A]/35 px-2.5 py-2 text-xs font-medium text-[#D9D9D9]/80 transition-colors hover:bg-[#272F4A]"
          >
            {activo ? 'Desactivar' : 'Activar'}
          </button>
        </div>
      </div>

      <div className="min-w-0 flex-1 xl:pl-1">
        <h4 className="mb-4 flex items-center gap-2 border-t border-[#272F4A]/70 pt-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#D9D9D9]/75 xl:border-t-0 xl:pt-0">
          Portafolio de trabajos
          <span className="rounded-full border border-[#272F4A] bg-[#272F4A]/50 px-2 py-0.5 text-[10px] tracking-normal text-[#D9D9D9]">
            {barbero.historialCortes.length}
          </span>
        </h4>

        {errorPublicacion && !modalCorteAbierto && !publicacionAEliminar && (
          <p role="alert" className="mb-3 text-xs text-red-400">
            {errorPublicacion}
          </p>
        )}

        {barbero.historialCortes.length === 0 ? (
          <div className="flex min-h-32 flex-col items-center justify-center rounded-xl border border-dashed border-[#272F4A] bg-[#161B2C]/35 px-4 py-6 text-center">
            <span aria-hidden="true" className="mb-2 text-2xl text-[#D9D9D9]/50">✂</span>
            <p className="text-xs text-[#D9D9D9]/55">Aún no hay trabajos en el portafolio.</p>
          </div>
        ) : (
          <div className="grid max-h-[34rem] grid-cols-1 gap-3 overflow-y-auto pr-1 sm:grid-cols-2 2xl:grid-cols-3">
            {barbero.historialCortes.map((pub) => {
              const estaEliminando = eliminandoId === pub.id;
              return (
                <div key={pub.id} className="rounded-xl border border-[#272F4A]/80 bg-[#161B2C]/75 p-3 shadow-md shadow-black/10 transition-colors hover:border-[#D9D9D9]/25">
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <div>
                      <h5 className="text-sm font-bold text-[#D9D9D9]">{pub.tituloCorte}</h5>
                      <span className="text-[10px] text-[#D9D9D9]/50">
                        {pub.fecha ? new Date(pub.fecha).toLocaleDateString() : 'Reciente'}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => abrirFormularioEdicion(pub)}
                        disabled={estaEliminando}
                        className="rounded-lg border border-[#272F4A] bg-[#272F4A]/35 px-2 py-1 text-[10px] font-medium text-[#D9D9D9]/80 transition-colors hover:bg-[#272F4A]/75 disabled:opacity-50"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => solicitarEliminarPublicacion(pub)}
                        disabled={estaEliminando}
                        className="rounded-lg border border-red-500/30 bg-red-500/10 px-2 py-1 text-[10px] font-medium text-red-300 transition-colors hover:bg-red-500/20 disabled:opacity-50"
                      >
                        {estaEliminando ? 'Eliminando…' : 'Eliminar'}
                      </button>
                    </div>
                  </div>
                  {pub.descripcion && (
                    <p className="mb-3 text-xs leading-relaxed text-[#D9D9D9]/65">{pub.descripcion}</p>
                  )}

                  {/* Contenedor de Fotos: Antes y Después */}
                  <div className="grid grid-cols-2 gap-2">
                    {pub.fotoAntes && (
                      <div className="relative group">
                        <span className="absolute top-1 left-1 z-10 rounded bg-[#161B2C]/90 px-1.5 py-0.5 text-[9px] font-medium text-[#D9D9D9]">Antes</span>
                        <img src={obtenerUrlImagen(pub.fotoAntes)} alt="Antes del corte" className="h-44 w-full rounded-lg border border-[#272F4A] object-cover" />
                      </div>
                    )}
                    <div className={`relative group ${!pub.fotoAntes ? 'col-span-2' : ''}`}>
                      <span className="absolute top-1 left-1 z-10 rounded bg-[#D9D9D9]/90 px-1.5 py-0.5 text-[9px] font-bold text-[#161B2C]">Después</span>
                      <img src={obtenerUrlImagen(pub.fotoDespues)} alt="Después del corte" className="h-44 w-full rounded-lg border border-[#272F4A] object-cover" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal interno para crear o editar una publicación */}
      {modalCorteAbierto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-[#272F4A] bg-[#161B2C] p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-[#D9D9D9]">
                {publicacionAEditar ? 'Editar publicación' : 'Nueva publicación (Antes / Después)'}
              </h3>
              <button onClick={() => setModalCorteAbierto(false)} className="text-[#D9D9D9]/60 hover:text-[#D9D9D9]">✕</button>
            </div>

            <form onSubmit={handleSubmitCorte} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs text-[#D9D9D9]/70">Nombre / Título del Corte *</label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  placeholder="Ej. Fade Bajo con Textura"
                  value={tituloCorte}
                  onChange={(e) => setTituloCorte(e.target.value)}
                  className="w-full rounded-xl border border-[#272F4A] bg-[#272F4A]/35 p-2.5 text-xs text-[#D9D9D9] focus:border-[#D9D9D9]/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-[#D9D9D9]/70">Descripción del trabajo</label>
                <textarea
                  placeholder="Detalles sobre las técnicas utilizadas..."
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                  className="h-16 w-full resize-none rounded-xl border border-[#272F4A] bg-[#272F4A]/35 p-2.5 text-xs text-[#D9D9D9] focus:border-[#D9D9D9]/60 focus:outline-none"
                />
              </div>

              <div>
                <SelectorImagenLocal
                  label="Subir imagen del ANTES (Opcional)"
                  archivo={archivoFotoAntes}
                  onChange={(archivo) => {
                    setArchivoFotoAntes(archivo);
                    if (archivo) setFotoAntes('');
                  }}
                  disabled={guardandoPublicacion}
                />
                <label className="mt-3 mb-1 block text-xs text-[#D9D9D9]/70">O ingresa una URL</label>
                <input
                  type="text"
                  placeholder="https://..."
                  value={fotoAntes}
                  onChange={(e) => {
                    setFotoAntes(e.target.value);
                    setArchivoFotoAntes(null);
                  }}
                  className="w-full rounded-xl border border-[#272F4A] bg-[#272F4A]/35 p-2.5 text-xs text-[#D9D9D9] focus:border-[#D9D9D9]/60 focus:outline-none"
                />
              </div>

              <div>
                <SelectorImagenLocal
                  label="Subir imagen del DESPUÉS *"
                  archivo={archivoFotoDespues}
                  onChange={(archivo) => {
                    setArchivoFotoDespues(archivo);
                    if (archivo) setFotoDespues('');
                  }}
                  disabled={guardandoPublicacion}
                />
                <label className="mt-3 mb-1 block text-xs text-[#D9D9D9]/70">O ingresa una URL *</label>
                <input
                  type="text"
                  placeholder="https://..."
                  value={fotoDespues}
                  required={!archivoFotoDespues}
                  onChange={(e) => {
                    setFotoDespues(e.target.value);
                    setArchivoFotoDespues(null);
                  }}
                  className="w-full rounded-xl border border-[#272F4A] bg-[#272F4A]/35 p-2.5 text-xs text-[#D9D9D9] focus:border-[#D9D9D9]/60 focus:outline-none"
                />
              </div>

              {errorPublicacion && (
                <p role="alert" className="text-xs text-red-400">
                  {errorPublicacion}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setModalCorteAbierto(false)}
                  className="rounded-xl border border-[#272F4A] bg-[#272F4A]/35 px-4 py-2 text-xs font-medium text-[#D9D9D9]/80 hover:bg-[#272F4A]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={guardandoPublicacion}
                  className="rounded-xl bg-[#D9D9D9] px-4 py-2 text-xs font-bold text-[#161B2C] shadow-lg transition-colors hover:bg-[#D9D9D9]/85"
                >
                  {guardandoPublicacion
                    ? 'Guardando…'
                    : publicacionAEditar
                      ? 'Guardar cambios'
                      : 'Publicar en Portafolio'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal interno para confirmar eliminación de publicación */}
      {publicacionAEliminar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-[#272F4A] bg-[#161B2C] p-6 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-bold text-[#D9D9D9]">Eliminar publicación</h3>
              <button
                type="button"
                disabled={eliminandoId === publicacionAEliminar.id}
                onClick={() => setPublicacionAEliminar(null)}
                className="text-[#D9D9D9]/60 hover:text-[#D9D9D9] disabled:opacity-50"
              >
                ✕
              </button>
            </div>

            <p className="text-xs leading-relaxed text-[#D9D9D9]/75">
              ¿Seguro que deseas eliminar{' '}
              <span className="font-semibold text-[#D9D9D9]">
                &ldquo;{publicacionAEliminar.tituloCorte}&rdquo;
              </span>{' '}
              del portafolio de <span className="font-semibold text-[#D9D9D9]">{barbero.nombre}</span>?
              Esta acción no se puede deshacer.
            </p>

            {errorPublicacion && (
              <p role="alert" className="mt-3 text-xs text-red-400">
                {errorPublicacion}
              </p>
            )}

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                disabled={eliminandoId === publicacionAEliminar.id}
                onClick={() => setPublicacionAEliminar(null)}
                className="rounded-xl border border-[#272F4A] bg-[#272F4A]/35 px-4 py-2 text-xs font-medium text-[#D9D9D9]/80 hover:bg-[#272F4A] disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={eliminandoId === publicacionAEliminar.id}
                onClick={confirmarEliminarPublicacion}
                className="rounded-xl border border-red-500/40 bg-red-500/20 px-4 py-2 text-xs font-bold text-red-200 transition-colors hover:bg-red-500/30 disabled:opacity-50"
              >
                {eliminandoId === publicacionAEliminar.id ? 'Eliminando…' : 'Sí, eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};