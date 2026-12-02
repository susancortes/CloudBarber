export const API_BASE_URL = 'http://localhost:4000';

export const obtenerHeadersAutenticados = (
  incluirContenidoJson = true,
): Record<string, string> => {
  const headers: Record<string, string> = {};
  const token = localStorage.getItem('cloudbarber_token');

  if (incluirContenidoJson) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
};

export const obtenerUrlImagen = (url: string): string =>
  url.startsWith('/uploads/') ? `${API_BASE_URL}${url}` : url;

export const subirImagenLocal = async (
  archivo: File,
  recurso: 'barberos' | 'servicios' = 'barberos',
): Promise<string> => {
  const datos = new FormData();
  datos.append('imagen', archivo);

  const response = await fetch(`${API_BASE_URL}/api/${recurso}/imagenes`, {
    method: 'POST',
    headers: obtenerHeadersAutenticados(false),
    body: datos,
  });
  const resultado = await response.json() as { url?: string; error?: string };

  if (!response.ok || !resultado.url) {
    throw new Error(resultado.error ?? `No se pudo subir la imagen (${response.status}).`);
  }

  return resultado.url;
};

export const eliminarCorteBarbero = async (
  idBarbero: string,
  idPublicacion: string,
): Promise<void> => {
  const response = await fetch(
    `${API_BASE_URL}/api/barberos/${encodeURIComponent(idBarbero)}/cortes/${encodeURIComponent(idPublicacion)}`,
    {
      method: 'DELETE',
      headers: obtenerHeadersAutenticados(false),
    },
  );

  const resultado = await response.json().catch(() => null) as {
    error?: string;
  } | null;

  if (!response.ok) {
    throw new Error(
      resultado?.error ??
        `No se pudo eliminar la publicación (${response.status}).`,
    );
  }
};