import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import Notificaciones from '../../src/pages/comun/Notificaciones.jsx';

const auth = { rol: 'DUENO' };
vi.mock('../../src/context/AuthContext.jsx', () => ({ useAuth: () => auth }));

const marcarLeida = vi.fn(() => Promise.resolve({}));
vi.mock('../../src/api/index.js', () => ({
  notificacionesApi: {
    listar: () => Promise.resolve([
      { id: 1, tipo: 'RECORDATORIO_CITA', titulo: 'Recordatorio de cita para Firulais', mensaje: 'Mañana a las 10:00', leida: false, creadaEn: '2026-12-16T08:00:00' },
      { id: 2, tipo: 'VACUNA_POR_VENCER', titulo: 'Vacuna por vencer: Mishi', mensaje: 'Vence pronto', leida: true, creadaEn: '2026-12-15T08:00:00' },
    ]),
    marcarLeida: (...a) => marcarLeida(...a),
    leerTodas: () => Promise.resolve({}),
    generar: () => Promise.resolve({}),
  },
}));

describe('<Notificaciones />', () => {
  it('lista los avisos y ofrece "Marcar leído" solo en los no leídos', async () => {
    render(<Notificaciones />);
    expect(await screen.findByText('Recordatorio de cita para Firulais')).toBeInTheDocument();
    expect(screen.getByText('Vacuna por vencer: Mishi')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Marcar leído' })).toHaveLength(1);
  });

  it('el dueño no ve el botón de generar avisos', async () => {
    render(<Notificaciones />);
    await screen.findByText('Recordatorio de cita para Firulais');
    expect(screen.queryByRole('button', { name: /Generar avisos/ })).not.toBeInTheDocument();
  });

  it('al marcar un aviso llama a la API con su id', async () => {
    render(<Notificaciones />);
    (await screen.findByRole('button', { name: 'Marcar leído' })).click();
    await waitFor(() => expect(marcarLeida).toHaveBeenCalledWith(1));
  });
});
