import React, { useEffect, useMemo, useState } from 'react';
import type { Barbero, MetodoPago, Paquete, Servicio } from '../../types';
import {
  obtenerDisponibilidad,
  type NuevaCita,
} from '../../services/citasApi';

interface PropsModalNuevaCita {
  onClose: () => void;
  onCrear: (cita: NuevaCita) => Promise<void>;
}

interface ServicioApi {
  id: string | number;
  nombre_servicio: string;
  duracion: string;
  precio: number | string;
  tiene_oferta?: boolean | number;
  precio_ofertado?: number | string | null;
  estado?: Servicio['estado'];
}

interface PaqueteApi {
  id: string | number;
  nombrePaquete: string;
  duracionTotal: string;
  precioRegular: number | string;
  precioOfertado?: number | string | null;
  tieneOferta: boolean;
  estado: Paquete['estado'];
}

interface OpcionCatalogo {
  id: string;
  tipo: 'servicio' | 'paquete';
  nombre: string;
  duracion: string;
  precio: number;
}

const API_BASE = 'http://localhost:4000/api';

const obtenerFechaLocalISO = () => {
  const fecha = new Date();
  return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`;
};

const precioServicio = (servicio: ServicioApi) =>
  Number(servicio.tiene_oferta && servicio.precio_ofertado != null
    ? servicio.precio_ofertado
    : servicio.precio);

const precioPaquete = (paquete: PaqueteApi) =>
  Number(paquete.tieneOferta && paquete.precioOfertado != null
    ? paquete.precioOfertado
    : paquete.precioRegular);

export const ModalNuevaCita: React.FC<PropsModalNuevaCita> = ({ onClose, onCrear }) => {
  const [opciones, setOpciones] = useState<OpcionCatalogo[]>([]);
  const [barberos, setBarberos] = useState<Barbero[]>([]);
  const [cargandoCatalogo, setCargandoCatalogo] = useState(true);
  const [errorCatalogo, setErrorCatalogo] = useState('');
  const [cliente, setCliente] = useState('');
  const [contacto, setContacto] = useState('');
  const [seleccionCatalogo, setSeleccionCatalogo] = useState('');
  const [barberoId, setBarberoId] = useState('');
  const [fecha, setFecha] = useState(obtenerFechaLocalISO);
  const [hora, setHora] = useState('');
  const [metodoPago, setMetodoPago] = useState<MetodoPago | ''>('');
  const [horarios, setHorarios] = useState<string[]>([]);
  const [cargandoHorarios, setCargandoHorarios] = useState(false);
  const [errorHorarios, setErrorHorarios] = useState('');
  const [recargarHorarios, setRecargarHorarios] = useState(0);
  const [errorGuardar, setErrorGuardar] = useState('');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    let cancelado = false;

    const cargarCatalogos = async () => {
      try {
        const [respuestaServicios, respuestaPaquetes, respuestaBarberos] = await Promise.all([
          fetch(`${API_BASE}/servicios`),
          fetch(`${API_BASE}/paquetes`),
          fetch(`${API_BASE}/barberos`),
        ]);
        if (!respuestaServicios.ok || !respuestaPaquetes.ok || !respuestaBarberos.ok) {
          throw new Error('No se pudieron cargar los servicios, paquetes o barberos.');
        }

        const [servicios, paquetes, todosBarberos]: [
          ServicioApi[],
          PaqueteApi[],
          Barbero[],
        ] = await Promise.all([
          respuestaServicios.json(),
          respuestaPaquetes.json(),
          respuestaBarberos.json(),
        ]);

        if (cancelado) return;
        setOpciones([
          ...servicios
            .filter((servicio) => servicio.estado !== 'Inactivo')
            .map((servicio) => ({
              id: String(servicio.id),
              tipo: 'servicio' as const,
              nombre: servicio.nombre_servicio,
              duracion: servicio.duracion,
              precio: precioServicio(servicio),
            })),
          ...paquetes
            .filter((paquete) => paquete.estado === 'Activo')
            .map((paquete) => ({
              id: String(paquete.id),
              tipo: 'paquete' as const,
              nombre: paquete.nombrePaquete,
              duracion: paquete.duracionTotal,
              precio: precioPaquete(paquete),
            })),
        ]);
        setBarberos(todosBarberos.filter((barbero) => barbero.estado === 'Activo'));
      } catch (error) {
        if (!cancelado) {
          setErrorCatalogo(error instanceof Error ? error.message : 'No se pudieron cargar los catálogos.');
        }
      } finally {
        if (!cancelado) setCargandoCatalogo(false);
      }
    };

    void cargarCatalogos();
    return () => {
      cancelado = true;
    };
  }, []);

  const opcionSeleccionada = useMemo(
    () => opciones.find((opcion) => `${opcion.tipo}:${opcion.id}` === seleccionCatalogo),
    [opciones, seleccionCatalogo],
  );

  useEffect(() => {
    if (!opcionSeleccionada || !barberoId || !fecha) return;

    let cancelado = false;

    obtenerDisponibilidad(fecha, barberoId, opcionSeleccionada.tipo, opcionSeleccionada.id)
      .then((resultado) => {
        if (!cancelado) setHorarios(resultado.horarios);
      })
      .catch((error: unknown) => {
        if (!cancelado) {
          setErrorHorarios(error instanceof Error ? error.message : 'No se pudo consultar la disponibilidad.');
        }
      })
      .finally(() => {
        if (!cancelado) setCargandoHorarios(false);
      });

    return () => {
      cancelado = true;
    };
  }, [opcionSeleccionada, barberoId, fecha, recargarHorarios]);

  const handleSubmit = async (evento: React.FormEvent) => {
    evento.preventDefault();
    if (!opcionSeleccionada || !hora) return;

    const nuevaCita: NuevaCita = {
      cliente: cliente.trim(),
      contacto: contacto.trim() || undefined,
      fecha,
      hora,
      barberoId,
      servicioId: opcionSeleccionada.tipo === 'servicio' ? opcionSeleccionada.id : undefined,
      paqueteId: opcionSeleccionada.tipo === 'paquete' ? opcionSeleccionada.id : undefined,
      metodoPago: metodoPago || undefined,
    };

    setGuardando(true);
    setErrorGuardar('');
    try {
      await onCrear(nuevaCita);
      onClose();
    } catch (error) {
      setErrorGuardar(error instanceof Error ? error.message : 'No se pudo registrar la cita.');
      setHora('');
      setHorarios([]);
      setCargandoHorarios(Boolean(opcionSeleccionada && barberoId && fecha));
      setRecargarHorarios((actual) => actual + 1);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[#272F4A] bg-[#161B2C] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#272F4A] bg-[linear-gradient(115deg,#272F4A_0%,#161B2C_100%)] px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-[#D9D9D9]">Agendar cita</h2>
            <p className="mt-1 text-xs text-[#D9D9D9]/55">Registra una cita presencial en un horario disponible.</p>
          </div>
          <button type="button" onClick={onClose} className="text-xl text-[#D9D9D9]/60 hover:text-[#D9D9D9]">✕</button>
        </div>

        <form onSubmit={(evento) => void handleSubmit(evento)} className="space-y-5 p-6 text-sm">
          {errorCatalogo ? (
            <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-red-300">
              {errorCatalogo}
            </p>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="cita-cliente" className="mb-1 block text-xs text-[#D9D9D9]/65">Nombre del cliente</label>
                  <input
                    id="cita-cliente"
                    required
                    maxLength={100}
                    value={cliente}
                    onChange={(evento) => setCliente(evento.target.value)}
                    className="w-full rounded-lg border border-[#272F4A] bg-[#272F4A]/35 p-2.5 text-[#D9D9D9] focus:border-[#D9D9D9]/60 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="cita-contacto" className="mb-1 block text-xs text-[#D9D9D9]/65">Teléfono o correo (opcional)</label>
                  <input
                    id="cita-contacto"
                    maxLength={150}
                    value={contacto}
                    onChange={(evento) => setContacto(evento.target.value)}
                    className="w-full rounded-lg border border-[#272F4A] bg-[#272F4A]/35 p-2.5 text-[#D9D9D9] focus:border-[#D9D9D9]/60 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="cita-servicio" className="mb-1 block text-xs text-[#D9D9D9]/65">Servicio o paquete</label>
                  <select
                    id="cita-servicio"
                    required
                    value={seleccionCatalogo}
                    onChange={(evento) => {
                      const seleccion = evento.target.value;
                      setSeleccionCatalogo(seleccion);
                      setHora('');
                      setHorarios([]);
                      setErrorHorarios('');
                      setCargandoHorarios(Boolean(seleccion && barberoId && fecha));
                    }}
                    disabled={cargandoCatalogo}
                    className="w-full rounded-lg border border-[#272F4A] bg-[#272F4A]/35 p-2.5 text-[#D9D9D9] focus:border-[#D9D9D9]/60 focus:outline-none disabled:opacity-60"
                  >
                    <option value="">Selecciona un servicio o paquete</option>
                    {opciones.map((opcion) => (
                      <option key={`${opcion.tipo}:${opcion.id}`} value={`${opcion.tipo}:${opcion.id}`}>
                        {opcion.nombre} · ${opcion.precio} · {opcion.duracion}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="cita-barbero" className="mb-1 block text-xs text-[#D9D9D9]/65">Barbero</label>
                  <select
                    id="cita-barbero"
                    required
                    value={barberoId}
                    onChange={(evento) => {
                      const seleccion = evento.target.value;
                      setBarberoId(seleccion);
                      setHora('');
                      setHorarios([]);
                      setErrorHorarios('');
                      setCargandoHorarios(Boolean(seleccion && opcionSeleccionada && fecha));
                    }}
                    disabled={cargandoCatalogo}
                    className="w-full rounded-lg border border-[#272F4A] bg-[#272F4A]/35 p-2.5 text-[#D9D9D9] focus:border-[#D9D9D9]/60 focus:outline-none disabled:opacity-60"
                  >
                    <option value="">Selecciona un barbero</option>
                    {barberos.map((barbero) => (
                      <option key={barbero.id} value={barbero.id}>{barbero.nombre}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="cita-fecha" className="mb-1 block text-xs text-[#D9D9D9]/65">Fecha</label>
                  <input
                    id="cita-fecha"
                    type="date"
                    required
                    min={obtenerFechaLocalISO()}
                    value={fecha}
                    onChange={(evento) => {
                      const seleccion = evento.target.value;
                      setFecha(seleccion);
                      setHora('');
                      setHorarios([]);
                      setErrorHorarios('');
                      setCargandoHorarios(Boolean(seleccion && opcionSeleccionada && barberoId));
                    }}
                    className="w-full rounded-lg border border-[#272F4A] bg-[rgba(39,47,74,0.35)] p-2.5 text-[#D9D9D9] focus:border-[#D9D9D9]/60 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="cita-hora" className="mb-1 block text-xs text-[#D9D9D9]/65">Horario disponible</label>
                  <select
                    id="cita-hora"
                    required
                    value={hora}
                    onChange={(evento) => setHora(evento.target.value)}
                    disabled={cargandoHorarios || horarios.length === 0}
                    className="w-full rounded-lg border border-[#272F4A] bg-[#272F4A]/35 p-2.5 text-[#D9D9D9] focus:border-[#D9D9D9]/60 focus:outline-none disabled:opacity-60"
                  >
                    <option value="">
                      {cargandoHorarios ? 'Consultando horarios...' : 'Selecciona un horario'}
                    </option>
                    {horarios.map((horarioDisponible) => (
                      <option key={horarioDisponible} value={horarioDisponible}>{horarioDisponible}</option>
                    ))}
                  </select>
                  {errorHorarios && <p role="alert" className="mt-1 text-xs text-red-300">{errorHorarios}</p>}
                  {!cargandoHorarios && !errorHorarios && opcionSeleccionada && barberoId && horarios.length === 0 && (
                    <p className="mt-1 text-xs text-amber-300">No hay horarios disponibles para esta fecha.</p>
                  )}
                </div>
                <div>
                  <label htmlFor="cita-pago" className="mb-1 block text-xs text-[#D9D9D9]/65">Pago recibido</label>
                  <select
                    id="cita-pago"
                    value={metodoPago}
                    onChange={(evento) => setMetodoPago(evento.target.value as MetodoPago | '')}
                    className="w-full rounded-lg border border-[#272F4A] bg-[#272F4A]/35 p-2.5 text-[#D9D9D9] focus:border-[#D9D9D9]/60 focus:outline-none"
                  >
                    <option value="">Pendiente de pago</option>
                    <option value="Efectivo">Efectivo</option>
                    <option value="Tarjeta">Tarjeta</option>
                    <option value="Transferencia">Transferencia</option>
                  </select>
                  <p className="mt-1 text-[11px] text-[#D9D9D9]/50">
                    Elige un método solo si ya se cobró; así se registra en los ingresos.
                  </p>
                </div>
              </div>

              <p className="rounded-lg border border-[#272F4A] bg-[#272F4A]/20 p-3 text-xs text-[#D9D9D9]/60">
                Horario: lunes a viernes de 10:00 a 20:00; sábados y domingos de 13:00 a 20:00. Las citas ocupan la duración completa del servicio o paquete.
              </p>
            </>
          )}

          {errorGuardar && (
            <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-red-300">
              {errorGuardar}
            </p>
          )}

          <div className="flex justify-end gap-3 border-t border-[#272F4A] pt-4">
            <button type="button" onClick={onClose} disabled={guardando} className="rounded-lg border border-[#272F4A] px-4 py-2 text-sm text-[#D9D9D9]/75 hover:bg-[#272F4A]/50">
              Cerrar
            </button>
            <button
              type="submit"
              disabled={guardando || cargandoCatalogo || cargandoHorarios || !hora || Boolean(errorCatalogo)}
              className="rounded-lg bg-[#D9D9D9] px-4 py-2 text-sm font-bold text-[#161B2C] hover:bg-[#D9D9D9]/85 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {guardando ? 'Registrando...' : 'Registrar cita'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
