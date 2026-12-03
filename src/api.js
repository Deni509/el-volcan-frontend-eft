const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:18082') + '/api/v1';
let csrf;
let renewal;
let sessionGeneration = 0;
const sessionOperations = new Set(['/auth/login', '/auth/registro', '/auth/logout', '/auth/refresh']);

async function token() {
  if (!csrf) {
    csrf = fetch(BASE + '/auth/csrf', { credentials: 'include', cache: 'no-store' })
      .then(async response => {
        if (!response.ok) throw new Error('No se pudo preparar la sesión. Inténtalo nuevamente.');
        return response.json();
      }).catch(error => { csrf = null; throw error; });
  }
  return csrf;
}

async function request(path, options = {}) {
  const method = options.method || 'GET';
  const headers = { ...options.headers };
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const protection = await token();
    headers[protection.headerName] = protection.token;
  }
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  try {
    return await fetch(BASE + path, {
      ...options, method, headers, credentials: 'include', cache: 'no-store',
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  } catch {
    throw new Error('No se pudo conectar con el servidor. Revisa que el proyecto esté iniciado.');
  }
}

function renew() {
  if (!renewal) {
    renewal = request('/auth/refresh', { method: 'POST' })
      .then(response => response.ok)
      .finally(() => { renewal = null; });
  }
  return renewal;
}

/** El JWT de acceso y la sesión de renovación viajan en cookies HttpOnly. */
export async function api(path, options = {}) {
  const generation = sessionGeneration;
  let response = await request(path, options);
  if (response.status === 401 && !sessionOperations.has(path) && generation === sessionGeneration) {
    if (await renew() && generation === sessionGeneration) response = await request(path, options);
  }
  const data = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401 && !sessionOperations.has(path) && generation === sessionGeneration) {
      window.dispatchEvent(new Event('volcan:session-expired'));
    }
    const error = new Error(data?.mensaje || data?.message || 'No fue posible completar la operación.');
    error.status = response.status;
    error.detalles = data?.errores;
    throw error;
  }
  if (path === '/auth/login' || path === '/auth/logout') { csrf = null; sessionGeneration++; }
  return data;
}
