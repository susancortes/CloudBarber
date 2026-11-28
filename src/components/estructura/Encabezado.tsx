import React, { useEffect, useRef, useState } from 'react';
import type { Cita } from '../../types';

interface PropsEncabezado {
  onBuscar?: (termino: string) => void;
  onCerrarSesion?: () => void;
  citas: Cita[];
  onIrACitas: (citaId?: string) => void;
  onIrASeccion: (seccion: 'barberos' | 'servicios' | 'paquetes') => void;
}

interface ResultadoBusqueda {
  tipo: string;
  nombre: string;
  detalle: string;
  destino: 'citas' | 'barberos' | 'servicios' | 'paquetes';
  citaId?: string;
}

const obtenerNombreAdministrador = () => {
  const administradorGuardado = localStorage.getItem('cloudbarber_admin');
  if (!administradorGuardado) return 'Administrador';

  try {
    const administrador: unknown = JSON.parse(administradorGuardado);
    if (
      typeof administrador === 'object' &&
      administrador !== null &&
      'nombre' in administrador &&
      typeof administrador.nombre === 'string' &&
      administrador.nombre.trim()
    ) {
      return administrador.nombre;
    }
  } catch (error) {
    console.error('No se pudo leer el perfil del administrador guardado.', error);
  }

  return 'Administrador';
};

