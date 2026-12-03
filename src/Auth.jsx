import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Alert, Button, Form, Spinner } from 'react-bootstrap';
import { api } from './api';

const SessionContext = createContext(null);
export const useSession = () => useContext(SessionContext);

export function SessionProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [epoch, setEpoch] = useState(0);
  const [cart, setCart] = useState([]);
  const current = useRef(user);
  const revision = useRef(0);
  current.current = user;
  useEffect(() => {
    let alive = true;
    const expired = () => { if (alive && current.current) { revision.current++; current.current = null; setUser(null); setCart([]); setEpoch(x => x + 1); } };
    const refresh = () => {
      const started = revision.current;
      return api('/auth/me').then(value => { if (alive && started === revision.current) { if (current.current && current.current.id !== value.id) setCart([]); setUser(value); } })
        .catch(() => { if (alive && started === revision.current) expired(); }).finally(() => { if (alive) setLoading(false); });
    };
    refresh();
    window.addEventListener('volcan:session-expired', expired);
    window.addEventListener('focus', refresh);
    return () => { alive = false; window.removeEventListener('volcan:session-expired', expired); window.removeEventListener('focus', refresh); };
  }, []);
  async function login(correo, password) {
    revision.current++;
    const value = await api('/auth/login', { method: 'POST', body: { correo, password } });
    setEpoch(x => x + 1); setUser(value);
  }
  async function logout() {
    revision.current++;
    await api('/auth/logout', { method: 'POST' });
    setUser(null); setCart([]); setEpoch(x => x + 1);
  }
  return <SessionContext.Provider value={{ user, loading, epoch, login, logout, setUser, cart, setCart }}>{children}</SessionContext.Provider>;
}

export function Acceso({ onDone, register = false }) {
  const { login } = useSession();
  const [mode, setMode] = useState(register);
  const [form, setForm] = useState({ nombre: '', correo: '', password: '', confirmacion: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const change = event => setForm({ ...form, [event.target.name]: event.target.value });
  async function submit(event) {
    event.preventDefault(); setError('');
    if (mode && form.password !== form.confirmacion) { setError('Las contraseñas no coinciden.'); return; }
    setBusy(true);
    try {
      if (mode) await api('/auth/registro', { method: 'POST', body: { nombre: form.nombre, correo: form.correo, password: form.password } });
      await login(form.correo, form.password);
      onDone();
    } catch (e) { setError(e.message); } finally { setBusy(false); setForm(old => ({ ...old, password: '', confirmacion: '' })); }
  }
  return <section className="auth-layout" aria-labelledby="auth-title">
    <div className="auth-intro"><h2 id="auth-title">{mode ? 'Crea tu cuenta' : 'Bienvenido a El Volcán'}</h2>
      <p>{mode ? 'Registra tus datos para comprar y seguir tus envíos.' : 'Entra para revisar tus pedidos y gestionar tus encomiendas.'}</p>
      <p className="text-secondary">Tu información y tus pedidos, en un solo lugar.</p></div>
    <Form className="auth-form" onSubmit={submit}>
      {error && <Alert variant="danger" role="alert">{error}</Alert>}
      {mode && <Form.Group controlId="auth-nombre" className="mb-3"><Form.Label>Nombre completo</Form.Label><Form.Control name="nombre" autoComplete="name" value={form.nombre} onChange={change} required maxLength={100} /></Form.Group>}
      <Form.Group controlId="auth-correo" className="mb-3"><Form.Label>Correo electrónico</Form.Label><Form.Control name="correo" type="email" autoComplete="username" value={form.correo} onChange={change} required maxLength={180} /></Form.Group>
      <Form.Group controlId="auth-password" className="mb-3"><Form.Label>Contraseña</Form.Label><Form.Control name="password" type="password" autoComplete={mode ? 'new-password' : 'current-password'} value={form.password} onChange={change} required minLength={mode ? 10 : undefined} maxLength={72} />
        {mode && <Form.Text>Usa al menos 10 caracteres.</Form.Text>}</Form.Group>
      {mode && <Form.Group controlId="auth-confirmar" className="mb-3"><Form.Label>Confirmar contraseña</Form.Label><Form.Control name="confirmacion" type="password" autoComplete="new-password" value={form.confirmacion} onChange={change} required maxLength={72} /></Form.Group>}
      <Button type="submit" disabled={busy} className="w-100">{busy ? <><Spinner size="sm" className="me-2" />Procesando…</> : mode ? 'Crear cuenta' : 'Iniciar sesión'}</Button>
      <Button variant="link" className="w-100 mt-2" onClick={() => { setMode(!mode); setError(''); setForm({ nombre: '', correo: '', password: '', confirmacion: '' }); }}>{mode ? 'Ya tengo una cuenta' : 'Crear una cuenta'}</Button>
    </Form>
  </section>;
}
