import React, { useEffect, useRef, useState } from 'react';
import { Alert, Badge, Button, Col, Container, Form, Modal, Nav, Navbar, Row, Spinner, Table } from 'react-bootstrap';
import { ProductCard } from './ProductCard';
import { addItem, cartCount, cartTotal, filterProducts, money, removeItem, setQty } from './logic';
import { api } from './api';
import { Acceso, SessionProvider, useSession } from './Auth';
import Encomiendas from './Encomiendas';
import Admin from './Admin';
import { Contacto } from './Contacto';
import { Checkout } from './Checkout';
import { AboutStore, StoreGuides } from './StoreInformation';

export default function App() { return <SessionProvider><AuthenticatedApp /></SessionProvider>; }
function AuthenticatedApp() {
  const { user, epoch } = useSession();
  return <Store key={`${user?.id || 'visitante'}-${epoch}`} />;
}

function Store() {
  const { user, loading: sessionLoading, logout, cart, setCart } = useSession();
  const [page, setPage] = useState(() => location.hash.slice(1) || 'catalogo');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [productDetail, setProductDetail] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const admin = user?.rol === 'ADMIN';
  const seller = user?.rol === 'VENDEDOR';
  const sellerDenied = seller && !['catalogo', 'pedidos'].includes(page);
  const categories = [...new Set(products.map(p => p.category))];
  const programmed = useRef(null);
  const navigate = value => {
    if (location.hash !== '#' + value) { programmed.current = value; location.hash = value; }
    setPage(value); setError(''); setMessage('');
  };
  const refreshProducts = () => api('/productos').then(setProducts);
  useEffect(() => {
    let alive = true;
    api('/productos').then(data => { if (alive) setProducts(data); }).catch(e => { if (alive) setError(e.message); }).finally(() => { if (alive) setLoading(false); });
    const onHash = () => {
      const next = location.hash.slice(1) || 'catalogo';
      setPage(next);
      if (programmed.current !== next) { setMessage(''); setError(''); }
      programmed.current = null;
    };
    window.addEventListener('hashchange', onHash);
    // No usa los pedidos compartidos de la version anterior: no tienen propietario verificable.
    return () => { alive = false; window.removeEventListener('hashchange', onHash); };
  }, []);
  async function checkout(address) { setBusy(true); setError('');
    try {
      const order = await api('/pedidos', { method: 'POST', body: { direccion: address, items: cart } });
      setCart([]); navigate('pedidos'); refreshProducts().catch(() => {}); setMessage('Pedido registrado correctamente. Número: ' + order.id);
    } catch (e) { setError(e.message); await refreshProducts().catch(() => {}); } finally { setBusy(false); }
  }
  async function closeSession() { try { await logout(); location.hash = 'catalogo'; } catch (e) { setError(e.message); } }
  const links = seller ? [['catalogo', 'Productos'], ['pedidos', 'Pedidos']] : [['catalogo', 'Catálogo'], ['carrito', `Carrito (${cartCount(cart)})`], ['encomiendas', 'Encomiendas'], ['nosotros', 'Nosotros'], ['guias', 'Guías'], ['contacto', 'Contacto']];
  if (user && !seller) links.splice(2, 0, ['pedidos', admin ? 'Pedidos' : 'Mis pedidos']);
  if (admin) links.push(['admin', 'Administración']);
  const privatePage = ['pedidos', 'perfil', 'admin'].includes(page);

  return <>
    <Navbar as="nav" aria-label="Navegación principal" bg="dark" data-bs-theme="dark" expand="lg" className="mb-4"><Container>
      <Navbar.Brand href="#catalogo"><img className="marca-volcan" src="/assets/images/logo-el-volcan.png" alt="" /> El Volcán</Navbar.Brand>
      <Navbar.Toggle aria-controls="nav" /><Navbar.Collapse id="nav"><Nav className="ms-auto align-items-lg-center">
        {links.map(([id, label]) => <Nav.Link key={id} href={'#' + id} active={page === id}>{label}</Nav.Link>)}
        {user ? <>{!seller && <Nav.Link href="#perfil" active={page === 'perfil'}>{user.nombre}</Nav.Link>}<Button size="sm" variant="outline-light" className="ms-lg-2" onClick={closeSession}>Cerrar sesión</Button></>
          : <Nav.Link href="#acceso" active={page === 'acceso'}>Iniciar sesión</Nav.Link>}
      </Nav></Navbar.Collapse>
    </Container></Navbar>
    <Container as="main" id="contenido" className="pb-5"><header className="mb-4"><h1>Distribuidora Gas El Volcán</h1><p className="text-secondary">Catálogo y pedidos de gas y accesorios.</p></header>
      {error && <Alert variant="danger" role="alert" dismissible onClose={() => setError('')}>{error}</Alert>}
      {message && <Alert variant="success" role="status">{message}</Alert>}
      {sessionLoading ? <p role="status"><Spinner size="sm" className="me-2" />Cargando tu sesión…</p>
        : sellerDenied ? <Alert variant="warning">El perfil vendedor solo permite consultar productos y pedidos. <a href="#catalogo">Ver productos</a></Alert>
        : privatePage && !user ? <><p>Inicia sesión para acceder a tu cuenta.</p><Acceso onDone={() => navigate(page)} /></>
        : page === 'admin' && !admin ? <Alert variant="warning">Esta sección está disponible para administradores.</Alert>
        : <>
          {page === 'acceso' && (user ? <Perfil /> : <Acceso onDone={() => navigate('catalogo')} />)}
          {page === 'perfil' && <Perfil />}
          {page === 'catalogo' && <>
            <Row className="g-3 mb-4"><Col md={8}><Form.Label htmlFor="catalogo-busqueda">Buscar productos</Form.Label><Form.Control id="catalogo-busqueda" placeholder="Nombre o código del producto" value={query} onChange={e => setQuery(e.target.value)} /></Col>
              <Col md={4}><Form.Label htmlFor="catalogo-categoria">Categoría</Form.Label><Form.Select id="catalogo-categoria" value={category} onChange={e => setCategory(e.target.value)}><option value="">Todas las categorías</option>{categories.map(c => <option key={c}>{c}</option>)}</Form.Select></Col></Row>
            {loading ? <p role="status">Cargando catálogo…</p> : !products.length ? <p>No hay productos disponibles. <Button variant="link" onClick={() => refreshProducts().catch(e => setError(e.message))}>Volver a cargar</Button></p>
              : !filterProducts(products, query, category).length ? <p>No encontramos productos con esos filtros.</p>
                : <Row className="g-4">{filterProducts(products, query, category).map(p => <Col sm={6} lg={4} xl={3} key={p.code}><ProductCard product={p} onDetail={code => api('/productos/' + encodeURIComponent(code)).then(setProductDetail).catch(e => setError(e.message))} onAdd={seller ? undefined : (code, stock) => { setCart(old => addItem(old, code, stock)); setMessage('Producto agregado al carrito.'); }} /></Col>)}</Row>}
          </>}
          {page === 'carrito' && <><h2>Carrito de compras</h2>{!cart.length ? <p>Tu carrito está vacío. <a href="#catalogo">Explorar el catálogo</a></p> : <>
            <Table responsive striped><thead><tr><th>Producto</th><th>Precio</th><th>Cantidad</th><th>Subtotal</th><th>Acción</th></tr></thead><tbody>{cart.map(i => { const p = products.find(p => p.code === i.code); return p && <tr key={i.code}><td>{p.name}</td><td>{money(p.residentialPrice)}</td><td><Form.Control className="quantity-input" aria-label={'Cantidad de ' + p.name} type="number" min="1" max={Math.min(p.stock, 500)} value={i.qty} onChange={e => setCart(old => setQty(old, i.code, e.target.value, p.stock))} /></td><td>{money(i.qty * p.residentialPrice)}</td><td><Button variant="outline-danger" size="sm" onClick={() => setCart(old => removeItem(old, i.code))}>Quitar</Button></td></tr>; })}</tbody></Table>
            <h3>Total: {money(cartTotal(cart, products))}</h3>
            {user ? <Checkout user={user} busy={busy} onSubmit={checkout} />
              : <><p className="mt-4">Inicia sesión para confirmar tu pedido.</p><Acceso onDone={() => navigate('carrito')} /></>}
          </>}</>}
          {page === 'pedidos' && <Pedidos />}
          {page === 'admin' && admin && <Admin products={products} refreshProducts={refreshProducts} />}
          {page === 'encomiendas' && <Encomiendas />}
          {page === 'nosotros' && <AboutStore />}
          {(page === 'guias' || page.startsWith('guias/')) && <StoreGuides slug={page.split('/')[1]} />}
          {page === 'contacto' && <Contacto />}
          {!['acceso', 'perfil', 'catalogo', 'carrito', 'pedidos', 'admin', 'encomiendas', 'contacto', 'nosotros', 'guias'].includes(page) && !page.startsWith('guias/') && <p>Esta sección no existe. <a href="#catalogo">Volver al catálogo</a></p>}
        </>}
      <Modal show={!!productDetail} onHide={() => setProductDetail(null)}><Modal.Header closeButton><Modal.Title>{productDetail?.name}</Modal.Title></Modal.Header><Modal.Body>{productDetail && <><p>{productDetail.description}</p><p>Código {productDetail.code} · Stock {productDetail.stock}</p><p>{money(productDetail.residentialPrice)}</p></>}</Modal.Body></Modal>
    </Container><footer className="bg-dark text-white text-center py-3">Distribuidora Gas El Volcán · <a className="link-light" href={seller ? "#pedidos" : "#contacto"}>{seller ? "Pedidos" : "Contacto y cobertura"}</a></footer>
  </>;
}

