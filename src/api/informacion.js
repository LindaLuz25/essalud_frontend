import client from './client';

export function listarInformacion(categoria) {
  return client.get('/api/v1/informacion', { params: { categoria } }).then((r) => r.data);
}
