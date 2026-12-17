import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import Navegacion from '../../src/components/Navegacion.jsx';

const auth = { usuario: null, rol: null, logout: vi.fn() };
vi.mock('../../src/context/AuthContext.jsx', () => ({ useAuth: () => auth }));
vi.mock('../../src/api/index.js', () => ({
  notificacionesApi: { cantidadNoLeidas: () => Promise.resolve({ cantidad: 3 }) },
}));

function montar() {
  return render(<MemoryRouter><Navegacion /></MemoryRouter>);
}

describe('<Navegacion /> según el rol', () => {
  beforeEach(() => Object.assign(auth, { usuario: null, rol: null }));

  it('sin sesión ofrece iniciar sesión y registrarse, sin menús internos', () => {
    montar();
    expect(screen.getByText('Iniciar sesión')).toBeInTheDocument();
    expect(screen.getByText('Registrarse')).toBeInTheDocument();
    expect(screen.queryByText('Administración')).not.toBeInTheDocument();
    expect(screen.queryByText('Avisos', { exact: false })).not.toBeInTheDocument();
  });

  it('el administrador ve Clínica y Administración', () => {
    Object.assign(auth, { usuario: { nombre: 'Ana', apellido: 'Admin', rol: 'ADMINISTRADOR' }, rol: 'ADMINISTRADOR' });
    montar();
    expect(screen.getByText('Clínica')).toBeInTheDocument();
    expect(screen.getByText('Administración')).toBeInTheDocument();
  });

  it('el dueño ve Mis mascotas y no ve Administración', () => {
    Object.assign(auth, { usuario: { nombre: 'Juan', apellido: 'Pérez', rol: 'DUENO' }, rol: 'DUENO' });
    montar();
    expect(screen.getByText('Mis mascotas')).toBeInTheDocument();
    expect(screen.queryByText('Administración')).not.toBeInTheDocument();
  });

  it('con sesión muestra la campana de avisos con el número de no leídos', async () => {
    Object.assign(auth, { usuario: { nombre: 'Juan', apellido: 'Pérez', rol: 'DUENO' }, rol: 'DUENO' });
    montar();
    expect(await screen.findByText('3')).toBeInTheDocument();
  });
});
