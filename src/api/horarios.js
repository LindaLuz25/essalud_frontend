import client from './client';

export function buscarHorarios(params) {
  return client.get('/api/v1/horarios', { params }).then((r) => r.data);
}

// HU-13: agenda institucional vigente de un médico para un mes (anio + mes,
// mes de 1 a 12). Solo consulta — no reserva ningún cupo.
export function consultarAgendaMedico({ cmpMedico, anio, mes }) {
  return client.get('/api/v1/horarios/agenda', { params: { cmpMedico, anio, mes } }).then((r) => r.data);
}
