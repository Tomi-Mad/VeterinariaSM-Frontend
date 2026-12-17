import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import RutaProtegida from '../../src/components/RutaProtegida.jsx';

const auth = { usuario: null, rol: null, verificando: false };
vi.mock('../../src/context/AuthContext.jsx', () => ({ useAuth: () => auth }));

function montar(roles) {
  return render(
    <MemoryRouter initialEntries={['/reportes']}>
      <Routes>
        <Route path="/login" element={<p>Pantalla de login</p>} />
        <Route path="/reportes" element={<RutaProtegida roles={roles}><p>Contenido secreto</p></RutaProtegida>} />
      </Routes>
    </MemoryRouter>
  );
}

describe('<RutaProtegida />', () => {
  beforeEach(() => Object.assign(auth, { usuario: null, rol: null, verificando: false }));

  it('sin sesión redirige al login', () => {
    montar(['ADMINISTRADOR']);
    expect(screen.getByText('Pantalla de login')).toBeInTheDocument();
  });

  it('con sesión y rol permitido muestra el contenido', () => {
    Object.assign(auth, { usuario: { rol: 'ADMINISTRADOR' }, rol: 'ADMINISTRADOR' });
    montar(['ADMINISTRADOR', 'RECEPCIONISTA']);
    expect(screen.getByText('Contenido secreto')).toBeInTheDocument();
  });

  it('con sesión pero rol no permitido muestra el 403', () => {
    Object.assign(auth, { usuario: { rol: 'DUENO' }, rol: 'DUENO' });
    montar(['ADMINISTRADOR']);
    expect(screen.getByText('403')).toBeInTheDocument();
    expect(screen.queryByText('Contenido secreto')).not.toBeInTheDocument();
  });

  it('mientras valida la sesión muestra "Verificando sesión..."', () => {
    auth.verificando = true;
    montar(['ADMINISTRADOR']);
    expect(screen.getByText(/Verificando sesión/)).toBeInTheDocument();
  });
});
