import React, { useEffect, useRef, useState } from 'react';

interface PropsSelectorImagenLocal {
  label: string;
  archivo: File | null;
  onChange: (archivo: File | null) => void;
  disabled?: boolean;
}

export const SelectorImagenLocal: React.FC<PropsSelectorImagenLocal> = ({
  label,
  archivo,
  onChange,
  disabled = false,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [vistaPrevia, setVistaPrevia] = useState<{ archivo: File; url: string } | null>(null);

  useEffect(() => {
    if (!archivo) return;

    const lector = new FileReader();
    lector.onload = () => {
      if (typeof lector.result === 'string') {
        setVistaPrevia({ archivo, url: lector.result });
      }
    };
    lector.readAsDataURL(archivo);
    return () => {
      if (lector.readyState === FileReader.LOADING) lector.abort();
    };
  }, [archivo]);

  const seleccionarImagen = () => inputRef.current?.click();
  const urlVistaPrevia = vistaPrevia?.archivo === archivo ? vistaPrevia.url : '';

  return (
    <div>
      <p className="mb-1 block text-xs text-[#D9D9D9]/70">{label}</p>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        hidden
        onChange={(event) => {
          setVistaPrevia(null);
          onChange(event.target.files?.[0] ?? null);
          event.currentTarget.value = '';
        }}
      />
      <div className="flex flex-wrap items-center gap-2">
        {archivo && (
          <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-[#272F4A] bg-[#272F4A]/50 py-1 pl-1 pr-2">
            <img
              src={urlVistaPrevia}
              alt=""
              className="h-9 w-9 shrink-0 rounded-full object-cover"
            />
            <span className="max-w-48 truncate text-xs text-[#D9D9D9]" title={archivo.name}>
              {archivo.name}
            </span>
            <button
              type="button"
              disabled={disabled}
              aria-label={`Quitar imagen ${archivo.name}`}
              onClick={() => {
                setVistaPrevia(null);
                onChange(null);
              }}
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-sm text-[#D9D9D9]/70 hover:bg-[#161B2C] hover:text-[#D9D9D9] disabled:opacity-50"
            >
              ×
            </button>
          </div>
        )}
        <button
          type="button"
          disabled={disabled}
          onClick={seleccionarImagen}
          className="rounded-lg border border-[#272F4A] bg-[#272F4A]/35 px-3 py-2 text-xs text-[#D9D9D9]/80 transition-colors hover:bg-[#272F4A]/70 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {archivo ? 'Reemplazar imagen' : 'Seleccionar imagen'}
        </button>
      </div>
    </div>
  );
};