export const Encabezado: React.FC<PropsEncabezado> = ({
  citas,
  onIrACitas,
  onIrASeccion,
  onCerrarSesion,
}) => {
  const [busqueda, setBusqueda] = useState('');
  const [mostrarResultados, setMostrarResultados] = useState(false);
  const [mostrarNotificaciones, setMostrarNotificaciones] = useState(false);
  const [mostrarPerfil, setMostrarPerfil] = useState(false);
  const [notificacionesLeidas, setNotificacionesLeidas] = useState<string[]>([]);
  const notificacionesRef = useRef<HTMLDivElement>(null);
  const perfilRef = useRef<HTMLDivElement>(null);
  const [nombreAdministrador] = useState(obtenerNombreAdministrador);

  const notificacionesPendientes = citas.filter((cita) => cita.estado === 'Pendiente');
  const notificacionesSinLeer = notificacionesPendientes.filter(
    (cita) => !notificacionesLeidas.includes(cita.id),
  );

  useEffect(() => {
    if (!mostrarNotificaciones && !mostrarPerfil) return;

    const cerrarAlInteractuarFuera = (event: PointerEvent) => {
      if (event.target instanceof Node) {
        if (mostrarNotificaciones && !notificacionesRef.current?.contains(event.target)) {
          setMostrarNotificaciones(false);
        }
        if (mostrarPerfil && !perfilRef.current?.contains(event.target)) {
          setMostrarPerfil(false);
        }
      }
    };
    const cerrarConEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMostrarNotificaciones(false);
        setMostrarPerfil(false);
      }
    };

    document.addEventListener('pointerdown', cerrarAlInteractuarFuera);
    document.addEventListener('keydown', cerrarConEscape);
    return () => {
      document.removeEventListener('pointerdown', cerrarAlInteractuarFuera);
      document.removeEventListener('keydown', cerrarConEscape);
    };
  }, [mostrarNotificaciones, mostrarPerfil]);

  const resultadosDisponibles: ResultadoBusqueda[] = [
    {
      tipo: 'Cliente',
      nombre: 'Juan Pérez',
      detalle: 'Corte clásico · 17/10/2026',
      destino: 'citas',
      citaId: citas.find((cita) => cita.cliente === 'Juan Pérez')?.id,
    },
    {
      tipo: 'Cliente',
      nombre: 'Miguel López',
      detalle: 'Corte + barba · 17/10/2026',
      destino: 'citas',
      citaId: citas.find((cita) => cita.cliente === 'Miguel López')?.id,
    },
    {
      tipo: 'Barbero',
      nombre: 'Carlos Ruiz',
      detalle: 'Barbero sénior · Activo',
      destino: 'barberos',
    },
    {
      tipo: 'Servicio',
      nombre: 'Corte clásico',
      detalle: 'Servicios de cabello',
      destino: 'servicios',
    },
    {
      tipo: 'Paquete',
      nombre: 'Paquete Ejecutivo',
      detalle: '$390.00 MXN · Oferta',
      destino: 'paquetes',
    },
  ];
  const resultadosMock = resultadosDisponibles.filter(
    (item) =>
      item.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      item.detalle.toLowerCase().includes(busqueda.toLowerCase())
  );

  const panelNotificaciones = (
    <div ref={notificacionesRef} className="relative shrink-0">
      <button
        type="button"
        aria-label={`Notificaciones${notificacionesSinLeer.length ? `, ${notificacionesSinLeer.length} sin leer` : ''}`}
        aria-expanded={mostrarNotificaciones}
        aria-controls="panel-notificaciones"
        onClick={() => {
          setMostrarNotificaciones((mostrar) => !mostrar);
          setMostrarPerfil(false);
        }}
        className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[#272F4A] bg-[#272F4A]/30 text-[#D9D9D9]/65 transition-colors hover:bg-[#272F4A]/60 hover:text-[#D9D9D9]"
      >
        🔔
        {notificacionesSinLeer.length > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[9px] font-bold text-[#161B2C] ring-2 ring-[#161B2C]">
            {notificacionesSinLeer.length > 99 ? '99+' : notificacionesSinLeer.length}
          </span>
        )}
      </button>

      {mostrarNotificaciones && (
        <section
          id="panel-notificaciones"
          aria-label="Notificaciones de citas"
          className="absolute left-0 z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-[#272F4A] bg-[#161B2C] shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-[#272F4A] px-4 py-3">
            <div>
              <h2 className="text-sm font-semibold text-[#D9D9D9]">Notificaciones</h2>
              <p className="text-[10px] text-[#D9D9D9]/55">
                {notificacionesPendientes.length} citas por confirmar
              </p>
            </div>
            {notificacionesSinLeer.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  setNotificacionesLeidas((leidas) => [
                    ...new Set([
                      ...leidas,
                      ...notificacionesPendientes.map((cita) => cita.id),
                    ]),
                  ])
                }
                className="text-[10px] font-medium text-[#D9D9D9]/65 transition-colors hover:text-[#D9D9D9]"
              >
                Marcar todas como leídas
              </button>
            )}
          </div>

          {notificacionesPendientes.length === 0 ? (
            <p className="px-4 py-6 text-center text-xs text-[#D9D9D9]/55">
              No tienes citas pendientes por confirmar.
            </p>
          ) : (
            <ul className="max-h-80 divide-y divide-[#272F4A]/70 overflow-y-auto">
              {notificacionesPendientes.map((cita) => {
                const leida = notificacionesLeidas.includes(cita.id);
                return (
                  <li key={cita.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setNotificacionesLeidas((leidas) =>
                          leidas.includes(cita.id) ? leidas : [...leidas, cita.id],
                        );
                        setMostrarNotificaciones(false);
                        onIrACitas(cita.id);
                      }}
                      className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-[#272F4A]/35 ${
                        leida ? 'opacity-65' : ''
                      }`}
                    >
                      <span
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                          leida ? 'bg-[#D9D9D9]/25' : 'bg-amber-400'
                        }`}
                      />
                      <span className="min-w-0">
                        <span className="block text-xs font-semibold text-[#D9D9D9]">
                          Cita pendiente de confirmar
                        </span>
                        <span className="mt-1 block truncate text-[11px] text-[#D9D9D9]/70">
                          {cita.cliente} · {cita.servicioOpaquete}
                        </span>
                        <span className="mt-1 block text-[10px] text-[#D9D9D9]/50">
                          {cita.fecha} · {cita.hora}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}
    </div>
  );

  return (
    <header className="relative z-40 flex min-h-16 items-center justify-between gap-3 border-b border-[#272F4A] bg-[#161B2C]/90 px-4 py-3 backdrop-blur sm:px-6 lg:px-8">
      {panelNotificaciones}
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
                {resultadosMock.map((res) => (
                  <button
                    key={`${res.tipo}-${res.nombre}`}
                    type="button"
                    onClick={() => {
                      if (res.destino === 'citas') {
                        onIrACitas(res.citaId);
                      } else {
                        onIrASeccion(res.destino);
                      }
                      setMostrarResultados(false);
                      setBusqueda('');
                    }}
                    className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-[#272F4A]/35"
                  >
                    <span>
                      <span className="block text-xs font-semibold text-[#D9D9D9]">{res.nombre}</span>
                      <span className="mt-0.5 block text-[10px] text-[#D9D9D9]/55">{res.detalle}</span>
                    </span>
                    <span className="rounded border border-[#272F4A] bg-[#272F4A]/50 px-2 py-0.5 text-[10px] text-[#D9D9D9]/75">
                      {res.tipo}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Perfil del Administrador */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-4">
        <div ref={perfilRef} className="relative flex items-center gap-2 sm:gap-3">
          <p
            title={nombreAdministrador}
            className="max-w-28 truncate text-right text-xs font-semibold text-[#D9D9D9]"
          >
            {nombreAdministrador}
          </p>
          <button
            type="button"
            aria-label={`Abrir perfil de ${nombreAdministrador}`}
            aria-expanded={mostrarPerfil}
            aria-controls="menu-perfil-administrador"
            onClick={() => {
              setMostrarPerfil((mostrar) => !mostrar);
              setMostrarNotificaciones(false);
            }}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#D9D9D9]/20 bg-[#272F4A] text-sm font-bold text-[#D9D9D9] transition-colors hover:border-[#D9D9D9]/40 hover:bg-[#272F4A]/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9D9D9]/50"
          >
            A
          </button>

          {mostrarPerfil && (
            <section
              id="menu-perfil-administrador"
              aria-label="Perfil del administrador"
              className="absolute right-0 top-full z-50 mt-3 w-72 max-w-[calc(100vw-2rem)] rounded-2xl border border-[#272F4A] bg-[linear-gradient(145deg,#202740_0%,#161B2C_70%)] p-4 shadow-2xl shadow-black/40"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#D9D9D9]/15 bg-[#272F4A] text-base font-bold text-[#D9D9D9]">
                  A
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#D9D9D9]">
                    {nombreAdministrador}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#D9D9D9]/55">Administrador</p>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-3 rounded-xl border border-[#D9D9D9]/[0.07] bg-[#161B2C]/55 px-3 py-2.5">
                <span aria-hidden="true" className="text-sm">📍</span>
                <div>
                  <p className="text-[10px] text-[#D9D9D9]/45">Sucursal</p>
                  <p className="mt-0.5 text-xs font-medium text-[#D9D9D9]/85">Sucursal Centro</p>
                </div>
              </div>

              {onCerrarSesion && (
                <button
                  type="button"
                  onClick={() => {
                    setMostrarPerfil(false);
                    onCerrarSesion();
                  }}
                  className="mt-4 flex w-full items-center justify-between rounded-xl border border-red-400/15 bg-red-500/[0.06] px-3 py-2.5 text-xs font-semibold text-red-300 transition-colors hover:border-red-400/30 hover:bg-red-500/10"
                >
                  <span>Cerrar sesión</span>
                  <span aria-hidden="true">↗</span>
                </button>
              )}
            </section>
          )}
        </div>
      </div>
    </header>
  );
};