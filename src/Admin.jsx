import React, { useEffect, useState } from 'react';
import { Alert, Button, Col, Form, Nav, Row, Table } from 'react-bootstrap';
import { api } from './api';
import { money } from './logic';
import { Consultas } from './Contacto';

const EMPTY_PRODUCT = { code: '', name: '', category: 'Accesorios', description: '', residentialPrice: '', commercialPrice: '', stock: '', icon: '' };
const EMPTY_USER = { nombre: '', correo: '', password: '', rol: 'CLIENTE' };

export default function Admin({ products, refreshProducts }) {
  const [tab, setTab] = useState('productos');
  return <><h2>Administración</h2><Nav variant="tabs" className="mb-4" activeKey={tab} onSelect={setTab}>
    <Nav.Item><Nav.Link eventKey="productos">Productos</Nav.Link></Nav.Item><Nav.Item><Nav.Link eventKey="usuarios">Usuarios</Nav.Link></Nav.Item>
    <Nav.Item><Nav.Link eventKey="consultas">Consultas</Nav.Link></Nav.Item>
  </Nav>{tab === 'productos' ? <Productos products={products} refreshProducts={refreshProducts} /> : tab === 'usuarios' ? <Usuarios /> : <Consultas />}</>;
}

function Productos({ products, refreshProducts }) {
  const [form, setForm] = useState(EMPTY_PRODUCT); const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false); const [error, setError] = useState(''); const [message, setMessage] = useState('');
  const change = e => setForm({ ...form, [e.target.name]: e.target.value });
  function cancel() { setForm(EMPTY_PRODUCT); setEditing(null); }
  async function save(e) {
    e.preventDefault(); setBusy(true); setError(''); setMessage('');
    const body = { ...form, residentialPrice: Number(form.residentialPrice), commercialPrice: Number(form.commercialPrice), stock: Number(form.stock) };
    try { await api('/admin/productos' + (editing ? '/' + encodeURIComponent(editing) : ''), { method: editing ? 'PUT' : 'POST', body }); await refreshProducts(); cancel(); setMessage('Producto guardado correctamente.'); }
    catch (e) { setError(e.message); } finally { setBusy(false); }
  }
  async function remove(p) {
    if (!window.confirm(`¿Retirar ${p.name} del catálogo? Los pedidos existentes se conservarán.`)) return;
    setBusy(true); setError(''); setMessage('');
    try { await api('/admin/productos/' + encodeURIComponent(p.code), { method: 'DELETE' }); await refreshProducts(); if (editing === p.code) cancel(); setMessage('Producto retirado del catálogo.'); }
    catch (e) { setError(e.message); } finally { setBusy(false); }
  }
  return <section><h3>{editing ? 'Editar producto' : 'Crear producto'}</h3>{error && <Alert variant="danger" role="alert">{error}</Alert>}{message && <Alert variant="success" role="status">{message}</Alert>}
    <Form onSubmit={save} className="mb-4"><Row className="g-3">
      <Col md={3}><Form.Group controlId="producto-code"><Form.Label>Código</Form.Label><Form.Control name="code" value={form.code} onChange={change} required pattern="[A-Za-z0-9_-]{2,40}" maxLength={40} readOnly={!!editing} /></Form.Group></Col>
      <Col md={5}><Form.Group controlId="producto-name"><Form.Label>Nombre del producto</Form.Label><Form.Control name="name" value={form.name} onChange={change} required maxLength={140} /></Form.Group></Col>
      <Col md={4}><Form.Group controlId="producto-category"><Form.Label>Categoría</Form.Label><Form.Control name="category" value={form.category} onChange={change} required maxLength={80} /></Form.Group></Col>
      <Col xs={12}><Form.Group controlId="producto-description"><Form.Label>Descripción</Form.Label><Form.Control name="description" value={form.description} onChange={change} required maxLength={500} /></Form.Group></Col>
      <Col md={4}><Form.Group controlId="producto-precio"><Form.Label>Precio residencial</Form.Label><Form.Control name="residentialPrice" type="number" min="0" max="9999999999" step="1" value={form.residentialPrice} onChange={change} required /></Form.Group></Col>
      <Col md={4}><Form.Group controlId="producto-comercial"><Form.Label>Precio comercial</Form.Label><Form.Control name="commercialPrice" type="number" min="0" max="9999999999" step="1" value={form.commercialPrice} onChange={change} required /></Form.Group></Col>
      <Col md={4}><Form.Group controlId="producto-stock"><Form.Label>Stock</Form.Label><Form.Control name="stock" type="number" min="0" max="1000000" step="1" value={form.stock} onChange={change} required /></Form.Group></Col>
    </Row><div className="d-flex gap-2 mt-3"><Button type="submit" disabled={busy}>{busy ? 'Guardando…' : editing ? 'Guardar cambios' : 'Crear producto'}</Button>{editing && <Button variant="outline-secondary" onClick={cancel}>Cancelar edición</Button>}</div></Form>
    <Table responsive striped><thead><tr><th>Código</th><th>Producto</th><th>Precio</th><th>Stock</th><th>Acciones</th></tr></thead><tbody>{products.map(p => <tr key={p.code}><td>{p.code}</td><td>{p.name}</td><td>{money(p.residentialPrice)}</td><td>{p.stock}</td><td><div className="d-flex gap-2"><Button size="sm" variant="outline-primary" disabled={busy} onClick={() => { setEditing(p.code); setForm(p); window.scrollTo({ top: 0, behavior: 'auto' }); }}>Editar</Button><Button size="sm" variant="outline-danger" disabled={busy} onClick={() => remove(p)}>Retirar</Button></div></td></tr>)}</tbody></Table>
  </section>;
}

