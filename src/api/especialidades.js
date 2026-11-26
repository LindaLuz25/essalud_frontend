import client from './client';

export function listarEspecialidades() {
  return client.get('/api/v1/especialidades').then((r) => r.data);
}

export function listarRequisitos(idEspecialidad) {
  return client.get(`/api/v1/especialidades/${idEspecialidad}/requisitos`).then((r) => r.data);
}
