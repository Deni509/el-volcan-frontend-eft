import React, { useState } from 'react';
import { Button, Form } from 'react-bootstrap';

export function Checkout({ user, busy, onSubmit }) {
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');
  function submit(event) {
    event.preventDefault();
    const value = address.trim();
    if (!value || value.length > 255) {
      setError(value ? 'La dirección puede tener hasta 255 caracteres.' : 'Ingresa una dirección de entrega.');
      return;
    }
    setError('');
    onSubmit(value);
  }
  return <Form noValidate onSubmit={submit} className="checkout-form mt-4">
    <h3>Finalizar pedido</h3>
    <p>A nombre de {user.nombre} · {user.correo}</p>
    <Form.Group controlId="pedido-direccion" className="mb-3">
      <Form.Label>Dirección de entrega</Form.Label>
      <Form.Control required maxLength={255} value={address} isInvalid={Boolean(error)}
        aria-describedby={error ? 'pedido-direccion-error' : 'pedido-direccion-ayuda'}
        onChange={event => { setAddress(event.target.value); setError(''); }} autoComplete="street-address" />
      {error
        ? <Form.Control.Feedback id="pedido-direccion-error" type="invalid" role="alert">{error}</Form.Control.Feedback>
        : <Form.Text id="pedido-direccion-ayuda">Incluye calle, número y comuna.</Form.Text>}
    </Form.Group>
    <Button type="submit" disabled={busy}>{busy ? 'Registrando pedido…' : 'Confirmar pedido'}</Button>
  </Form>;
}