function Usuarios() {
  const [users, setUsers] = useState([]); const [form, setForm] = useState(EMPTY_USER); const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false); const [loading, setLoading] = useState(true); const [error, setError] = useState(''); const [message, setMessage] = useState('');
  useEffect(() => { let alive = true; api('/admin/usuarios').then(d => { if (alive) setUsers(d); }).catch(e => { if (alive) setError(e.message); }).finally(() => { if (alive) setLoading(false); }); return () => { alive = false; }; }, []);
  const change = e => setForm({ ...form, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  function cancel() { setEditing(null); setForm(EMPTY_USER); }
  async function save(e) {
    e.preventDefault(); setBusy(true); setError(''); setMessage('');
    try {
      const body = editing ? { nombre: form.nombre, rol: form.rol, activo: form.activo } : form;
      await api('/admin/usuarios' + (editing ? '/' + editing : ''), { method: editing ? 'PUT' : 'POST', body });
      setUsers(await api('/admin/usuarios')); cancel(); setMessage('Usuario guardado correctamente.');
    } catch (e) { setError(e.message); } finally { setBusy(false); setForm(old => ({ ...old, password: '' })); }
  }
  async function deactivate(u) {
    if (!window.confirm(`¿Desactivar la cuenta de ${u.nombre}? Dejará de tener acceso al sitio.`)) return;
    setBusy(true); setError(''); setMessage('');
    try { await api('/admin/usuarios/' + u.id, { method: 'DELETE' }); setUsers(await api('/admin/usuarios')); setMessage('Cuenta desactivada.'); }
    catch (e) { setError(e.message); } finally { setBusy(false); }
  }
  const [resetId, setResetId] = useState(null); const [password, setPassword] = useState('');
  async function reset(e) { e.preventDefault(); setBusy(true); setError(''); setMessage(''); try { await api(`/admin/usuarios/${resetId}/password`, { method: 'PATCH', body: { password } }); setResetId(null); setMessage('Contraseña renovada. Las sesiones anteriores de esta cuenta dejaron de ser válidas.'); } catch (e) { setError(e.message); } finally { setBusy(false); setPassword(''); } }
  return <section><h3>{editing ? 'Editar usuario' : 'Crear usuario'}</h3>
    {error && <Alert variant="danger" role="alert">{error}</Alert>}{message && <Alert variant="success" role="status">{message}</Alert>}
    <Form onSubmit={save} className="mb-4"><Row className="g-3">
      <Col md={6}><Form.Group controlId="usuario-nombre"><Form.Label>Nombre completo</Form.Label><Form.Control name="nombre" value={form.nombre} onChange={change} required maxLength={100} /></Form.Group></Col>
      <Col md={6}><Form.Group controlId="usuario-correo"><Form.Label>Correo electrónico</Form.Label><Form.Control name="correo" type="email" value={form.correo} onChange={change} required readOnly={!!editing} maxLength={180} /></Form.Group></Col>
      {!editing && <Col md={6}><Form.Group controlId="usuario-password"><Form.Label>Contraseña inicial</Form.Label><Form.Control name="password" type="password" autoComplete="new-password" value={form.password} onChange={change} required minLength={10} maxLength={72} /></Form.Group></Col>}
      <Col md={6}><Form.Group controlId="usuario-rol"><Form.Label>Perfil</Form.Label><Form.Select name="rol" value={form.rol} onChange={change}><option value="CLIENTE">Cliente</option><option value="VENDEDOR">Vendedor</option><option value="ADMIN">Administrador</option></Form.Select></Form.Group></Col>
      {editing && <Col xs={12}><Form.Check id="usuario-activo" name="activo" label="Cuenta activa" checked={form.activo} onChange={change} /></Col>}
    </Row><div className="d-flex gap-2 mt-3"><Button type="submit" disabled={busy}>{busy ? 'Guardando…' : editing ? 'Guardar usuario' : 'Crear usuario'}</Button>{editing && <Button variant="outline-secondary" onClick={cancel}>Cancelar edición</Button>}</div></Form>
    {resetId && <Form className="password-reset mb-4" onSubmit={reset}><h3>Renovar contraseña</h3><p>Cuenta: {users.find(u => u.id === resetId)?.correo}</p><Form.Group controlId="reset-password" className="mb-3"><Form.Label>Nueva contraseña</Form.Label><Form.Control type="password" autoComplete="new-password" required minLength={10} maxLength={72} value={password} onChange={e => setPassword(e.target.value)} /></Form.Group><Button type="submit" disabled={busy}>Renovar contraseña</Button><Button variant="link" onClick={() => { setResetId(null); setPassword(''); }}>Cancelar</Button></Form>}
    {loading ? <p role="status">Cargando usuarios…</p> : <Table responsive striped><thead><tr><th>Nombre</th><th>Correo</th><th>Perfil</th><th>Cuenta</th><th>Acciones</th></tr></thead><tbody>{users.map(u => <tr key={u.id}><td>{u.nombre}</td><td>{u.correo}</td><td>{({ ADMIN: 'Administrador', VENDEDOR: 'Vendedor', CLIENTE: 'Cliente' })[u.rol]}</td><td>{u.activo ? 'Activa' : 'Desactivada'}</td><td><div className="d-flex flex-wrap gap-2"><Button size="sm" variant="outline-primary" disabled={busy} onClick={() => { setEditing(u.id); setForm({ ...u, password: '' }); window.scrollTo({ top: 0, behavior: 'auto' }); }}>Editar</Button><Button size="sm" variant="outline-secondary" disabled={busy} onClick={() => { setResetId(u.id); setPassword(''); }}>Renovar contraseña</Button>{u.activo && <Button size="sm" variant="outline-danger" disabled={busy} onClick={() => deactivate(u)}>Desactivar</Button>}</div></td></tr>)}</tbody></Table>}
  </section>;
}
