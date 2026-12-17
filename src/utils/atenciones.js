// Utilidades de la pantalla de atenciones (ms-atenciones). Se mantienen aparte para poder probarlas con Vitest.

export const TIPOS_ATENCION = [
  { valor: 'CONSULTA_GENERAL', etiqueta: 'Consulta general' },
  { valor: 'VACUNACION', etiqueta: 'Vacunación' },
  { valor: 'CIRUGIA_MENOR', etiqueta: 'Cirugía menor' },
  { valor: 'DESPARASITACION', etiqueta: 'Desparasitación' },
  { valor: 'CONTROL_PESO', etiqueta: 'Control de peso' },
];

export function etiquetaTipoAtencion(valor) {
  return TIPOS_ATENCION.find((t) => t.valor === valor)?.etiqueta ?? valor ?? '';
}

/**
 * Valida el formulario de registro de atención con las mismas reglas del backend.
 * Devuelve un objeto { campo: mensaje }; vacío si todo está bien.
 */
export function validarAtencion(datos, hoy = new Date().toISOString().slice(0, 10)) {
  const errores = {};
  if (!datos.citaId && !datos.mascotaId) {
    errores.mascotaId = 'Elige una cita confirmada o una mascota (paciente sin cita).';
  }
  if (!datos.tipo) errores.tipo = 'Selecciona el tipo de atención.';
  if (!datos.fecha) errores.fecha = 'La fecha es obligatoria.';
  else if (datos.fecha > hoy) errores.fecha = 'La fecha no puede ser futura.';
  if ((datos.observaciones ?? '').length > 1000) errores.observaciones = 'Máximo 1000 caracteres.';

  const peso = datos.pesoKg === '' || datos.pesoKg == null ? null : Number(datos.pesoKg);
  if (datos.tipo === 'CONTROL_PESO' && peso === null) {
    errores.pesoKg = 'El control de peso requiere indicar el peso.';
  } else if (peso !== null && (Number.isNaN(peso) || peso < 0.1 || peso > 200)) {
    errores.pesoKg = 'El peso debe estar entre 0,1 y 200 kg.';
  }
  return errores;
}

/** Arma el cuerpo JSON que espera POST /api/atenciones (omite lo vacío). */
export function armarSolicitudAtencion(datos) {
  const cuerpo = { tipo: datos.tipo, fecha: datos.fecha };
  if (datos.citaId) cuerpo.citaId = Number(datos.citaId);
  if (datos.mascotaId) cuerpo.mascotaId = Number(datos.mascotaId);
  if (datos.observaciones?.trim()) cuerpo.observaciones = datos.observaciones.trim();
  if (datos.pesoKg !== '' && datos.pesoKg != null) cuerpo.pesoKg = Number(datos.pesoKg);
  return cuerpo;
}
