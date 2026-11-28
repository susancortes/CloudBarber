import type { FC, ReactNode } from 'react';
import { IconoMarcaAgua, type TipoIconoMarcaAgua } from './IconoMarcaAgua';

interface PropsCabeceraPagina {
  etiqueta: string;
  titulo: string;
  descripcion: string;
  icono: TipoIconoMarcaAgua;
  accion?: ReactNode;
}

export const CabeceraPagina: FC<PropsCabeceraPagina> = ({
  etiqueta,
  titulo,
  descripcion,
  icono,
  accion,
}) => (
  <section className="relative isolate overflow-hidden rounded-2xl border border-[#272F4A] bg-[linear-gradient(115deg,#272F4A_0%,#161B2C_68%)] p-6 shadow-xl sm:p-8">
    <IconoMarcaAgua
      tipo={icono}
      className="pointer-events-none absolute right-[22%] top-1/2 z-0 h-40 w-40 -translate-y-1/2 text-[#D9D9D9]/[0.08] sm:right-[24%] sm:h-48 sm:w-48"
    />
    <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        <span className="mb-3 inline-flex rounded-full border border-[#D9D9D9]/20 bg-[#161B2C]/50 px-3 py-1 text-[10px] font-semibold tracking-[0.2em] text-[#D9D9D9]/80">
          {etiqueta}
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-[#D9D9D9] sm:text-4xl">{titulo}</h1>
        <p className="mt-2 text-sm leading-6 text-[#D9D9D9]/65">{descripcion}</p>
      </div>
      {accion && <div className="shrink-0 self-start sm:self-auto">{accion}</div>}
    </div>
  </section>
);
