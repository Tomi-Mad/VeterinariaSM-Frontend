import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Nav } from 'react-bootstrap';

import { notificacionesApi } from '../api/index.js';

const CADA_MS = 60000;

/**
 * Enlace "Avisos" del menú con el número de avisos sin leer.
 * Consulta ms-notificaciones cada minuto; si el servicio no responde, simplemente no muestra el número.
 */
export default function CampanaAvisos() {
  const [cantidad, setCantidad] = useState(0);

  useEffect(() => {
    let activo = true;
    const cargar = () =>
      notificacionesApi
        .cantidadNoLeidas()
        .then((r) => activo && setCantidad(r?.cantidad ?? 0))
        .catch(() => activo && setCantidad(0));
    cargar();
    const timer = setInterval(cargar, CADA_MS);
    window.addEventListener('avisos-actualizados', cargar);
    return () => {
      activo = false;
      clearInterval(timer);
      window.removeEventListener('avisos-actualizados', cargar);
    };
  }, []);

  return (
    <Nav.Link as={NavLink} to="/notificaciones" aria-label={`Avisos, ${cantidad} sin leer`}>
      Avisos
      {cantidad > 0 && <span className="badge rounded-pill text-bg-danger ms-1">{cantidad}</span>}
    </Nav.Link>
  );
}
