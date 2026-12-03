import React from 'react';

const articles = [
  { id: 'pedido', title: 'Cómo preparar un pedido', summary: 'Revisa existencias y confirma la dirección antes de enviar tu pedido.', details: 'Busca el producto por nombre o código, revisa el stock y agrégalo al carrito. Ingresa a tu cuenta, completa la dirección y confirma el pedido. Consulta su avance en Mis pedidos.' },
  { id: 'envio', title: 'Cómo consultar un envío', summary: 'Ten a mano el código de seguimiento para consultar el estado.', details: 'Entra a Encomiendas y busca el código que se creó al registrar el envío. El seguimiento público muestra el estado. Tu cuenta permite consultar los detalles de tus propios envíos.' },
];

export function AboutStore() {
  return <section aria-labelledby="sobre-tienda">
    <h2 id="sobre-tienda">Conoce El Volcán</h2>
    <div className="row g-4 align-items-center">
      <div className="col-md-7">
        <p>Distribuidora Gas El Volcán reúne el catálogo de gas y accesorios con los pedidos y encomiendas de cada cliente.</p>
        <p>Explora el catálogo, consulta las existencias y usa tu cuenta para revisar tus pedidos.</p>
        <a className="btn btn-primary" href="#catalogo">Ver catálogo</a>
      </div>
      <div className="col-md-5"><img className="img-fluid" src="/assets/images/cilindros-el-volcan.png" alt="Cilindros de gas de El Volcán" /></div>
    </div>
    <figure className="mt-4">
      <video className="w-100 rounded recorrido" controls preload="metadata" aria-label="Recorrido visual del catálogo y los pedidos">
        <source src="/recorrido-el-volcan.webm" type="video/webm" />
      </video>
      <figcaption>Recorrido visual sin audio por el catálogo, el carrito y el historial de pedidos.</figcaption>
    </figure>
  </section>;
}

export function StoreGuides({ slug }) {
  const entry = articles.find(item => item.id === slug);
  if (slug && !entry) return <p>Guía no encontrada. <a href="#guias">Ver todas las guías</a></p>;
  return <section aria-labelledby="titulo-guias">
    <h2 id="titulo-guias">{entry ? entry.title : 'Guías de la tienda'}</h2>
    {entry
      ? <article><p>{entry.details}</p><a href="#guias">Volver a las guías</a></article>
      : <div className="row g-3">{articles.map(item => <article className="col-md-6" key={item.id}>
        <h3 className="h5">{item.title}</h3><p>{item.summary}</p><a href={'#guias/' + item.id}>Leer la guía</a>
      </article>)}</div>}
  </section>;
}
