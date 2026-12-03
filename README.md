# El Volcán frontend EP3

Tienda académica DSY1104 en React, Bootstrap y Vite. Requiere Node.js 20 o superior y el backend El Volcán EP3 iniciado. En PowerShell ejecuta `npm.cmd ci` y luego `npm.cmd run dev -- --host 127.0.0.1 --port 5174 --strictPort`. Abre http://localhost:5174. El API predeterminado es http://localhost:18082/api/v1. Para cambiar el origen del servidor usa `VITE_API_URL`.

`npm.cmd run build` compila el sitio. `npm.cmd test` ejecuta Jasmine y Karma con Chrome instalado. Configura `CHROME_BIN` si Karma no detecta el navegador.

La sesión se recupera mediante la API y cookies HttpOnly. Frente a expiración se solicita una renovación y se repite una vez la operación. Cliente compra, Vendedor consulta productos y pedidos, y Administrador gestiona el sistema.
