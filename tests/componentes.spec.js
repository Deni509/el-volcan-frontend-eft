import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { ProductCard } from '../src/ProductCard.jsx';
import { Checkout } from '../src/Checkout.jsx';
import { AboutStore, StoreGuides } from '../src/StoreInformation.jsx';

describe('Componentes y DOM de El Volcán', () => {
  let host, root;
  const product = {code:'RG001', name:'Regulador', category:'Accesorios', description:'Uso doméstico', residentialPrice:5000, stock:3};
  const user = {nombre:'Cliente de prueba', correo:'cliente@example.org'};
  const render = element => act(() => root.render(element));
  const click = button => act(() => button.click());
  const submit = () => act(() => host.querySelector('form').dispatchEvent(new Event('submit', {bubbles:true,cancelable:true})));
  const enter = value => act(() => {
    const input = host.querySelector('input');
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input,value);
    input.dispatchEvent(new Event('input',{bubbles:true}));
  });

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
  });
  afterEach(() => {
    act(() => root.unmount());
    host.remove();
    delete globalThis.IS_REACT_ACT_ENVIRONMENT;
  });

  it('renderiza nombre, imagen accesible y precio del producto', () => {
    render(<ProductCard product={product} />);
    expect(host.querySelector('article').textContent).toContain('5.000');
    expect(host.querySelector('img').alt).toBe('Regulador');
  });
  it('invoca los eventos con código de producto y stock', () => {
    const add = jasmine.createSpy('add'), detail = jasmine.createSpy('detail');
    render(<ProductCard product={product} onAdd={add} onDetail={detail} />);
    const buttons = host.querySelectorAll('button');
    click(buttons[0]); click(buttons[1]);
    expect(detail).toHaveBeenCalledOnceWith('RG001');
    expect(add).toHaveBeenCalledOnceWith('RG001',3);
  });
  it('mantiene el detalle sin botón de compra en modo de lectura', () => {
    render(<ProductCard product={{...product,code:'OTRO'}} onDetail={() => {}} />);
    expect(host.querySelectorAll('button').length).toBe(1);
    expect(host.textContent).not.toContain('Agregar al carrito');
  });
  it('deshabilita compra cuando se agota el stock', () => {
    render(<ProductCard product={{...product,stock:0}} onAdd={() => {}} />);
    expect(host.querySelector('button').disabled).toBeTrue();
  });
  it('asocia etiqueta, autocompletado y sugerencia al campo de entrega', () => {
    render(<Checkout user={user} onSubmit={() => {}} />);
    expect(host.querySelector('label').htmlFor).toBe('pedido-direccion');
    expect(host.querySelector('input').autocomplete).toBe('street-address');
    expect(host.querySelector('#pedido-direccion-ayuda')).not.toBeNull();
  });
  it('muestra el error en el formulario e impide enviar espacios', () => {
    const submitter = jasmine.createSpy('submit');
    render(<Checkout user={user} onSubmit={submitter} />);
    enter('   '); submit();
    expect(submitter).not.toHaveBeenCalled();
    expect(host.querySelector('[role=alert]').textContent).toContain('Ingresa una dirección');
    expect(host.querySelector('input').getAttribute('aria-describedby')).toBe('pedido-direccion-error');
  });
  it('gestiona el estado al escribir y envía la dirección normalizada', () => {
    const submitter = jasmine.createSpy('submit');
    render(<Checkout user={user} onSubmit={submitter} />);
    submit(); enter('  Avenida Ejemplo 123  ');
    expect(host.querySelector('[role=alert]')).toBeNull();
    submit();
    expect(submitter).toHaveBeenCalledOnceWith('Avenida Ejemplo 123');
  });
  it('deshabilita el botón durante el registro del pedido', () => {
    render(<Checkout user={user} busy onSubmit={() => {}} />);
    expect(host.querySelector('button').disabled).toBeTrue();
  });
  it('ofrece un video con controles y carga diferida', () => {
    render(<AboutStore />);
    expect(host.querySelector('video').controls).toBeTrue();
    expect(host.querySelector('video').preload).toBe('metadata');
    expect(host.querySelector('video source').getAttribute('type')).toBe('video/webm');
  });
  it('rechaza una dirección de más de 255 caracteres', () => {
    const submitter = jasmine.createSpy('submit');
    render(<Checkout user={user} onSubmit={submitter} />);
    enter('a'.repeat(256)); submit();
    expect(submitter).not.toHaveBeenCalled();
    expect(host.querySelector('[role=alert]').textContent).toContain('255');
  });
  it('muestra dos guías navegables, el detalle y el caso no encontrado', () => {
    render(<StoreGuides />);
    expect(host.querySelectorAll('article').length).toBe(2);
    render(<StoreGuides slug="envio" />);
    expect(host.querySelector('h2').textContent).toBe('Cómo consultar un envío');
    render(<StoreGuides slug="sin-guia" />);
    expect(host.textContent).toContain('Guía no encontrada');
  });
});
