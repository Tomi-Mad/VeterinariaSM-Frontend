import { useEffect, useState } from 'react';

import { consolidadoApi } from '../../api/index.js';
import { mensajeDeError } from '../../api/http.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { ROLES } from '../../utils/roles.js';
import { etiquetaTipoAtencion } from '../../utils/atenciones.js';
import Cargando from '../../components/Cargando.jsx';
import Mensaje from '../../components/Mensaje.jsx';
import useCargar from '../../hooks/useCargar.js';
import { ETIQUETA_ESTADO } from '../../utils/agenda.js';
import { formatearFecha } from '../../utils/formato.js';

function Tarjeta({ titulo, valor, detalle }) {
  return (
    <div className="col-6 col-lg-3">
      <div className="card h-100">
        <div className="card-body">
          <p className="text-secondary mb-1 small">{titulo}</p>
          <p className="h2 mb-0">{valor ?? '—'}</p>
          {detalle && <small className="text-secondary">{detalle}</small>}
        </div>
      </div>
    </div>
  );
}

/**
 * Reporte consolidado (ms-reportes): combina pacientes, citas y atenciones en un solo llamado.
 * Si un microservicio no responde, se muestra el resto con una advertencia. Permite guardar el reporte (snapshot).
 */
export default function Reportes() {
  const [filtro, setFiltro] = useState({ desde: '', hasta: '' });
  const [aplicado, setAplicado] = useState({ desde: '', hasta: '' });
  const [errorFiltro, setErrorFiltro] = useState('');

  const params = { desde: aplicado.desde || undefined, hasta: aplicado.hasta || undefined };
  const { rol } = useAuth();
  const reporte = useCargar(() => consolidadoApi.consolidado(params), [aplicado]);
  const guardados = useCargar(() => consolidadoApi.snapshots(), []);
  const [titulo, setTitulo] = useState('');
  const [aviso, setAviso] = useState({ tipo: '', texto: '' });

  useEffect(() => {
    document.title = 'Reportes | Veterinaria San Marcos';
  }, []);

  function aplicar(e) {
    e.preventDefault();
    if (filtro.desde && filtro.hasta && filtro.desde > filtro.hasta) {
      return setErrorFiltro('La fecha "desde" no puede ser posterior a "hasta".');
    }
    setErrorFiltro('');
    setAplicado(filtro);
  }

  async function guardar(e) {
    e.preventDefault();
    if (!titulo.trim()) return setAviso({ tipo: 'danger', texto: 'Escribe un título para guardar el reporte.' });
    try {
      await consolidadoApi.guardar({ titulo: titulo.trim(), desde: aplicado.desde || undefined, hasta: aplicado.hasta || undefined });
      setTitulo('');
      setAviso({ tipo: 'success', texto: 'Reporte guardado.' });
      guardados.recargar();
    } catch (err) {
      setAviso({ tipo: 'danger', texto: mensajeDeError(err) });
    }
  }

  async function eliminar(id) {
    if (!window.confirm('¿Eliminar este reporte guardado?')) return;
    try {
      await consolidadoApi.eliminar(id);
      guardados.recargar();
    } catch (err) {
      setAviso({ tipo: 'danger', texto: mensajeDeError(err) });
    }
  }

  const r = reporte.datos;
  const p = r?.pacientes;
  const c = r?.citas;
  const a = r?.atenciones;
  const resumen = r?.resumen;

  return (
    <main className="contenido-main container py-4">
      <h1 className="h3 mb-3">Reportes</h1>

      <form onSubmit={aplicar} className="bg-white rounded shadow-sm p-3 mb-4">
        <div className="row g-2 align-items-end">
          <div className="col-6 col-md-3">
            <label htmlFor="rep-desde" className="form-label">Desde</label>
            <input id="rep-desde" type="date" className="form-control" value={filtro.desde}
              onChange={(e) => setFiltro({ ...filtro, desde: e.target.value })} />
          </div>
          <div className="col-6 col-md-3">
            <label htmlFor="rep-hasta" className="form-label">Hasta</label>
            <input id="rep-hasta" type="date" className="form-control" value={filtro.hasta}
              onChange={(e) => setFiltro({ ...filtro, hasta: e.target.value })} />
          </div>
          <div className="col-12 col-md-3">
            <button type="submit" className="btn btn-primary w-100">Generar reporte</button>
          </div>
        </div>
        <div className="form-text">Sin fechas: últimos 30 días.</div>
        <Mensaje tipo="danger">{errorFiltro}</Mensaje>
      </form>

      <Mensaje tipo="danger">{reporte.error}</Mensaje>
      {(r?.advertencias ?? []).map((adv) => <Mensaje key={adv} tipo="warning">{adv}</Mensaje>)}

      <div className="row g-3 mb-4">
        <Tarjeta titulo="Pacientes nuevos" valor={resumen?.pacientesNuevos} />
        <Tarjeta titulo="Atenciones registradas" valor={resumen?.atencionesRegistradas} detalle="Servicios prestados (ms-atenciones)" />
        <Tarjeta titulo="Citas en el período" valor={resumen?.citasTotales} />
        <Tarjeta titulo="Tasa de inasistencia" valor={resumen?.tasaInasistenciaPorcentaje != null ? `${resumen.tasaInasistenciaPorcentaje}%` : null}
          detalle="No asistió / (atendidas + no asistió)" />
      </div>

      <div className="row g-4">
        <section className="col-12 col-lg-6">
          <h2 className="h5">Pacientes y atenciones por mes</h2>
          {reporte.cargando ? <Cargando /> : p && (
            <div className="table-responsive">
              <table className="table table-sm table-striped bg-white">
                <thead><tr><th>Mes</th><th className="text-end">Pacientes nuevos</th><th className="text-end">Atenciones</th></tr></thead>
                <tbody>
                  {p.porMes.map((m) => (
                    <tr key={m.mes}><td>{m.mes}</td><td className="text-end">{m.pacientesNuevos}</td><td className="text-end">{m.atenciones}</td></tr>
                  ))}
                </tbody>
              </table>
              <small className="text-secondary">Período: {formatearFecha(p.desde)} al {formatearFecha(p.hasta)}</small>
            </div>
          )}
        </section>

        <section className="col-12 col-lg-6">
          <h2 className="h5">Citas por estado</h2>
          {reporte.cargando ? <Cargando /> : c && (
            <div className="bg-white rounded border p-3">
              {Object.entries(c.porEstado).map(([estado, n]) => (
                <div key={estado} className="mb-2">
                  <div className="d-flex justify-content-between small">
                    <span>{ETIQUETA_ESTADO[estado]}</span><strong>{n}</strong>
                  </div>
                  <div className="progress" role="progressbar" aria-label={ETIQUETA_ESTADO[estado]} aria-valuenow={n} aria-valuemin="0" aria-valuemax={c.total}>
                    <div className="progress-bar" style={{ width: `${c.total ? (n * 100) / c.total : 0}%` }} />
                  </div>
                </div>
              ))}
              <small className="text-secondary">Período: {formatearFecha(c.desde)} al {formatearFecha(c.hasta)}</small>
            </div>
          )}
        </section>
      </div>
      <div className="row g-4 mt-1">
        <section className="col-12 col-lg-6">
          <h2 className="h5">Atenciones por tipo</h2>
          {reporte.cargando ? <Cargando /> : a && (
            <div className="bg-white rounded border p-3">
              {Object.entries(a.porTipo ?? {}).map(([tipo, n]) => (
                <div key={tipo} className="d-flex justify-content-between small mb-1">
                  <span>{etiquetaTipoAtencion(tipo)}</span><strong>{n}</strong>
                </div>
              ))}
              <hr className="my-2" />
              <div className="small text-secondary">Con cita: {a.conCita} · Sin cita: {a.sinCita}</div>
            </div>
          )}
        </section>

        <section className="col-12 col-lg-6">
          <h2 className="h5">Reportes guardados</h2>
          <form onSubmit={guardar} className="input-group mb-2">
            <input type="text" className="form-control" placeholder="Título (ej. Cierre de mes)" aria-label="Título del reporte"
              value={titulo} maxLength={120} onChange={(e) => setTitulo(e.target.value)} />
            <button type="submit" className="btn btn-outline-primary">Guardar este reporte</button>
          </form>
          <Mensaje tipo={aviso.tipo || 'info'}>{aviso.texto}</Mensaje>
          <ul className="list-group">
            {(guardados.datos ?? []).length === 0 && <li className="list-group-item text-secondary">Aún no hay reportes guardados.</li>}
            {(guardados.datos ?? []).map((g) => (
              <li key={g.id} className="list-group-item d-flex justify-content-between align-items-center">
                <span>
                  <strong>{g.titulo}</strong><br />
                  <small className="text-secondary">{formatearFecha(g.desde)} al {formatearFecha(g.hasta)} · {g.creadoPor}</small>
                </span>
                {rol === ROLES.ADMIN && (
                  <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => eliminar(g.id)}>Eliminar</button>
                )}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