function Perfil() {
  const { user, setUser } = useSession();
  const [nombre, setNombre] = useState(user?.nombre || '');
  const [message, setMessage] = useState(''); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  async function save(e) { e.preventDefault(); setBusy(true); setError(''); setMessage(''); try { setUser(await api('/auth/perfil', { method: 'PUT', body: { nombre } })); setMessage('Tu perfil se actualizó.'); } catch (e) { setError(e.message); } finally { setBusy(false); } }
  return <section className="profile-section"><h2>Mi perfil</h2><Badge bg={user.rol === 'ADMIN' ? 'dark' : 'primary'} className="mb-3">{user.rol === 'ADMIN' ? 'Administrador' : 'Cliente'}</Badge>
    {message && <Alert variant="success" role="status">{message}</Alert>}{error && <Alert variant="danger" role="alert">{error}</Alert>}
    <Form onSubmit={save}><Form.Group controlId="perfil-nombre" className="mb-3"><Form.Label>Nombre completo</Form.Label><Form.Control required maxLength={100} value={nombre} onChange={e => setNombre(e.target.value)} /></Form.Group><Form.Group controlId="perfil-correo" className="mb-3"><Form.Label>Correo electrónico</Form.Label><Form.Control readOnly value={user.correo} /></Form.Group><Button type="submit" disabled={busy}>{busy ? 'Guardando…' : 'Guardar perfil'}</Button></Form>
    <p className="mt-4"><a href="#pedidos">Ver mis pedidos</a> · <a href="#encomiendas">Ver mis encomiendas</a></p></section>;
}

