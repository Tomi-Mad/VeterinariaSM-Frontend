import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import Mensaje from '../../src/components/Mensaje.jsx';

describe('<Mensaje />', () => {
  it('no dibuja nada si no hay texto', () => {
    const { container } = render(<Mensaje tipo="danger">{''}</Mensaje>);
    expect(container).toBeEmptyDOMElement();
  });

  it('los errores usan role="alert" y los avisos role="status"', () => {
    const { rerender } = render(<Mensaje tipo="danger">Falló</Mensaje>);
    expect(screen.getByRole('alert')).toHaveTextContent('Falló');
    rerender(<Mensaje tipo="success">Listo</Mensaje>);
    expect(screen.getByRole('status')).toHaveTextContent('Listo');
  });

  it('el botón cerrar llama a alCerrar', () => {
    const alCerrar = vi.fn();
    render(<Mensaje tipo="info" alCerrar={alCerrar}>Hola</Mensaje>);
    screen.getByRole('button', { name: 'Cerrar' }).click();
    expect(alCerrar).toHaveBeenCalledTimes(1);
  });
});
