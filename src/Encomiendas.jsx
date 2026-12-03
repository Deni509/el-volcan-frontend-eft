import React, { useEffect, useState } from 'react';
import { Alert, Badge, Button, Col, Form, Nav, Row, Table } from 'react-bootstrap';
import { api } from './api';
import { useSession } from './Auth';

const ESTADOS = ['En Recepción', 'En Despacho', 'En Tránsito', 'Entregado'];
const initial = nombre => ({ remitente: nombre || '', destinatario: '', direccionDestino: '', descripcion: '', estado: 'En Recepción', clienteId: '' });

export default function Encomiendas() {
  const { user } = useSession(); const admin = user?.rol === 'ADMIN';
  const [tab, setTab] = useState(user ? 'gestion' : 'seguimiento');
  const [form, setForm] = useState(() => initial(user?.nombre)); const [editing, setEditing] = useState(null);
  const [lista, setLista] = useState([]); const [users, setUsers] = useState([]); const [codigo, setCodigo] = useState(''); const [resultado, setResultado] = useState(null);
  const [loading, setLoading] = useState(!!user); const [busy, setBusy] = useState(false); const [error, setError] = useState(''); const [message, setMessage] = useState('');
  useEffect(() => {
    let alive = true;
    if (user) api('/encomiendas').then(d => { if (alive) setLista(d); }).catch(e => { if (alive) setError(e.message); }).finally(() => { if (alive) setLoading(false); });
    if (admin) api('/admin/usuarios').then(d => { if (alive) setUsers(d); }).catch(e => { if (alive) setError(e.message); });
    return () => { alive = false; };
  }, []);
  const change = e => setForm({ ...form, [e.target.name]: e.target.value });
  const cancel = () => { setEditing(null); setForm(initial(user?.nombre)); };
  const reload = () => api('/encomiendas').then(setLista);
  async function save(e) {
    e.preventDefault(); setBusy(true); setError(''); setMessage('');
    try {
      const body = { ...form, clienteId: admin && form.clienteId ? Number(form.clienteId) : null };
      const data = await api('/encomiendas' + (editing ? '/' + editing : ''), { method: editing ? 'PUT' : 'POST', body });
      setMessage(editing ? 'Encomienda actualizada.' : 'Encomienda registrada. Código de seguimiento: ' + data.codigoSeguimiento);
      setCodigo(data.codigoSeguimiento); cancel(); await reload();
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  }
  async function search(e) {
    e.preventDefault(); setError(''); setMessage(''); setResultado(null);
    if (!codigo.trim()) { setError('Ingresa el código de seguimiento.'); return; }
    setBusy(true);
    try { setResultado(await api('/seguimiento/' + encodeURIComponent(codigo.trim().toUpperCase()))); }
    catch (e) { setError(e.status === 404 ? 'No encontramos una encomienda con ese código.' : e.message); } finally { setBusy(false); }
  }
  async function status(id, estado) { setBusy(true); setError(''); setMessage(''); try { await api(`/encomiendas/${id}/estado`, { method: 'PATCH', body: { estado } }); await reload(); setResultado(null); setMessage('Estado actualizado.'); } catch (e) { setError(e.message); } finally { setBusy(false); } }
  async function remove(item) {
    if (!window.confirm(`¿Eliminar la encomienda ${item.codigoSeguimiento}?`)) return;
    setBusy(true); setError(''); setMessage('');
    try { await api('/encomiendas/' + item.id, { method: 'DELETE' }); await reload(); setResultado(null); if (editing === item.id) cancel(); setMessage('Encomienda eliminada.'); }
    catch (e) { setError(e.message); } finally { setBusy(false); }
  }
  return <section><h2>Encomiendas y seguimiento</h2><Nav variant="tabs" className="mb-4" activeKey={tab} onSelect={value => { setTab(value); setError(''); setMessage(''); }}>
    <Nav.Item><Nav.Link eventKey="seguimiento">Consultar seguimiento</Nav.Link></Nav.Item>{user && <Nav.Item><Nav.Link eventKey="gestion">{admin ? 'Gestionar encomiendas' : 'Mis encomiendas'}</Nav.Link></Nav.Item>}
  </Nav>
    {error && <Alert variant="danger" role="alert">{error}</Alert>}{message && <Alert variant="success" role="status" className="tracking-code">{message}</Alert>}
    {tab === 'seguimiento' ? <><Form className="tracking-form mb-4" onSubmit={search}><Form.Group controlId="seguimiento-codigo" className="mb-3"><Form.Label>Código de seguimiento</Form.Label><Form.Control required value={codigo} onChange={e => setCodigo(e.target.value)} placeholder="VOL-…" maxLength={40} autoComplete="off" /></Form.Group><Button type="submit" disabled={busy}>{busy ? 'Consultando…' : 'Buscar'}</Button></Form>
      {resultado && <div className="tracking-result" role="status"><h3>Estado del envío</h3><p className="tracking-code">Código: {resultado.codigoSeguimiento}</p><p>Estado: <Badge bg={resultado.estado === 'Entregado' ? 'success' : 'primary'}>{resultado.estado}</Badge></p><p className="mb-0">Registrado: {new Date(resultado.fechaCreacion).toLocaleString('es-CL')}</p></div>}
      {!user && <p>Para registrar envíos y revisar tus datos, <a href="#acceso">inicia sesión</a>.</p>}
    </> : user && <>
      <h3>{editing ? 'Editar encomienda' : 'Registrar encomienda'}</h3><Form onSubmit={save} className="mb-5"><Row className="g-3">
        {[['remitente', 'Remitente'], ['destinatario', 'Destinatario'], ['direccionDestino', 'Dirección de destino'], ['descripcion', 'Descripción del envío']].map(([name, label]) => <Col md={6} key={name}><Form.Group controlId={'envio-' + name}><Form.Label>{label}</Form.Label><Form.Control name={name} required maxLength={255} value={form[name]} onChange={change} /></Form.Group></Col>)}
        {admin && <Col md={6}><Form.Group controlId="envio-cliente"><Form.Label>Cuenta del cliente</Form.Label><Form.Select name="clienteId" value={form.clienteId} onChange={change}><option value="">{editing ? 'Conservar propietario actual' : 'Mi cuenta'}</option>{users.filter(u => u.activo).map(u => <option key={u.id} value={u.id}>{u.nombre} · {u.correo}</option>)}</Form.Select></Form.Group></Col>}
        {editing && admin && <Col md={6}><Form.Group controlId="envio-estado"><Form.Label>Estado del envío</Form.Label><Form.Select name="estado" value={form.estado} onChange={change}>{ESTADOS.map(s => <option key={s}>{s}</option>)}</Form.Select></Form.Group></Col>}
      </Row><div className="d-flex gap-2 mt-3"><Button type="submit" disabled={busy}>{busy ? 'Guardando…' : editing ? 'Guardar encomienda' : 'Registrar y generar código'}</Button>{editing && <Button variant="outline-secondary" onClick={cancel}>Cancelar edición</Button>}</div></Form>
      <h3>{admin ? 'Encomiendas registradas' : 'Mis envíos'}</h3>{loading ? <p role="status">Cargando encomiendas…</p> : !lista.length ? <p>Aún no tienes encomiendas registradas.</p> : <Table responsive striped><thead><tr><th>Código</th><th>Destinatario</th><th>Destino</th>{admin && <th>Cliente</th>}<th>Estado</th>{admin && <th>Acciones</th>}</tr></thead><tbody>{lista.map(item => <tr key={item.id}><td className="tracking-code">{item.codigoSeguimiento}</td><td>{item.destinatario}</td><td>{item.direccionDestino}</td>{admin && <td>{item.clienteId ? users.find(u => u.id === item.clienteId)?.nombre || 'Cuenta ' + item.clienteId : 'Sin asignar'}</td>}<td>{admin ? <Form.Select aria-label={'Estado de ' + item.codigoSeguimiento} value={item.estado} disabled={busy} onChange={e => status(item.id, e.target.value)}>{ESTADOS.map(s => <option key={s}>{s}</option>)}</Form.Select> : <Badge bg="secondary">{item.estado}</Badge>}</td>{admin && <td><div className="d-flex gap-2"><Button size="sm" variant="outline-primary" disabled={busy} onClick={() => { setEditing(item.id); setForm({ ...item, clienteId: item.clienteId || '' }); window.scrollTo({ top: 0, behavior: 'auto' }); }}>Editar</Button><Button size="sm" variant="outline-danger" disabled={busy} onClick={() => remove(item)}>Eliminar</Button></div></td>}</tr>)}</tbody></Table>}
    </>}
  </section>;
}
