export const ETIQUETA_TIPO_NOTIFICACION = {
  RECORDATORIO_CITA: 'Recordatorio de cita',
  VACUNA_POR_VENCER: 'Vacuna por vencer',
};

/** Texto de resultado tras generar avisos (botón del personal). */
export function resumenGeneracion(r) {
  if (!r) return '';
  const nuevos = (r.recordatoriosCitaNuevos ?? 0) + (r.vacunasPorVencerNuevas ?? 0);
  if (nuevos === 0) return 'No hay avisos nuevos por generar.';
  return `Se generaron ${r.recordatoriosCitaNuevos} recordatorio(s) de cita y ${r.vacunasPorVencerNuevas} aviso(s) de vacuna.`;
}
