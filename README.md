# AgriMarket · MVP

MVP del proyecto de Análisis y diseño de sistemas (Corporación Universitaria Iberoamericana).
Conecta a pequeños productores de la Sabana de Bogotá con compradores de Bogotá.

**Funcionalidad principal implementada:** el ciclo de una venta.

1. La productora publica un producto (HU-06) y lo administra en «Mis productos» (HU-07).
2. El comprador lo busca en el catálogo (HU-08), ve el detalle (HU-09) y envía una solicitud de compra (HU-10).
3. La productora acepta o rechaza la solicitud (HU-11). Al aceptar se descuenta la cantidad
   y los dos pueden escribirse por WhatsApp para acordar el pago y la entrega.
4. El comprador ve el estado de sus solicitudes y puede cancelar las pendientes (HU-12).

## Cómo probarlo

Abrir `index.html` (o el sitio publicado) y entrar con una cuenta de prueba (cualquier contraseña):

| Rol | Correo |
|---|---|
| Compradora | laura@correo.com |
| Productora | rosa@agrimarket.co |
| Administrador | admin@agrimarket.co |

El enlace «Restablecer datos de prueba» del pie de página deja los datos como al principio.

## Técnica

- HTML, CSS y JavaScript sin librerías, a partir del prototipo de la Actividad 2.
- `js/datos.js`: capa de datos. Guarda productos, solicitudes y sesión en `localStorage`
  con funciones separadas (crearProducto, crearSolicitud, responder…), para que después se
  puedan cambiar por llamadas a una API sin tocar las pantallas.
- `js/mvp.js`: arma las pantallas que dependen de los datos.
- `js/app.js`: interacciones de la interfaz (filtros, ventanas, validaciones).
