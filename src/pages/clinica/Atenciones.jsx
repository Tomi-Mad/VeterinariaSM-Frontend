import { useEffect, useMemo, useState } from 'react';

import { atencionesApi, citasApi } from '../../api/index.js';
import { mensajeDeError } from '../../api/http.js';
import Cargando from '../../components/Cargando.jsx';
import Mensaje from '../../components/Mensaje.jsx';
import SelectorMascota from '../../components/SelectorMascota.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import useCargar from '../../hooks/useCargar.js';
import {
  TIPOS_ATENCION,
  armarSolicitudAtencion,
  etiquetaTipoAtencion,
  validarAtencion,
} from '../../utils/atenciones.js';
import { fechaISOHoy, formatearFecha } from '../../utils/formato.js';
import { ROLES, esClinico } from '../../utils/roles.js';

const FORM_VACIO = () => ({ origen: 'cita', citaId: '', mascotaId: null, tipo: '', fecha: fechaISOHoy(), pesoKg: '', observaciones: '' });

/** Atenciones (ms-atenciones): el veterinario registra el servicio prestado; el dueño ve las de sus mascotas. */
export default function Atenciones() {
  const { rol } = useAuth();
  const puedeRegistrar = esClinico(rol);
  const [filtroTipo, setFiltroTipo] = useState('');
  const [form, setForm] = useState(FORM_VACIO);
  const [errores, setErrores] = useState({});
  const [mensaje, setMensaje] = useState({ tipo: '', texto: '' });
  const [enviando, setEnviando] = useState(false);

  const atenciones = useCargar(() => atencionesApi.listar({ tipo: filtroTipo || undefined }), [filtroTipo]);
  const citas = useCargar(() => citasApi.listar({ estado: 'CONFIRMADA' }), [], { habilitado: puedeRegistrar });

  useEffect(() => {
    document.title = 'Atenciones | Veterinaria San Marcos';
  }, []);

  const citasConfirmadas = useMemo(() => citas.datos ?? [], [citas.datos]);

  function cambiar(campo, valor) {
    setForm((f) => ({ ...f, [campo]: valor }));
  }

  function elegirCita(id) {
    const cita = citasConfirmadas.find((c) => String(c.id) === String(id));
    setForm((f) => ({ ...f, citaId: id, mascotaId: cita ? cita.mascotaId : null }));
  }

  async function enviar(e) {
    e.preventDefault();
    const datos = { ...form, citaId: form.origen === 'cita' ? form.citaId : '', mascotaId: form.mascotaId };
    const errs = validarAtencion(datos);
    setErrores(errs);
    setMensaje({ tipo: '', texto: '' });
    if (Object.keys(errs).length > 0) return;

    setEnviando(true);
    try {
      await atencionesApi.crear(armarSolicitudAtencion(datos));
      setMensaje({
        tipo: 'success',
        texto: datos.citaId ? 'Atención registrada. La cita quedó como ATENDIDA.' : 'Atención registrada.',
      });
      setForm(FORM_VACIO());
      atenciones.recargar();
      if (puedeRegistrar) citas.recargar();
    } catch (err) {
      setMensaje({ tipo: 'danger', texto: mensajeDeError(err) });
    } finally {
      setEnviando(false);
    }
  }

  async function eliminar(id) {
    if (!window.confirm('¿Eliminar este registro de atención?')) return;
    try {
      await atencionesApi.eliminar(id);
      atenciones.recargar();
    } catch (err) {
      setMensaje({ tipo: 'danger', texto: mensajeDeError(err) });
    }
  }

  return (
    <main className="contenido-main container py-4">
      <h1 className="h3 mb-3">Atenciones</h1>

      {puedeRegistrar && (
        <form onSubmit={enviar} noValidate className="bg-white rounded shadow-sm p-3 mb-4">
          <h2 className="h5">Registrar atención</h2>
          <p className="text-secondary small">
            Al registrar una atención ligada a una cita confirmada, la cita se marca como atendida automáticamente.
          </p>

          <div className="mb-3">
            <div className="form-check form-check-inline">
              <input className="form-check-input" type="radio" id="origen-cita" name="origen" checked={form.origen === 'cita'}
                onChange={() => setForm({ ...form, origen: 'cita', mascotaId: null, citaId: '' })} />
              <label className="form-check-label" htmlFor="origen-cita">Desde una cita confirmada</label>
            </div>
            <div className="form-check form-check-inline">
              <input className="form-check-input" type="radio" id="origen-sin" name="origen" checked={form.origen === 'sin'}
                onChange={() => setForm({ ...form, origen: 'sin', citaId: '', mascotaId: null })} />
              <label className="form-check-label" htmlFor="origen-sin">Paciente sin cita</label>
            </div>
          </div>

          <div className="row g-3">
            <div className="col-12 col-md-6">
              {form.origen === 'cita' ? (
                <>
                  <label htmlFor="at-cita" className="form-label fw-semibold">Cita confirmada <span className="text-danger">*</span></label>
                  {citas.cargando ? <Cargando texto="Cargando citas..." /> : (
                    <select id="at-cita" className={`form-select ${errores.mascotaId ? 'is-invalid' : ''}`}
                      value={form.citaId} onChange={(e) => elegirCita(e.target.value)}>
                      <option value="">-- Selecciona una cita --</option>
                      {citasConfirmadas.map((c) => (
                        <option key={c.id} value={c.id}>
                          #{c.id} · {c.mascotaNombre} · {formatearFecha(c.fecha)} {c.hora} · {c.motivo}
                        </option>
                      ))}
                    </select>
                  )}
                  {citasConfirmadas.length === 0 && !citas.cargando && (
                    <div className="form-text">No hay citas confirmadas pendientes de atención.</div>
                  )}
                </>
              ) : (
                <SelectorMascota id="at-mascota" valor={form.mascotaId} onCambio={(id) => cambiar('mascotaId', id)} requerido={false} />
              )}
              {errores.mascotaId && <div className="text-danger small mt-1">{errores.mascotaId}</div>}
            </div>

            <div className="col-6 col-md-3">
              <label htmlFor="at-tipo" className="form-label fw-semibold">Tipo <span className="text-danger">*</span></label>
              <select id="at-tipo" className={`form-select ${errores.tipo ? 'is-invalid' : ''}`}
                value={form.tipo} onChange={(e) => cambiar('tipo', e.target.value)}>
                <option value="">-- Tipo --</option>
                {TIPOS_ATENCION.map((t) => <option key={t.valor} value={t.valor}>{t.etiqueta}</option>)}
              </select>
              <div className="invalid-feedback">{errores.tipo}</div>
            </div>

            <div className="col-6 col-md-3">
              <label htmlFor="at-fecha" className="form-label fw-semibold">Fecha <span className="text-danger">*</span></label>
              <input id="at-fecha" type="date" max={fechaISOHoy()} className={`form-control ${errores.fecha ? 'is-invalid' : ''}`}
                value={form.fecha} onChange={(e) => cambiar('fecha', e.target.value)} />
              <div className="invalid-feedback">{errores.fecha}</div>
            </div>

            <div className="col-6 col-md-3">
              <label htmlFor="at-peso" className="form-label fw-semibold">Peso (kg)</label>
              <input id="at-peso" type="number" step="0.01" className={`form-control ${errores.pesoKg ? 'is-invalid' : ''}`}
                value={form.pesoKg} onChange={(e) => cambiar('pesoKg', e.target.value)} />
              <div className="invalid-feedback">{errores.pesoKg}</div>
            </div>

            <div className="col-12 col-md-9">
              <label htmlFor="at-obs" className="form-label fw-semibold">Observaciones</label>
              <textarea id="at-obs" rows={2} maxLength={1000} className={`form-control ${errores.observaciones ? 'is-invalid' : ''}`}
                value={form.observaciones} onChange={(e) => cambiar('observaciones', e.target.value)} />
              <div className="invalid-feedback">{errores.observaciones}</div>
            </div>
          </div>

          <div className="mt-3">
            <button type="submit" className="btn btn-primary" disabled={enviando}>
              {enviando ? 'Guardando...' : 'Registrar atención'}
            </button>
          </div>
        </form>
      )}

      <Mensaje tipo={mensaje.tipo || 'info'}>{mensaje.texto}</Mensaje>

      <div className="d-flex flex-wrap gap-2 align-items-end mb-3">
        <div>
          <label htmlFor="filtro-tipo" className="form-label mb-0 small">Filtrar por tipo</label>
          <select id="filtro-tipo" className="form-select form-select-sm" value={filtroTipo} onChange={(e) => setFiltroTipo(e.target.value)}>
            <option value="">Todos</option>
            {TIPOS_ATENCION.map((t) => <option key={t.valor} value={t.valor}>{t.etiqueta}</option>)}
          </select>
        </div>
      </div>

      <Mensaje tipo="danger">{atenciones.error}</Mensaje>
      {atenciones.cargando ? <Cargando /> : (
        <div className="table-responsive">
          <table className="table table-striped align-middle bg-white">
            <thead>
              <tr>
                <th>Fecha</th><th>Mascota</th><th>Tipo</th><th>Veterinario</th>
                <th className="text-end">Peso</th><th>Cita</th><th>Observaciones</th>
                {rol === ROLES.ADMIN && <th><span className="visually-hidden">Acciones</span></th>}
              </tr>
            </thead>
            <tbody>
              {(atenciones.datos ?? []).length === 0 && (
                <tr><td colSpan={8} className="text-center text-secondary">No hay atenciones registradas.</td></tr>
              )}
              {(atenciones.datos ?? []).map((a) => (
                <tr key={a.id}>
                  <td>{formatearFecha(a.fecha)}</td>
                  <td>{a.mascotaNombre}</td>
                  <td>{etiquetaTipoAtencion(a.tipo)}</td>
                  <td>{a.veterinarioEmail}</td>
                  <td className="text-end">{a.pesoKg != null ? `${a.pesoKg} kg` : '—'}</td>
                  <td>{a.citaId ? `#${a.citaId}` : 'Sin cita'}</td>
                  <td>{a.observaciones || '—'}</td>
                  {rol === ROLES.ADMIN && (
                    <td><button type="button" className="btn btn-sm btn-outline-danger" onClick={() => eliminar(a.id)}>Eliminar</button></td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
