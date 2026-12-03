import React, { useEffect, useState } from 'react';
import { Alert, Button, Form } from 'react-bootstrap';
import { api } from './api';

const empty = { nombre: '', correo: '', comentario: '' };
const fields = [
  { name:'nombre', label:'Nombre', max:100, autocomplete:'name' },
  { name:'correo', label:'Correo electrónico', max:100, autocomplete:'email', type:'email' },
  { name:'comentario', label:'Comentario', max:500, textarea:true },
];

export function Contacto() {
  const [values,setValues] = useState(empty);
  const [errors,setErrors] = useState({});
  const [notice,setNotice] = useState(null);
  const [busy,setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault();
    const body = Object.fromEntries(fields.map(field => [field.name,values[field.name].trim()]));
    const next = {};
    for (const field of fields) {
      if (!body[field.name]) next[field.name] = 'Completa este campo.';
      else if (body[field.name].length > field.max) next[field.name] = 'Máximo ' + field.max + ' caracteres.';
    }
    if (body.correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.correo)) next.correo = 'Ingresa un correo válido.';
    setErrors(next);
    setNotice(null);
    if (Object.keys(next).length) return;
    setBusy(true);
    try {
      const receipt = await api('/contacto',{method:'POST',body});
      setValues(empty);
      setNotice({variant:'success', text:'Consulta registrada. Número ' + receipt.id + '.'});
    } catch (error) {
      setNotice({variant:'danger',text:error.message});
    } finally {
      setBusy(false);
    }
  }
  return <section aria-labelledby="contacto-titulo">
    <h2 id="contacto-titulo">Contacto y cobertura</h2>
    <p>Áreas de reparto de referencia: Chillán, Chillán Viejo y comunas cercanas.</p>
    {notice && <Alert variant={notice.variant} role={notice.variant === 'success' ? 'status' : 'alert'}>{notice.text}</Alert>}
    <Form noValidate onSubmit={submit} className="checkout-form">
      {fields.map(field => <Form.Group key={field.name} controlId={'contacto-'+field.name} className="mb-3">
        <Form.Label>{field.label}</Form.Label>
        <Form.Control as={field.textarea ? 'textarea' : undefined} type={field.type} required maxLength={field.max}
          autoComplete={field.autocomplete} value={values[field.name]} isInvalid={Boolean(errors[field.name])}
          aria-describedby={errors[field.name] ? 'contacto-error-'+field.name : undefined}
          onChange={event => { setValues({...values,[field.name]:event.target.value}); setErrors({...errors,[field.name]:undefined}); }} />
        {errors[field.name] && <Form.Control.Feedback id={'contacto-error-'+field.name} type="invalid" role="alert">{errors[field.name]}</Form.Control.Feedback>}
      </Form.Group>)}
      <Button type="submit" disabled={busy}>{busy ? 'Enviando…' : 'Enviar consulta'}</Button>
    </Form>
  </section>;
}

export function Consultas() {
  const [rows,setRows] = useState(null);
  const [error,setError] = useState('');
  useEffect(() => {
    let alive = true;
    api('/admin/consultas').then(data => { if (alive) setRows(data); })
      .catch(problem => { if (alive) setError(problem.message); });
    return () => { alive = false; };
  },[]);
  return <section aria-labelledby="consultas-titulo">
    <h3 id="consultas-titulo">Consultas recientes</h3>
    {error ? <Alert variant="danger" role="alert">{error}</Alert> : rows === null ? <p role="status">Cargando consultas…</p>
      : rows.length === 0 ? <p>No se han recibido consultas.</p>
      : rows.map(item => <article className="mb-3 border-bottom" key={item.id}>
        <h4 className="h6">#{item.id} · {item.nombre}</h4><p>{item.comentario}</p>
        <p className="small text-secondary">{item.correo} · {new Date(item.recibida).toLocaleString('es-CL')}</p>
      </article>)}
  </section>;
}
