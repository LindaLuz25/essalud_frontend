import axios from 'axios';

// La URL del backend se configura por variable de entorno (.env):
//   VITE_API_BASE_URL=http://localhost:8080
// Si no está definida, usa localhost:8080 por defecto (perfil de desarrollo).
const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080',
});

// JWT: se agrega automáticamente a toda petición si hay sesión activa.
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('miconsulta_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// GlobalExceptionHandler del backend siempre responde
// { timestamp, status, error, mensaje } — lo normalizamos aquí para que
// las pantallas solo tengan que leer error.mensaje.
client.interceptors.response.use(
  (response) => response,
  (error) => {
    const mensaje =
      error.response?.data?.mensaje ||
      error.response?.data?.error ||
      'Ocurrió un problema al conectar con el servidor. Intenta nuevamente.';
    return Promise.reject({ ...error, mensaje });
  }
);

export default client;
