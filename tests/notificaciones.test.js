import { describe, expect, it } from 'vitest';

import { resumenGeneracion } from '../src/utils/notificaciones.js';

describe('Resumen de la generación de avisos', () => {
  it('informa cuántos avisos se crearon', () => {
    expect(resumenGeneracion({ recordatoriosCitaNuevos: 2, vacunasPorVencerNuevas: 1 }))
      .toBe('Se generaron 2 recordatorio(s) de cita y 1 aviso(s) de vacuna.');
  });

  it('informa cuando no hay nada nuevo (por ejemplo, al repetir la generación)', () => {
    expect(resumenGeneracion({ recordatoriosCitaNuevos: 0, vacunasPorVencerNuevas: 0 }))
      .toBe('No hay avisos nuevos por generar.');
  });

  it('no falla sin respuesta', () => {
    expect(resumenGeneracion(null)).toBe('');
  });
});
