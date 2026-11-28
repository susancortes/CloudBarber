import React, { useState } from 'react';
import type { Servicio } from '../../types';
import { subirImagenLocal } from '../../services/api';
import { SelectorImagenLocal } from '../common/SelectorImagenLocal';

interface PropsModalServicio {
  isOpen: boolean;
  onClose: () => void;
  onGuardar: (servicio: Servicio) => Promise<void> | void;
  servicioAEditar?: Servicio | null;
}

export const ModalServicio: React.FC<PropsModalServicio> = ({
  isOpen,
  ...props
}) => {
  if (!isOpen) return null;

  return <FormularioModalServicio key={props.servicioAEditar?.id ?? 'nuevo'} {...props} />;
};

type PropsFormularioModalServicio = Omit<PropsModalServicio, 'isOpen'>;

const FormularioModalServicio: React.FC<PropsFormularioModalServicio> = ({
  onClose,
  onGuardar,
  servicioAEditar,
}) => {
  const [nombreServicio, setNombreServicio] = useState(servicioAEditar?.nombreServicio ?? '');
  const [descripcion, setDescripcion] = useState(servicioAEditar?.descripcion ?? '');
  const [duracion, setDuracion] = useState(servicioAEditar?.duracion ?? '30 min');
  const [precio, setPrecio] = useState(servicioAEditar?.precio ?? 200);
  const [categoria, setCategoria] = useState<'Cabello' | 'Barba' | 'Facial'>(
    servicioAEditar?.categoria ?? 'Cabello'
  );
  const [foto, setFoto] = useState(servicioAEditar?.foto ?? '');
  const [archivoFoto, setArchivoFoto] = useState<File | null>(null);
  const [tieneOferta, setTieneOferta] = useState(servicioAEditar?.tieneOferta ?? false);
  const [precioOfertado, setPrecioOfertado] = useState(
    servicioAEditar?.precioOfertado ?? servicioAEditar?.precio ?? 150
  );
  const [errorGuardar, setErrorGuardar] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombreServicio.trim()) return;

    const servicioData: Servicio = {
      id: servicioAEditar ? servicioAEditar.id : Date.now().toString(),
      nombreServicio,
      descripcion,
      duracion,
      precio: Number(precio),
      tieneOferta,
      precioOfertado: tieneOferta ? Number(precioOfertado) : undefined,
      categoria,
      foto: archivoFoto ? await subirImagenLocal(archivoFoto, 'servicios') : foto,
      estado: servicioAEditar ? servicioAEditar.estado : 'Activo',
    };

    setGuardando(true);
    setErrorGuardar(null);
    try {
      await onGuardar(servicioData);
      onClose();
    } catch (error) {
      setErrorGuardar(error instanceof Error ? error.message : 'No se pudo guardar el servicio.');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#272F4A] bg-[#161B2C] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#272F4A] bg-[linear-gradient(115deg,#272F4A_0%,#161B2C_100%)] px-6 py-4">
          <h3 className="text-lg font-bold text-[#D9D9D9]">
            {servicioAEditar ? 'Editar Servicio' : 'Añadir Nuevo Servicio'}
          </h3>
          <button onClick={onClose} className="text-xl text-[#D9D9D9]/60 hover:text-[#D9D9D9]">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6 text-sm">
          <div>
            <label className="mb-1 block text-xs text-[#D9D9D9]/65">Nombre del servicio</label>
            <input
              type="text"
              required
              placeholder="Ej. Corte clásico"
              value={nombreServicio}
              onChange={(e) => setNombreServicio(e.target.value)}
              className="w-full rounded-lg border border-[#272F4A] bg-[#272F4A]/35 p-2.5 text-[#D9D9D9] focus:border-[#D9D9D9]/60 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-[#D9D9D9]/65">Categoría</label>
            <select
              value={categoria}
              onChange={(e) => setCategoria(e.target.value as 'Cabello' | 'Barba' | 'Facial')}
              className="w-full rounded-lg border border-[#272F4A] bg-[#272F4A]/35 p-2.5 text-[#D9D9D9] focus:border-[#D9D9D9]/60 focus:outline-none"
            >
              <option value="Cabello">Cabello</option>
              <option value="Barba">Barba</option>
              <option value="Facial">Facial / Tratamiento</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs text-[#D9D9D9]/65">Descripción</label>
            <textarea
              placeholder="Breve descripción del servicio..."
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              rows={2}
              className="w-full rounded-lg border border-[#272F4A] bg-[#272F4A]/35 p-2.5 text-[#D9D9D9] focus:border-[#D9D9D9]/60 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-xs text-[#D9D9D9]/65">Duración</label>
              <input
                type="text"
                placeholder="Ej. 30 min"
                value={duracion}
                onChange={(e) => setDuracion(e.target.value)}
                className="w-full rounded-lg border border-[#272F4A] bg-[#272F4A]/35 p-2.5 text-[#D9D9D9] focus:border-[#D9D9D9]/60 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#D9D9D9]/65">Precio ($ MXN)</label>
              <input
                type="number"
                required
                min="0"
                step="0.01"
                value={precio}
                onChange={(e) => setPrecio(Number(e.target.value))}
                className="w-full rounded-lg border border-[#272F4A] bg-[#272F4A]/35 p-2.5 text-[#D9D9D9] focus:border-[#D9D9D9]/60 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <SelectorImagenLocal
              label="Subir imagen (Opcional)"
              archivo={archivoFoto}
              onChange={(archivo) => {
                setArchivoFoto(archivo);
                if (archivo) setFoto('');
              }}
              disabled={guardando}
            />
            <label className="mt-3 mb-1 block text-xs text-[#D9D9D9]/65">O ingresa una URL</label>
            <input
              type="text"
              placeholder="https://..."
              value={foto}
              onChange={(e) => {
                setFoto(e.target.value);
                setArchivoFoto(null);
              }}
              className="w-full rounded-lg border border-[#272F4A] bg-[#272F4A]/35 p-2.5 text-[#D9D9D9] focus:border-[#D9D9D9]/60 focus:outline-none"
            />
          </div>

          <div className="space-y-3 rounded-xl border border-[#272F4A] bg-[#272F4A]/20 p-3">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={tieneOferta}
                onChange={(e) => setTieneOferta(e.target.checked)}
                className="rounded border-[#272F4A] bg-[#272F4A] accent-[#D9D9D9] focus:ring-0"
              />
              <span className="text-xs font-semibold text-[#D9D9D9]">¿Activar oferta para este servicio?</span>
            </label>

            {tieneOferta && (
              <div>
                <label className="mb-1 block text-xs text-[#D9D9D9]/65">Precio con oferta ($ MXN)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  max={precio}
                  required
                  value={precioOfertado}
                  onChange={(e) => setPrecioOfertado(Number(e.target.value))}
                  className="w-full rounded-lg border border-[#272F4A] bg-[#272F4A]/35 p-2.5 text-[#D9D9D9] focus:border-[#D9D9D9]/60 focus:outline-none"
                />
              </div>
            )}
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
              className="rounded-lg border border-[#272F4A] px-4 py-2 font-medium text-[#D9D9D9]/80 hover:bg-[#272F4A]/50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={guardando}
              className="rounded-lg bg-[#D9D9D9] px-4 py-2 font-bold text-[#161B2C] hover:bg-[#D9D9D9]/85"
            >
              {guardando ? 'Guardando…' : 'Guardar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};