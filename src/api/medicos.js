import client from './client';

export function listarMedicos(idEspecialidad, desde) {
  return client.get('/api/v1/medicos', { params: { idEspecialidad, desde } }).then((r) => r.data);
}