function Pedidos() {
  const { user } = useSession(); const admin = user?.rol === 'ADMIN';
  const staff = admin || user?.rol === 'VENDEDOR';
  const [orderDetail, setOrderDetail] = useState(null);
  const [orders, setOrders] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState(''); const [busy, setBusy] = useState(null);
  useEffect(() => { let alive = true; api('/pedidos').then(d => { if (alive) setOrders(d); }).catch(e => { if (alive) setError(e.message); }).finally(() => { if (alive) setLoading(false); }); return () => { alive = false; }; }, []);
  async function status(id, estado) { setBusy(id); setError(''); try { await api(`/pedidos/${id}/estado`, { method: 'PATCH', body: { estado } }); setOrders(await api('/pedidos')); } catch (e) { setError(e.message); } finally { setBusy(null); } }
  return <><h2>{staff ? 'Pedidos de clientes' : 'Mis pedidos'}</h2>{error && <Alert variant="danger" role="alert">{error}</Alert>}
    {loading ? <p role="status">Cargando pedidos…</p> : !orders.length ? <p>Aún no hay pedidos registrados.</p> : <Table responsive striped><thead><tr><th>Número</th>{staff && <th>Cliente</th>}<th>Productos</th><th>Dirección</th><th>Total</th><th>Estado</th></tr></thead><tbody>{orders.map(o => <tr key={o.id}><td><Button variant="link" aria-label={'Ver pedido ' + o.id} onClick={() => api('/pedidos/' + o.id).then(setOrderDetail).catch(e => setError(e.message))}>#{o.id}</Button></td>{staff && <td>{o.nombreCliente}<br /><small>{o.correoCliente}</small></td>}<td>{o.items.map(i => <div key={i.code}>{i.qty} × {i.name}</div>)}</td><td>{o.direccion}</td><td className="text-nowrap">{money(o.total)}</td><td>{admin ? <Form.Select aria-label={'Estado del pedido ' + o.id} value={o.estado} disabled={busy === o.id} onChange={e => status(o.id, e.target.value)}>{['Pendiente', 'Preparando', 'En reparto', 'Entregado'].map(s => <option key={s}>{s}</option>)}</Form.Select> : <Badge bg="secondary">{o.estado}</Badge>}</td></tr>)}</tbody></Table>}
    <Modal show={!!orderDetail} onHide={() => setOrderDetail(null)}><Modal.Header closeButton><Modal.Title>Pedido #{orderDetail?.id}</Modal.Title></Modal.Header><Modal.Body>{orderDetail && <><p>{orderDetail.estado} · {orderDetail.direccion}</p><ul>{orderDetail.items.map(i => <li key={i.code}>{i.qty} × {i.name}</li>)}</ul><p>Total {money(orderDetail.total)}</p></>}</Modal.Body></Modal></>;
}
