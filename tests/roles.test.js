import { ACCESO, ROLES, esClinico, esPersonal, puedeAcceder } from '../src/utils/roles.js';

describe('Control de acceso por rol (frontend)', () => {
  it('el administrador accede a la administración; los demás no', () => {
    expect(puedeAcceder('/usuarios', ROLES.ADMIN)).toBe(true);
    expect(puedeAcceder('/usuarios', ROLES.RECEPCION)).toBe(false);
    expect(puedeAcceder('/usuarios', ROLES.VETERINARIO)).toBe(false);
    expect(puedeAcceder('/usuarios', ROLES.DUENO)).toBe(false);
  });

  it('el dueño solo ve sus mascotas, citas y perfil', () => {
    expect(puedeAcceder('/mis-mascotas', ROLES.DUENO)).toBe(true);
    expect(puedeAcceder('/agendar', ROLES.DUENO)).toBe(true);
    expect(puedeAcceder('/perfil', ROLES.DUENO)).toBe(true);
    expect(puedeAcceder('/pacientes', ROLES.DUENO)).toBe(false);
    expect(puedeAcceder('/historial', ROLES.DUENO)).toBe(false);
    expect(puedeAcceder('/reportes', ROLES.DUENO)).toBe(false);
  });

  it('la recepción gestiona pacientes y reportes pero no escribe en la ficha clínica', () => {
    expect(puedeAcceder('/pacientes', ROLES.RECEPCION)).toBe(true);
    expect(puedeAcceder('/reportes', ROLES.RECEPCION)).toBe(true);
    expect(puedeAcceder('/nueva-vacuna', ROLES.RECEPCION)).toBe(false);
  });

  it('el veterinario escribe en la ficha clínica', () => {
    ['/nueva-vacuna', '/nueva-receta', '/nuevo-diagnostico', '/nuevo-examen'].forEach((ruta) => {
      expect(puedeAcceder(ruta, ROLES.VETERINARIO)).toBe(true);
    });
    expect(puedeAcceder('/gestion', ROLES.VETERINARIO)).toBe(false);
  });

  it('sin rol no se accede a rutas protegidas, pero sí a las públicas', () => {
    expect(puedeAcceder('/perfil', null)).toBe(false);
    expect(puedeAcceder('/nosotros', null)).toBe(true);
    expect(puedeAcceder('/login', undefined)).toBe(true);
  });

  it('todas las rutas protegidas definen al menos un rol', () => {
    Object.entries(ACCESO).forEach(([, roles]) => expect(roles.length).toBeGreaterThan(0));
  });

  it('clasifica personal y personal clínico', () => {
    expect(esPersonal(ROLES.DUENO)).toBe(false);
    expect(esPersonal(ROLES.RECEPCION)).toBe(true);
    expect(esClinico(ROLES.RECEPCION)).toBe(false);
    expect(esClinico(ROLES.VETERINARIO)).toBe(true);
  });
});
