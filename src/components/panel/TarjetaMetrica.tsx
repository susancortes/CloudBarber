import React from 'react';
import { IconoMarcaAgua, type TipoIconoMarcaAgua } from '../common/IconoMarcaAgua';

interface PropsTarjeta {
  titulo: string;
  valor: string | number;
  subtitulo: string;
  icono: string;
  marcaAgua: TipoIconoMarcaAgua;
  onClick?: () => void;
  expanded?: boolean;
  controls?: string;
}

export const TarjetaMetrica: React.FC<PropsTarjeta> = ({
  titulo,
  valor,
  subtitulo,
  icono,
  marcaAgua,
  onClick,
  expanded,
  controls,
}) => {
  const className = `relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#272F4A] bg-[linear-gradient(145deg,#272F4A_0%,#161B2C_72%)] p-5 text-left shadow-lg shadow-black/10 ${
    onClick
      ? 'w-full cursor-pointer transition-colors hover:border-[#D9D9D9]/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9D9D9]/50'
      : ''
  }`;

  const contenido = (
    <>
      <IconoMarcaAgua
        tipo={marcaAgua}
        className="pointer-events-none absolute -bottom-5 right-2 h-24 w-24 text-[#D9D9D9]/[0.08]"
      />
      <div className="relative mb-5 flex items-center justify-between text-[#D9D9D9]/65">
        <span className="text-sm font-medium">{titulo}</span>
        <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D9D9D9]/10 bg-[#161B2C]/50 text-lg">{icono}</span>
      </div>
      <div className="relative flex items-end justify-between gap-3">
        <div>
          <h3 className="mb-1 text-3xl font-bold tracking-tight text-[#D9D9D9]">{valor}</h3>
          <p className="text-xs text-[#D9D9D9]/55">{subtitulo}</p>
        </div>
        {onClick && (
          <span className="shrink-0 text-[10px] font-medium text-[#D9D9D9]/55">
            {expanded ? 'Ocultar detalle ↑' : 'Ver detalle ↓'}
          </span>
        )}
      </div>
    </>
  );

  if (!onClick) return <div className={className}>{contenido}</div>;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onClick();
        }
      }}
      aria-expanded={expanded}
      aria-controls={controls}
      className={className}
    >
      {contenido}
    </div>
  );
};