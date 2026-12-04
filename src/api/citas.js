import client from './client';

export function agendarCita(idHorario) {
  return client.post('/api/v1/citas', null, { params: { idHorario } }).then((r) => r.data);
}

// El paciente puede cancelar su cita mientras todavía no haya ocurrido.
export function cancelarCita(idCita, motivo) {
  return client
    .patch(`/api/v1/citas/${idCita}/cancelar`, null, { params: { motivo } })
    .then((r) => r.data);
}

export function misCitas() {
  return client.get('/api/v1/citas/mis-citas').then((r) => r.data);
}

// HU-11: el área administrativa (EFI) propuso una o varias opciones de
// horario para reprogramar la cita; el paciente elige UNA (queda pendiente
// de asistencia en ese horario, las demás opciones se liberan) o rechaza
// todas (queda CANCELADA).
export function aceptarReprogramacion(idCita, idHorarioElegido) {
  return client
    .patch(`/api/v1/citas/${idCita}/aceptar-reprogramacion`, null, { params: { idHorarioElegido } })
    .then((r) => r.data);
}

export function rechazarReprogramacion(idCita) {
  return client.patch(`/api/v1/citas/${idCita}/rechazar-reprogramacion`).then((r) => r.data);
}
