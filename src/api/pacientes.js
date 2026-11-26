import client from './client';

export function obtenerPerfil() {
  return client.get('/api/v1/pacientes/me').then((r) => r.data);
}

export function actualizarContacto(correo, telefono) {
  return client.patch('/api/v1/pacientes/me/contacto', { correo, telefono }).then((r) => r.data);
}
