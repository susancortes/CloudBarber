import type { Cita, EstadoCita, MetodoPago } from '../types';
import { obtenerHeadersAutenticados } from './api';

const API_CITAS = 'http://localhost:4000/api/citas';
const estadosValidos: EstadoCita[] = ['Pendiente', 'Confirmada', 'Realizada', 'Cancelada'];
const metodosValidos: MetodoPago[] = ['Efectivo', 'Tarjeta', 'Transferencia'];

const esEstadoCita = (valor: unknown): valor is EstadoCita =>
  estadosValidos.some((estado) => estado === valor);

const esMetodoPago = (valor: unknown): valor is MetodoPago =>
  metodosValidos.some((metodo) => metodo === valor);

const esCita = (valor: unknown): valor is Cita => {
  if (typeof valor !== 'object' || valor === null) return false;
  const cita = valor as Record<string, unknown>;

  return (
    typeof cita.id === 'string' &&
    typeof cita.cliente === 'string' &&
    (cita.contacto === undefined || typeof cita.contacto === 'string') &&
    typeof cita.servicioOpaquete === 'string' &&
    typeof cita.barberoAsignado === 'string' &&
    typeof cita.fecha === 'string' &&
    typeof cita.hora === 'string' &&
    esEstadoCita(cita.estado) &&
    typeof cita.precioTotal === 'number' &&
    typeof cita.pagado === 'boolean' &&
    (cita.metodoPago === undefined || esMetodoPago(cita.metodoPago))
  );
};

const obtenerMensajeError = (respuesta: unknown, mensajePredeterminado: string) => {
  if (
    typeof respuesta === 'object' &&
    respuesta !== null &&
    'error' in respuesta &&
    typeof respuesta.error === 'string'
  ) {
    return respuesta.error;
  }
  return mensajePredeterminado;
};

export const obtenerCitas = async (): Promise<Cita[]> => {
  const response = await fetch(API_CITAS, {
    headers: obtenerHeadersAutenticados(false),
  });
  const respuesta: unknown = await response.json();

  if (!response.ok) {
    throw new Error(obtenerMensajeError(respuesta, 'No se pudieron cargar las citas.'));
  }
  if (!Array.isArray(respuesta) || !respuesta.every(esCita)) {
    throw new Error('La API devolvió datos de citas con un formato no válido.');
  }

  return respuesta;
};

export const guardarCita = async (cita: Cita): Promise<void> => {
  const response = await fetch(`${API_CITAS}/${encodeURIComponent(cita.id)}`, {
    method: 'PUT',
    headers: obtenerHeadersAutenticados(),
    body: JSON.stringify(cita),
  });
  const respuesta: unknown = await response.json();

  if (!response.ok) {
    throw new Error(obtenerMensajeError(respuesta, 'No se pudo guardar la cita.'));
  }
};
