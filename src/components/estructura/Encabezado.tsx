import React, { useState } from 'react';

interface PropsEncabezado {
  onBuscar?: (termino: string) => void;
}

export const Encabezado: React.FC<PropsEncabezado> = () => {
  const [busqueda, setBusqueda] = useState('');
  const [mostrarResultados, setMostrarResultados] = useState(false);

  // Simulación de elementos que se pueden encontrar rápidamente
  const resultadosMock = [
    { tipo: 'Cliente', nombre: 'Juan Pérez', detalle: 'Corte clásico · 17/10/2026' },
    { tipo: 'Cliente', nombre: 'Miguel López', detalle: 'Corte + barba · 17/10/2026' },
    { tipo: 'Barbero', nombre: 'Carlos Ruiz', detalle: 'Barbero sénior · Activo' },
    { tipo: 'Servicio', nombre: 'Paquete Ejecutivo', detalle: '$390.00 MXN · Oferta' },
  ].filter(
    (item) =>
      item.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      item.detalle.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <header className="relative z-40 flex min-h-16 items-center justify-between gap-3 border-b border-[#272F4A] bg-[#161B2C]/90 px-4 py-3 backdrop-blur sm:px-6 lg:px-8">
      {/* Buscador Global Interactivo */}
      <div className="relative min-w-0 flex-1 sm:max-w-96">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-[#D9D9D9]/50">
          🔍
        </div>
        <input
          type="text"
          placeholder="Buscar clientes, barberos o servicios..."
          value={busqueda}
          onChange={(e) => {
            setBusqueda(e.target.value);
            setMostrarResultados(e.target.value.trim().length > 0);
          }}
          onFocus={() => {
            if (busqueda.trim().length > 0) setMostrarResultados(true);
          }}
          className="w-full rounded-lg border border-[#272F4A] bg-[#272F4A]/30 py-2 pl-10 pr-4 text-sm text-[#D9D9D9] transition-colors placeholder:text-[#D9D9D9]/35 focus:border-[#D9D9D9]/50 focus:outline-none"
        />

        {/* Menú desplegable con resultados de la búsqueda */}
        {mostrarResultados && (
          <div className="absolute left-0 right-0 z-50 mt-2 overflow-hidden rounded-xl border border-[#272F4A] bg-[#161B2C] shadow-2xl">
            <div className="border-b border-[#272F4A] px-4 py-2 text-[10px] font-semibold uppercase tracking-wider text-[#D9D9D9]/60">
              Resultados de búsqueda ({resultadosMock.length})
            </div>
            {resultadosMock.length === 0 ? (
              <div className="px-4 py-4 text-center text-xs text-[#D9D9D9]/45">
                No se encontraron coincidencias para "{busqueda}"
              </div>
            ) : (
              <div className="max-h-60 divide-y divide-[#272F4A]/70 overflow-y-auto">
                {resultadosMock.map((res, index) => (
                  <div
                    key={index}
                    onClick={() => {
                      alert(`Seleccionaste: ${res.nombre} (${res.tipo})`);
                      setMostrarResultados(false);
                      setBusqueda('');
                    }}
                    className="flex cursor-pointer items-center justify-between px-4 py-3 transition-colors hover:bg-[#272F4A]/35"
                  >
                    <div>
                      <p className="text-xs font-semibold text-[#D9D9D9]">{res.nombre}</p>
                      <p className="text-[10px] text-[#D9D9D9]/55">{res.detalle}</p>
                    </div>
                    <span className="rounded border border-[#272F4A] bg-[#272F4A]/50 px-2 py-0.5 text-[10px] text-[#D9D9D9]/75">
                      {res.tipo}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Perfil del Administrador y Notificaciones */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-4">
        <button
          type="button"
          aria-label="Notificaciones"
          className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[#272F4A] bg-[#272F4A]/30 text-[#D9D9D9]/65 transition-colors hover:bg-[#272F4A]/60 hover:text-[#D9D9D9]"
        >
          🔔
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#D9D9D9] ring-2 ring-[#161B2C]"></span>
        </button>

        <div className="flex items-center gap-2 border-l border-[#272F4A] pl-2 sm:gap-3 sm:pl-3">
          <div className="hidden text-right sm:block">
            <p className="text-xs font-semibold text-[#D9D9D9]">Administrador</p>
            <p className="text-[10px] text-[#D9D9D9]/55">Sucursal Centro</p>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D9D9D9]/20 bg-[#272F4A] text-sm font-bold text-[#D9D9D9]">
            A
          </div>
        </div>
      </div>
    </header>
  );
};