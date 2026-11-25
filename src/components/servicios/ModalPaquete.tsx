import React, { useState } from 'react';
import type { Paquete } from '../../types';

interface PropsModalPaquete {
  onClose: () => void;
  onGuardar: (paquete: Paquete) => Promise<void> | void;
  paqueteAEditar?: Paquete | null;
}

export const ModalPaquete: React.FC<PropsModalPaquete> = ({
  onClose,
  onGuardar,
  paqueteAEditar,
}) => {
  const [nombrePaquete, setNombrePaquete] = useState(paqueteAEditar?.nombrePaquete ?? '');
  const [descripcion, setDescripcion] = useState(paqueteAEditar?.descripcion ?? '');
  const [serviciosIncluidosTexto, setServiciosIncluidosTexto] = useState(
    paqueteAEditar?.serviciosIncluidos.join(', ') ?? ''
  );
  const [duracionTotal, setDuracionTotal] = useState(paqueteAEditar?.duracionTotal ?? '60 min');
  const [precioRegular, setPrecioRegular] = useState(paqueteAEditar?.precioRegular ?? 400);
  const [tieneOferta, setTieneOferta] = useState(paqueteAEditar?.tieneOferta ?? false);
  const [precioOfertado, setPrecioOfertado] = useState(
    paqueteAEditar?.precioOfertado ?? paqueteAEditar?.precioRegular ?? 350
  );
  const [errorGuardar, setErrorGuardar] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombrePaquete.trim()) return;

    const paqueteData: Paquete = {
      id: paqueteAEditar ? paqueteAEditar.id : Date.now().toString(),
      nombrePaquete,
      descripcion,
      serviciosIncluidos: serviciosIncluidosTexto.split(',').map((s) => s.trim()).filter(Boolean),
      duracionTotal,
      precioRegular: Number(precioRegular),
      tieneOferta,
      precioOfertado: tieneOferta ? Number(precioOfertado) : undefined,
      estado: paqueteAEditar ? paqueteAEditar.estado : 'Activo',
    };

    setGuardando(true);
    setErrorGuardar(null);
    try {
      await onGuardar(paqueteData);
      onClose();
    } catch (error) {
      setErrorGuardar(error instanceof Error ? error.message : 'No se pudo guardar el paquete.');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#272F4A] bg-[#161B2C] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#272F4A] bg-[linear-gradient(115deg,#272F4A_0%,#161B2C_100%)] px-6 py-4">
          <h3 className="text-lg font-bold text-[#D9D9D9]">
            {paqueteAEditar ? 'Editar Paquete' : 'Añadir Nuevo Paquete'}
          </h3>
          <button onClick={onClose} className="text-xl text-[#D9D9D9]/60 hover:text-[#D9D9D9]">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6 text-sm">
          <div>
            <label className="mb-1 block text-xs text-[#D9D9D9]/65">Nombre del paquete</label>
            <input
              type="text"
              required
              placeholder="Ej. Paquete Ejecutivo"
              value={nombrePaquete}
              onChange={(e) => setNombrePaquete(e.target.value)}
              className="w-full rounded-lg border border-[#272F4A] bg-[#272F4A]/35 p-2.5 text-[#D9D9D9] focus:border-[#D9D9D9]/60 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-[#D9D9D9]/65">Descripción</label>
            <textarea
              placeholder="Breve descripción..."
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              rows={2}
              className="w-full rounded-lg border border-[#272F4A] bg-[#272F4A]/35 p-2.5 text-[#D9D9D9] focus:border-[#D9D9D9]/60 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-[#D9D9D9]/65">Servicios incluidos (separados por coma)</label>
            <input
              type="text"
              placeholder="Ej. Corte clásico, Arreglo de barba"
              value={serviciosIncluidosTexto}
              onChange={(e) => setServiciosIncluidosTexto(e.target.value)}
              className="w-full rounded-lg border border-[#272F4A] bg-[#272F4A]/35 p-2.5 text-[#D9D9D9] focus:border-[#D9D9D9]/60 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-xs text-[#D9D9D9]/65">Duración total</label>
              <input
                type="text"
                placeholder="Ej. 1h 15min"
                value={duracionTotal}
                onChange={(e) => setDuracionTotal(e.target.value)}
                className="w-full rounded-lg border border-[#272F4A] bg-[#272F4A]/35 p-2.5 text-[#D9D9D9] focus:border-[#D9D9D9]/60 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#D9D9D9]/65">Precio regular ($ MXN)</label>
              <input
                type="number"
                required
                value={precioRegular}
                onChange={(e) => setPrecioRegular(Number(e.target.value))}
                className="w-full rounded-lg border border-[#272F4A] bg-[#272F4A]/35 p-2.5 text-[#D9D9D9] focus:border-[#D9D9D9]/60 focus:outline-none"
              />
            </div>
          </div>

          {/* Opción para activar o desactivar la oferta especial */}
          <div className="space-y-3 rounded-xl border border-[#272F4A] bg-[#272F4A]/20 p-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={tieneOferta}
                onChange={(e) => setTieneOferta(e.target.checked)}
                className="rounded border-[#272F4A] bg-[#272F4A] accent-[#D9D9D9] focus:ring-0"
              />
              <span className="text-xs font-semibold text-[#D9D9D9]">¿Activar precio de oferta especial hoy?</span>
            </label>

            {tieneOferta && (
              <div>
                <label className="mb-1 block text-xs text-[#D9D9D9]/65">Precio con oferta ($ MXN)</label>
                <input
                  type="number"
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