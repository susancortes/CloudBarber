import React, { useState } from 'react';
import type { Barbero } from '../../types';
import { subirImagenLocal } from '../../services/api';
import { SelectorImagenLocal } from '../common/SelectorImagenLocal';

const rolesBarbero = ['Barbero junior', 'Barbero', 'Barbero sénior'] as const;

interface PropsModalBarbero {
  onClose: () => void;
  onGuardar: (barbero: Barbero) => Promise<void> | void;
  barberoAEditar?: Barbero | null;
}

export const ModalBarbero: React.FC<PropsModalBarbero> = ({
  onClose,
  onGuardar,
  barberoAEditar,
}) => {
  const [nombre, setNombre] = useState(barberoAEditar?.nombre ?? '');
  const [rol, setRol] = useState(barberoAEditar?.rol ?? 'Barbero');
  const [fotoPerfil, setFotoPerfil] = useState(barberoAEditar?.fotoPerfil ?? '');
  const [archivoFotoPerfil, setArchivoFotoPerfil] = useState<File | null>(null);
  const [errorGuardar, setErrorGuardar] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim()) return;

    const barberoData: Barbero = {
      id: barberoAEditar ? barberoAEditar.id : Date.now().toString(),
      nombre,
      rol,
      fotoPerfil: archivoFotoPerfil ? await subirImagenLocal(archivoFotoPerfil) : fotoPerfil,
      estado: barberoAEditar ? barberoAEditar.estado : 'Activo',
      historialCortes: barberoAEditar ? barberoAEditar.historialCortes : [],
    };

    setGuardando(true);
    setErrorGuardar(null);
    try {
      await onGuardar(barberoData);
      onClose();
    } catch (error) {
      setErrorGuardar(error instanceof Error ? error.message : 'No se pudo guardar el barbero.');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="w-full max-w-md overflow-hidden rounded-xl border border-[#272F4A] bg-[#161B2C] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#272F4A] bg-[linear-gradient(115deg,#272F4A_0%,#161B2C_100%)] px-6 py-4">
          <h3 className="text-lg font-bold text-[#D9D9D9]">
            {barberoAEditar ? 'Editar Barbero' : 'Añadir Nuevo Barbero'}
          </h3>
          <button onClick={onClose} className="text-xl text-[#D9D9D9]/60 hover:text-[#D9D9D9]">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6 text-sm">
          <div>
            <label className="mb-1 block text-xs text-[#D9D9D9]/70">Nombre completo</label>
            <input
              type="text"
              required
              placeholder="Ej. Carlos Ruiz"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="w-full rounded-lg border border-[#272F4A] bg-[#272F4A]/35 p-2.5 text-[#D9D9D9] focus:border-[#D9D9D9]/60 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-[#D9D9D9]/70">Rol / Puesto</label>
            <select
              value={rol}
              onChange={(e) => setRol(e.target.value)}
              className="w-full rounded-lg border border-[#272F4A] bg-[#272F4A]/35 p-2.5 text-[#D9D9D9] focus:border-[#D9D9D9]/60 focus:outline-none"
            >
              {rolesBarbero.map((opcion) => (
                <option key={opcion} value={opcion}>{opcion}</option>
              ))}
            </select>
          </div>

          <div>
            <SelectorImagenLocal
              label="Subir imagen de perfil (Opcional)"
              archivo={archivoFotoPerfil}
              onChange={(archivo) => {
                setArchivoFotoPerfil(archivo);
                if (archivo) setFotoPerfil('');
              }}
              disabled={guardando}
            />
            <label className="mt-3 mb-1 block text-xs text-[#D9D9D9]/70">O ingresa una URL</label>
            <input
              type="text"
              placeholder="https://..."
              value={fotoPerfil}
              onChange={(e) => {
                setFotoPerfil(e.target.value);
                setArchivoFotoPerfil(null);
              }}
              className="w-full rounded-lg border border-[#272F4A] bg-[#272F4A]/35 p-2.5 text-[#D9D9D9] focus:border-[#D9D9D9]/60 focus:outline-none"
            />
          </div>

          {errorGuardar && (
            <p role="alert" className="text-sm text-red-400">
              {errorGuardar}
            </p>
          )}

          <div className="flex justify-end gap-3 border-t border-[#272F4A] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#272F4A] px-4 py-2 font-medium text-[#D9D9D9]/80 hover:bg-[#272F4A]/60"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={guardando}
              className="rounded-lg bg-[#D9D9D9] px-4 py-2 font-semibold text-[#161B2C] hover:bg-[#D9D9D9]/85"
            >
              {guardando ? 'Guardando…' : 'Guardar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};