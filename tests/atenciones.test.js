import { describe, expect, it } from 'vitest';

import { armarSolicitudAtencion, etiquetaTipoAtencion, validarAtencion } from '../src/utils/atenciones.js';

const HOY = '2026-12-16';
const base = { citaId: '', mascotaId: 5, tipo: 'CONSULTA_GENERAL', fecha: '2026-12-15', pesoKg: '', observaciones: '' };

describe('Validación del registro de atención', () => {
  it('un formulario completo no tiene errores', () => {
    expect(validarAtencion(base, HOY)).toEqual({});
  });

  it('exige una cita o una mascota', () => {
    expect(validarAtencion({ ...base, mascotaId: null }, HOY).mascotaId).toBeDefined();
    expect(validarAtencion({ ...base, mascotaId: null, citaId: 7 }, HOY).mascotaId).toBeUndefined();
  });

  it('exige tipo y fecha, y la fecha no puede ser futura', () => {
    expect(validarAtencion({ ...base, tipo: '' }, HOY).tipo).toBeDefined();
    expect(validarAtencion({ ...base, fecha: '' }, HOY).fecha).toBeDefined();
    expect(validarAtencion({ ...base, fecha: '2026-12-20' }, HOY).fecha).toMatch(/futura/);
  });

  it('el control de peso requiere peso y el peso debe estar entre 0,1 y 200', () => {
    expect(validarAtencion({ ...base, tipo: 'CONTROL_PESO' }, HOY).pesoKg).toBeDefined();
    expect(validarAtencion({ ...base, tipo: 'CONTROL_PESO', pesoKg: '8.5' }, HOY)).toEqual({});
    expect(validarAtencion({ ...base, pesoKg: '0' }, HOY).pesoKg).toBeDefined();
    expect(validarAtencion({ ...base, pesoKg: '250' }, HOY).pesoKg).toBeDefined();
  });

  it('limita las observaciones a 1000 caracteres', () => {
    expect(validarAtencion({ ...base, observaciones: 'a'.repeat(1001) }, HOY).observaciones).toBeDefined();
  });
});

describe('Solicitud enviada a ms-atenciones', () => {
  it('convierte a números y omite los campos vacíos', () => {
    expect(armarSolicitudAtencion({ ...base, citaId: '12', observaciones: '  ', pesoKg: '' })).toEqual({
      tipo: 'CONSULTA_GENERAL', fecha: '2026-12-15', citaId: 12, mascotaId: 5,
    });
  });

  it('incluye peso y observaciones cuando existen', () => {
    const c = armarSolicitudAtencion({ ...base, observaciones: ' ok ', pesoKg: '8.5' });
    expect(c.observaciones).toBe('ok');
    expect(c.pesoKg).toBe(8.5);
  });

  it('muestra la etiqueta legible del tipo', () => {
    expect(etiquetaTipoAtencion('CIRUGIA_MENOR')).toBe('Cirugía menor');
  });
});
