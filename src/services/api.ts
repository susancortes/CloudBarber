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