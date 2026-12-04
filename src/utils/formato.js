// Formateo uniforme de fechas y horas en todo el frontend.
// El backend envía fecha como "YYYY-MM-DD" y hora como "HH:mm:ss".

const MESES_CORTOS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'set', 'oct', 'nov', 'dic'];
export const MESES_LARGOS = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];
const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

// Se arma la fecha con componentes sueltos (no new Date("YYYY-MM-DD"))
// para que no se corra un día por el huso horario.
function aFecha(fechaIso) {
  const [anio, mes, dia] = fechaIso.split('-').map(Number);
  return new Date(anio, mes - 1, dia);
}

// "2026-12-15" -> "Mar 15 dic 2026"
export function formatearFecha(fechaIso) {
  if (!fechaIso) return '';
  const f = aFecha(fechaIso);
  return `${DIAS[f.getDay()].slice(0, 3)} ${f.getDate()} ${MESES_CORTOS[f.getMonth()]} ${f.getFullYear()}`;
}

// "2026-12-15" -> "Martes 15 de diciembre"
export function formatearFechaLarga(fechaIso) {
  if (!fechaIso) return '';
  const f = aFecha(fechaIso);
  return `${DIAS[f.getDay()]} ${f.getDate()} de ${MESES_LARGOS[f.getMonth()]}`;
}

// "14:30:00" -> "02:30 p. m."
export function formatearHora(hora) {
  if (!hora) return '';
  const [h, m] = hora.split(':').map(Number);
  const sufijo = h >= 12 ? 'p. m.' : 'a. m.';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${sufijo}`;
}

// Agrupa una lista de horarios por fecha, conservando el orden.
export function agruparPorFecha(items) {
  const mapa = new Map();
  for (const item of items) {
    if (!mapa.has(item.fecha)) mapa.set(item.fecha, []);
    mapa.get(item.fecha).push(item);
  }
  return Array.from(mapa.entries());
}
