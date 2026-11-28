import type { FC } from 'react';

export type TipoIconoMarcaAgua =
  | 'panel'
  | 'citas'
  | 'barberos'
  | 'servicios'
  | 'paquetes'
  | 'reloj'
  | 'ingresos'
  | 'barberia';

interface PropsIconoMarcaAgua {
  tipo: TipoIconoMarcaAgua;
  className?: string;
}

export const IconoMarcaAgua: FC<PropsIconoMarcaAgua> = ({ tipo, className }) => {
  let forma;

  switch (tipo) {
    case 'panel':
      forma = (
        <>
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <path d="M7 16v-3m5 3V7m5 9v-6" />
        </>
      );
      break;
    case 'citas':
      forma = (
        <>
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M16 3v4M8 3v4M3 10h18M8 14h2m4 0h2m-8 3h2" />
        </>
      );
      break;
    case 'barberos':
      forma = (
        <>
          <circle cx="12" cy="8" r="3.5" />
          <path d="M5 21c.7-4 3.2-6 7-6s6.3 2 7 6" />
        </>
      );
      break;
    case 'servicios':
      forma = (
        <>
          <circle cx="6" cy="6" r="3" />
          <circle cx="6" cy="18" r="3" />
          <path d="m8.2 8.2 11.6 11.6M8.2 15.8 20 4m-5.5 5.5L18 13" />
        </>
      );
      break;
    case 'paquetes':
      forma = (
        <>
          <path d="m12 3 9 5-9 5-9-5 9-5Z" />
          <path d="M3 8v9l9 5 9-5V8M12 13v9m-4-17 9 5" />
        </>
      );
      break;
    case 'reloj':
      forma = (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3.5 2" />
        </>
      );
      break;
    case 'ingresos':
      forma = (
        <>
          <rect x="2.5" y="5" width="19" height="14" rx="2" />
          <path d="M3 9h18m-14 5h4" />
          <circle cx="17.5" cy="14" r="1.5" />
        </>
      );
      break;
    case 'barberia':
      forma = (
        <>
          <path d="M7 3h10v18H7z" />
          <path d="m7 6 10 5m-10 1 10 5m-10 1 2 1m6-14 2 1" />
        </>
      );
      break;
  }

  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.15"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {forma}
    </svg>
  );
};
