import React, { useState } from 'react';

interface PropsBarraLateral {
  paginaActual: string;
  setPaginaActual: (pagina: string) => void;
}

export const BarraLateral: React.FC<PropsBarraLateral> = ({ paginaActual, setPaginaActual }) => {
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);
  const menu = [
    { id: 'panel', label: 'Panel', icon: '📊' },
    { id: 'citas', label: 'Citas', icon: '📅' },
    { id: 'barberos', label: 'Barberos', icon: '👤' },
    { id: 'servicios', label: 'Servicios', icon: '✂️' },
    { id: 'paquetes', label: 'Paquetes', icon: '🎁' },
  ];

  const seleccionarPagina = (pagina: string) => {
    setPaginaActual(pagina);
    setMenuMovilAbierto(false);
  };

  return (
    <>
      <div className="relative z-50 border-b border-[#272F4A] bg-[#161B2C]/95 text-[#D9D9D9] lg:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D9D9D9]/30 bg-[#272F4A]/50 font-bold text-[#D9D9D9]">
              ✂
            </div>
            <span className="font-semibold tracking-wide text-[#D9D9D9]">CloudBarber</span>
          </div>
          <button
            type="button"
            aria-label={menuMovilAbierto ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={menuMovilAbierto}
            onClick={() => setMenuMovilAbierto((abierto) => !abierto)}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#272F4A] text-xl text-[#D9D9D9] transition-colors hover:bg-[#272F4A]/60"
          >
            {menuMovilAbierto ? '✕' : '☰'}
          </button>
        </div>

        {menuMovilAbierto && (
          <nav className="space-y-1 border-t border-[#272F4A] px-3 py-3">
            {menu.map((item) => {
              const activo = paginaActual === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={activo ? 'page' : undefined}
                  onClick={() => seleccionarPagina(item.id)}
                  className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm font-medium transition-colors ${
                    activo ? 'bg-[#272F4A] text-[#D9D9D9] shadow-inner shadow-black/10' : 'text-[#D9D9D9]/65 hover:bg-[#272F4A]/40 hover:text-[#D9D9D9]'
                  }`}
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        )}
      </div>

      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-[#272F4A] bg-[#161B2C]/95 p-4 text-[#D9D9D9] lg:sticky lg:top-0 lg:flex lg:h-screen lg:self-start">
        <div>
          <div className="mb-6 flex items-center gap-3 border-b border-[#272F4A] px-3 py-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D9D9D9]/30 bg-[#272F4A]/50 font-bold text-[#D9D9D9]">
              ✂
            </div>
            <span className="font-semibold tracking-wide text-[#D9D9D9]">CloudBarber</span>
          </div>

          <nav className="space-y-1">
            {menu.map((item) => {
              const activo = paginaActual === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={activo ? 'page' : undefined}
                  onClick={() => seleccionarPagina(item.id)}
                  className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm font-medium transition-colors ${
                    activo ? 'bg-[#272F4A] text-[#D9D9D9] shadow-inner shadow-black/10' : 'text-[#D9D9D9]/65 hover:bg-[#272F4A]/40 hover:text-[#D9D9D9]'
                  }`}
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-[#272F4A] px-3 pt-4 text-xs text-[#D9D9D9]/45">
          <p className="font-semibold text-[#D9D9D9]/70">ESPACIO DE ADMINISTRACIÓN</p>
          <p>Sucursal Centro</p>
        </div>
      </aside>
    </>
  );
};