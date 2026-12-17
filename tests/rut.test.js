import { formatearRut, normalizarRut, rutValido } from '../src/utils/rut.js';

describe('Utilidades de RUT', () => {
  it('normaliza puntos, espacios y guion', () => {
    expect(normalizarRut('12.345.678-5')).toBe('12345678-5');
    expect(normalizarRut('123456785')).toBe('12345678-5');
    expect(normalizarRut(' 7.654.321-6 ')).toBe('7654321-6');
  });

  it('valida el dígito verificador', () => {
    expect(rutValido('12.345.678-5')).toBe(true);
    expect(rutValido('11111111-1')).toBe(true);
    expect(rutValido('7654321-6')).toBe(true);
    expect(rutValido('12345678-9')).toBe(false);
  });

  it('rechaza formatos inválidos', () => {
    expect(rutValido('')).toBe(false);
    expect(rutValido('abc')).toBe(false);
    expect(rutValido('1-9')).toBe(false);
    expect(rutValido(null)).toBe(false);
  });

  it('formatea para mostrar en pantalla', () => {
    expect(formatearRut('123456785')).toBe('12.345.678-5');
    expect(formatearRut('7654321-6')).toBe('7.654.321-6');
  });
});
