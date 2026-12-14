# El Volcán - Frontend EFT

Aplicación DSY1104 en React, Bootstrap y Vite. Requiere Node.js 20 o superior y el backend El Volcán iniciado. Ejecuta `npm ci` y luego `npm run dev -- --host 127.0.0.1 --port 5174 --strictPort`. Abre http://localhost:5174. El API predeterminado es http://localhost:18082/api/v1. Para cambiar el origen del servidor usa `VITE_API_URL`.

`npm.cmd run build` compila el sitio. `npm.cmd test` ejecuta Jasmine y Karma con Chrome instalado. Configura `CHROME_BIN` si Karma no detecta el navegador.

La sesión se recupera mediante la API y cookies HttpOnly. Frente a expiración se solicita una renovación y se repite una vez la operación. Cliente compra, Vendedor consulta productos y pedidos, y Administrador gestiona el sistema.

En la entrega integrada, `INICIAR_EL_VOLCAN.cmd` inicia MySQL, backend y frontend sin cambiar las políticas de PowerShell. Los servicios continúan al cerrar esa ventana.

Jasmine y Karma ejecutan 21 pruebas de lógica y DOM. La cobertura instrumenta únicamente `logic.js`, `ProductCard.jsx`, `Checkout.jsx` y `StoreInformation.jsx`. Los recursos de `public` también se sirven durante las pruebas.

Para usar Microsoft Edge en este equipo:

```powershell
$env:CHROME_BIN='C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
npm.cmd test
```

## Equipo

- Shadrack Privert: frontend.
- Denizard François: backend.

Las pruebas se presentan a nivel de proyecto, sin reparto individual. La historia semestral conserva sus autores originales.
