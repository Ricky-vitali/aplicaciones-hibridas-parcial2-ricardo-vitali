# ReservApp

Plataforma fullstack MERN de reserva de actividades. Los usuarios registrados pueden explorar actividades disponibles y hacer reservas. Los administradores pueden crear, editar y eliminar actividades.

---

## Tecnologías

| Capa | Stack |
|---|---|
| **Backend** | Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs, express-validator, cors, dotenv |
| **Frontend** | React 18 (Vite), React Router DOM v6, Context API, Axios |

---

## Entidades del sistema

| Entidad | Descripción |
|---|---|
| **User** | Usuario con rol `user` o `admin`. Contraseña hasheada con bcrypt. El password nunca se expone en las respuestas. |
| **Activity** | Actividad creada por un admin. Tiene título, descripción, categoría, fecha, ubicación, capacidad y precio. |
| **Reservation** | Reserva de un usuario a una actividad. Estado `active` o `cancelled`. Controla capacidad disponible y evita reservas duplicadas activas. |

---

## Variables de entorno

### Backend — `backend/.env`
```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/reservapp
JWT_SECRET=super_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### Frontend — `frontend/.env`
```
VITE_API_URL=http://localhost:5000/api
```

> Los archivos `.env.example` están incluidos en cada carpeta. Copiá el `.env.example` como `.env` y ajustá los valores si es necesario.

---

## Cómo correr el proyecto

### Requisitos previos

- Node.js v18 o superior
- MongoDB corriendo localmente en el puerto 27017

### 1. Iniciar MongoDB

**Windows** (si lo instalaste como servicio):
```bash
net start MongoDB
```

**macOS con Homebrew:**
```bash
brew services start mongodb-community
```

**Linux / manual:**
```bash
mongod --dbpath /data/db
```

**Alternativa — MongoDB Atlas:** reemplazá `MONGO_URI` en `backend/.env` con tu connection string de Atlas.

---

### 2. Configurar el backend

```bash
cd backend
npm install
cp .env.example .env
```

### 3. Cargar datos de prueba

```bash
npm run seed
```

Esto crea:
- 1 usuario admin (`admin@reservapp.com`)
- 1 usuario regular (`juan@example.com`)
- 8 actividades de ejemplo en distintas categorías

### 4. Iniciar el backend

```bash
npm run dev
```

API disponible en `http://localhost:5000`

---

### 5. Configurar e iniciar el frontend

```bash
cd ../frontend
npm install
cp .env.example .env
npm run dev
```

App disponible en `http://localhost:5173`

---

## Credenciales de prueba

| Rol | Email | Contraseña |
|---|---|---|
| Admin | admin@reservapp.com | admin123 |
| Usuario | juan@example.com | user123 |

---

## Endpoints del backend

### Autenticación (`/api/auth`)

| Método | Ruta | Descripción | Protegido |
|---|---|---|---|
| POST | `/api/auth/register` | Registrar usuario | No |
| POST | `/api/auth/login` | Iniciar sesión (devuelve JWT) | No |
| GET | `/api/auth/me` | Obtener usuario autenticado | JWT |

### Actividades (`/api/activities`)

| Método | Ruta | Descripción | Protegido |
|---|---|---|---|
| GET | `/api/activities` | Listar actividades (con filtros y paginación) | No |
| GET | `/api/activities/:id` | Ver actividad (incluye capacidad disponible) | No |
| POST | `/api/activities` | Crear actividad | JWT + Admin |
| PUT | `/api/activities/:id` | Editar actividad | JWT + Admin |
| DELETE | `/api/activities/:id` | Eliminar actividad (y sus reservas) | JWT + Admin |

### Reservas (`/api/reservations`)

| Método | Ruta | Descripción | Protegido |
|---|---|---|---|
| POST | `/api/reservations` | Crear reserva (valida capacidad y duplicados) | JWT |
| GET | `/api/reservations/my-reservations` | Mis reservas | JWT |
| GET | `/api/reservations` | Todas las reservas | JWT + Admin |
| GET | `/api/reservations/:id` | Ver reserva (propia o admin) | JWT |
| PATCH | `/api/reservations/:id/cancel` | Cancelar reserva | JWT |
| DELETE | `/api/reservations/:id` | Eliminar reserva | JWT |

---

## Rutas del frontend

| Ruta | Descripción | Requiere auth |
|---|---|---|
| `/` | Home | No |
| `/login` | Iniciar sesión | No |
| `/register` | Registrarse | No |
| `/activities` | Listado de actividades (búsqueda + filtro) | No |
| `/activities/:id` | Detalle de actividad y reserva | No |
| `/my-reservations` | Mis reservas activas y canceladas | Usuario |
| `/admin/activities` | Panel de gestión de actividades | Admin |
| `/admin/activities/new` | Crear nueva actividad | Admin |
| `/admin/activities/:id/edit` | Editar actividad existente | Admin |

---

## Flujo completo de prueba

**Como administrador:**
1. Ir a `/login`, ingresar `admin@reservapp.com` / `admin123`.
2. Ir a `/admin/activities` y crear una nueva actividad.
3. Editar o eliminar una actividad existente.

**Como usuario regular:**
4. Ir a `/register` y crear una cuenta nueva, o ir a `/login` con `juan@example.com` / `user123`.
5. Ir a `/activities` y explorar el listado. Usar búsqueda y filtros de categoría.
6. Hacer clic en "Ver detalles" de una actividad con cupos disponibles.
7. Seleccionar cantidad y hacer clic en "Reservar ahora".
8. Ir a `/my-reservations` para ver la reserva activa.
9. Hacer clic en "Cancelar reserva" para cancelarla.

---

## Estructura del proyecto

```
reservas-app/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js
│   │   ├── controllers/
│   │   │   ├── auth.controller.js
│   │   │   ├── activity.controller.js
│   │   │   └── reservation.controller.js
│   │   ├── middlewares/
│   │   │   ├── auth.middleware.js
│   │   │   ├── admin.middleware.js
│   │   │   ├── error.middleware.js
│   │   │   └── validate.middleware.js
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Activity.js
│   │   │   └── Reservation.js
│   │   ├── routes/
│   │   │   ├── auth.routes.js
│   │   │   ├── activity.routes.js
│   │   │   └── reservation.routes.js
│   │   ├── services/
│   │   │   ├── auth.service.js
│   │   │   ├── activity.service.js
│   │   │   └── reservation.service.js
│   │   ├── app.js
│   │   ├── server.js
│   │   └── seed.js
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   ├── ProtectedRoute.jsx
    │   │   ├── AdminRoute.jsx
    │   │   ├── ActivityCard.jsx
    │   │   ├── ActivityForm.jsx
    │   │   ├── ReservationCard.jsx
    │   │   ├── Loader.jsx
    │   │   └── ErrorMessage.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── hooks/
    │   │   └── useAuth.js
    │   ├── pages/
    │   │   ├── Home.jsx
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx
    │   │   ├── Activities.jsx
    │   │   ├── ActivityDetail.jsx
    │   │   ├── MyReservations.jsx
    │   │   ├── AdminActivities.jsx
    │   │   ├── ActivityCreate.jsx
    │   │   ├── ActivityEdit.jsx
    │   │   └── NotFound.jsx
    │   ├── services/
    │   │   ├── api.js
    │   │   ├── authService.js
    │   │   ├── activityService.js
    │   │   └── reservationService.js
    │   ├── styles/
    │   │   └── global.css
    │   ├── App.jsx
    │   └── main.jsx
    ├── .env.example
    └── package.json
```
