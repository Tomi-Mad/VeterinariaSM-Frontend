import { useEffect, useState } from 'react';

import { notificacionesApi } from '../../api/index.js';
import { mensajeDeError } from '../../api/http.js';
import Cargando from '../../components/Cargando.jsx';
import Mensaje from '../../components/Mensaje.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import useCargar from '../../hooks/useCargar.js';
import { ETIQUETA_TIPO_NOTIFICACION, resumenGeneracion } from '../../utils/notificaciones.js';
import { ROLES } from '../../utils/roles.js';

/** Bandeja de avisos (ms-notificaciones). Administrador y Recepcionista pueden generar los avisos del día. */
export default function Notificaciones() {
  const { rol } = useAuth();
  const puedeGenerar = rol === ROLES.ADMIN || rol === ROLES.RECEPCION;
  const { datos, cargando, error, recargar } = useCargar(() => notificacionesApi.listar(), []);
  const [mensaje, setMensaje] = useState({ tipo: '', texto: '' });
  const [generando, setGenerando] = useState(false);

  useEffect(() => {
    document.title = 'Avisos | Veterinaria San Marcos';
  }, []);

  function avisarCambio() {
    window.dispatchEvent(new Event('avisos-actualizados'));
  }

  async function accion(fn, textoOk) {
    try {
      const r = await fn();
      if (textoOk) setMensaje({ tipo: 'success', texto: typeof textoOk === 'function' ? textoOk(r) : textoOk });
      await recargar();
      avisarCambio();
    } catch (e) {
      setMensaje({ tipo: 'danger', texto: mensajeDeError(e) });
    }
  }

  async function generar() {
    setGenerando(true);
    setMensaje({ tipo: '', texto: '' });
    await accion(() => notificacionesApi.generar(), (r) =>
      `${resumenGeneracion(r)}${r.advertencias?.length ? ` Advertencias: ${r.advertencias.join(' · ')}` : ''}`);
    setGenerando(false);
  }

  const lista = datos ?? [];

  return (
    <main className="contenido-main container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
        <h1 className="h3 mb-0">Avisos</h1>
        <div className="d-flex gap-2">
          {puedeGenerar && (
            <button type="button" className="btn btn-primary" onClick={generar} disabled={generando}>
              {generando ? 'Generando...' : 'Generar avisos de hoy'}
            </button>
          )}
          <button type="button" className="btn btn-outline-secondary"
            onClick={() => accion(() => notificacionesApi.leerTodas(), 'Todos los avisos quedaron como leídos.')}>
            Marcar todos como leídos
          </button>
        </div>
      </div>

      {puedeGenerar && (
        <p className="text-secondary small">
          Los avisos se generan solos todos los días a las 08:00: recordatorio de las citas confirmadas de mañana y vacunas que vencen en los próximos 30 días.
        </p>
      )}

      <Mensaje tipo={mensaje.tipo || 'info'} alCerrar={() => setMensaje({ tipo: '', texto: '' })}>{mensaje.texto}</Mensaje>
      <Mensaje tipo="danger">{error}</Mensaje>

      {cargando ? <Cargando /> : (
        <ul className="list-group">
          {lista.length === 0 && <li className="list-group-item text-secondary">No tienes avisos.</li>}
          {lista.map((n) => (
            <li key={n.id} className={`list-group-item d-flex justify-content-between align-items-start gap-3 ${n.leida ? '' : 'list-group-item-warning'}`}>
              <div>
                <span className="badge text-bg-secondary me-2">{ETIQUETA_TIPO_NOTIFICACION[n.tipo] ?? n.tipo}</span>
                <strong>{n.titulo}</strong>
                <p className="mb-1">{n.mensaje}</p>
                <small className="text-secondary">{new Date(n.creadaEn).toLocaleString('es-CL')}</small>
              </div>
              {!n.leida && (
                <button type="button" className="btn btn-sm btn-outline-dark text-nowrap"
                  onClick={() => accion(() => notificacionesApi.marcarLeida(n.id))}>
                  Marcar leído
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
