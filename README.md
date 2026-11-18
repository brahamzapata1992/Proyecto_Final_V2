# Music Rent · Frontend

Tienda para alquilar instrumentos musicales por día. Consume el backend Spring Boot (`ecommerce_shop`).

**Stack:** React 19 · Vite 8 · Tailwind CSS 4 · React Router 8 · lucide-react · sonner · react-datepicker

## Puesta en marcha

Requisitos: Node.js 20.19 o superior.

```bash
npm install
cp .env.example .env   # ajusta la URL del backend si hace falta
npm run dev            # http://localhost:3000
```

## Variables de entorno

| Variable | Para qué | Ejemplo |
|---|---|---|
| `VITE_API_URL` | URL del backend, sin `/` al final. Si no se define, usa `http://localhost:8081`. | `https://mi-backend.up.railway.app` |
| `VITE_WHATSAPP_NUMBER` | Opcional. Número en formato internacional, sin `+`. Muestra el botón flotante y la opción de reservar por WhatsApp. | `573001234567` |

En Vercel se configuran en **Settings → Environment Variables**. Después de cambiarlas hay que volver a desplegar.

## Scripts

```bash
npm run dev       # servidor de desarrollo
npm run build     # build de producción en dist/
npm run preview   # sirve el build localmente
npm run lint      # ESLint
```

## Estructura

```
src/
  config/api.js        URL del backend, cliente HTTP y utilidades (imágenes base64, precios)
  context/AppContext   sesión, catálogo, favoritos y llamadas al backend
  components/          Header, Footer, tarjetas, modal, buscador, estrellas…
  pages/               Home, detalle, login, registro, perfil, 404
  pages/admin/         panel de administración (usuarios, categorías, productos)
```

## Endpoints del backend que usa

| Acción | Método y ruta |
|---|---|
| Iniciar sesión (JWT en el header `Authorization`) | `POST /users/authenticate` |
| Registro | `POST /users/sign-up` |
| Usuarios / cambiar rol | `GET /users/list` · `PUT /users/change-role/{email}/{rol}` |
| Productos | `GET/POST /api/admin/products` · `GET/PUT/DELETE /api/admin/products/{id}` |
| Características de un producto | `GET /api/admin/products/{id}/features` |
| Categorías | `GET /api/admin/list` · `POST /api/admin/category` · `DELETE /api/admin/{id}` |
| Favoritos | `GET /api/favorites/{userId}` · `POST/DELETE /api/favorites/{userId}/{productId}` |
| Opiniones | `GET /api/customer/review/listar/{productId}` · `POST /api/customer/review/create` |
| Reservas (pendiente en el backend) | `POST /api/customer/reservation/create` · `GET /api/customer/reservation/history/{userId}` |

Mientras el backend no tenga los endpoints de reservas, el botón **Reservar** muestra un aviso y, si hay número configurado, la opción de reservar por WhatsApp.
