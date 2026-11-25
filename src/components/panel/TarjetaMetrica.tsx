import React from 'react';

interface PropsTarjeta {
  titulo: string;
  valor: string | number;
  subtitulo: string;
  icono: string;
}

export const TarjetaMetrica: React.FC<PropsTarjeta> = ({ titulo, valor, subtitulo, icono }) => {
  return (
    <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#272F4A] bg-[linear-gradient(145deg,#272F4A_0%,#161B2C_72%)] p-5 shadow-lg shadow-black/10">
      <div aria-hidden="true" className="absolute -right-7 -top-8 h-24 w-24 rounded-full border-[12px] border-[#D9D9D9]/[0.04]" />
      <div className="relative mb-5 flex items-center justify-between text-[#D9D9D9]/65">
        <span className="text-sm font-medium">{titulo}</span>
        <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D9D9D9]/10 bg-[#161B2C]/50 text-lg">{icono}</span>
      </div>
      <div className="relative">
        <h3 className="mb-1 text-3xl font-bold tracking-tight text-[#D9D9D9]">{valor}</h3>
        <p className="text-xs text-[#D9D9D9]/55">{subtitulo}</p>
      </div>
    </div>
  );
};