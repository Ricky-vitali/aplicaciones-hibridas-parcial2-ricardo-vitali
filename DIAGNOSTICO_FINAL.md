# Diagnóstico final — ReservApp

> Actualizado el 2026-12-07: se agregó la evolución "usuarios organizadores" (§6.1). La versión anterior (2026-12-06) cubría las correcciones para el final.
> Base: commit `9a0c31c` + cambios locales sin commitear (ver `git status`).
> No se reproducen secretos ni valores de `.env`.

**Estado general:** cumplen todos los requisitos que se pueden verificar en el repositorio y en local. Para entregar **falta el deploy**: la configuración está lista, pero no se publicó porque no hay acceso a una cuenta de hosting ni de MongoDB Atlas (ver §7). Mientras no exista una URL pública verificada, el proyecto **no está listo para entregar**.

---

## 1. Resumen del proyecto

ReservApp es una plataforma para reservar actividades: catálogo público con búsqueda y filtro, reservas con control de cupos, favoritos y perfil para los usuarios, publicación y gestión de actividades propias por cualquier usuario registrado ("Mis actividades", con participantes), y un BackOffice donde el admin gestiona todas las actividades, reservas y usuarios.

- **Backend:** Node/Express en **ES Modules**, MongoDB/Mongoose, JWT, bcryptjs y express-validator. Organizado en capas: `routes → validations → controllers → services → models`, más los `middlewares`.
- **Frontend:** React 18 + Vite, React Router 6, Context API (`AuthContext`, `FavoritesContext`) y Axios. Las llamadas HTTP están solo en `src/services/`.
- **Pruebas:** `backend/tests/api.test.js` (48 pruebas de la API, `node:test`, base aislada `reservapp_test`) y `frontend/tests/timezone.test.js` (4 pruebas de conversión de fechas).
- **Deploy preparado:** `render.yaml` (API + sitio estático con fallback de SPA) y MongoDB Atlas.

---

## 2. Matriz de cumplimiento

Estados: ✅ Cumple · 🟡 Parcial · ❌ No cumple · ❔ No verificable.

| Requisito | Origen | Estado | Evidencia |
|---|---|---|---|
| Validaciones fuera de las rutas | Devolución | ✅ | `backend/src/validations/*.validation.js`. Los routers solo conectan middlewares, por ejemplo `routes/auth.routes.js:8-10`. `grep "express-validator\|body(\|query(\|param(" src/routes` no devuelve resultados |
| ES Modules en el backend | Devolución | ✅ | `backend/package.json` tiene `"type": "module"`. `grep "require(\|module.exports\|exports."` no encuentra nada en `src/` ni en `tests/`. `npm start`, `npm run dev` y `npm run seed` ejecutados con éxito |
| API REST separada del frontend | Parcial/Final | ✅ | `backend/` y `frontend/` son independientes; el frontend consume `VITE_API_URL` |
| JWT, registro, login y hash | Parcial/Final | ✅ | `services/auth.service.js`, `middlewares/auth.middleware.js` y `models/User.js` (hook `pre('save')` + `toJSON` que elimina `password`). Tests: hash `$2…`, la contraseña nunca aparece en las respuestas y un rol enviado al registrarse se ignora |
| Usuarios + 2 entidades | Parcial/Final | ✅ | `User`, `Activity`, `Reservation` |
| CRUD de cada entidad | Parcial/Final | ✅ | Ver §4. Users: C (register), R (`/auth/me`, `/users`, `/users/:id`), U (`PATCH /users/me`, `PATCH /users/:id`), D (`DELETE /users/:id`) |
| Capas separadas (routers, controladores, servicios, middlewares, esquemas) | Parcial/Final | ✅ | Estructura descrita en el README. Las reglas de negocio (cupos, último admin, cascadas) están en `services/` |
| URIs adecuadas | Parcial/Final | ✅ | Recursos `/api/activities`, `/api/reservations`, `/api/users`; subrecurso `/api/users/me/favorites/:activityId` |
| Validación de datos (backend) | Parcial/Final | ✅ | Body, `:id` (`isMongoId`) y query (`search`, `category`, `page`, `limit`) validados. Búsqueda literal con `escapeRegex` (`services/activity.service.js:7`) |
| React con componentes funcionales y hooks | Parcial/Final | ✅ | Todos los componentes son funciones; hooks propios `useAuth` y `useFavorites` |
| Router y rutas privadas | Parcial/Final | ✅ | `frontend/src/App.jsx` (20 rutas), `ProtectedRoute`, `AdminRoute` |
| Vistas separadas del consumo de API | Parcial/Final | ✅ | `src/services/*.js`. `ReservationCard` pasó a ser solo de presentación |
| Estado con Context, State y Hooks | Parcial | ✅ | `AuthContext` (sesión) y `FavoritesContext` (favoritos compartidos entre vistas) |
| Validaciones en el frontend | Parcial/Final | ✅ | Login, Register, ActivityForm (incluye URL de imagen y capacidad entera), Profile (contraseñas coincidentes), AdminUserEdit y cantidad al reservar |
| FrontOffice público | Final | ✅ | `/`, `/activities`, `/activities/:id` y auth. Verificado en navegador |
| BackOffice | Final | ✅ | `/admin/activities`, `/admin/reservations`, `/admin/users` con la navegación `AdminNav`. Verificado en navegador |
| README | Parcial/Final | ✅ | Actualizado con descripción, roles, variables, estructura, endpoints, rutas, demo y deploy |
| `.env` documentados y entregados aparte | Parcial | ✅ | `.env.example` actualizados sin secretos y con instrucciones de entrega en el README. Los `.env` reales siguen sin versionarse |
| **Deploy accesible por internet** | Final | ❌ / ❔ | No hay un deploy existente en el repo. `render.yaml` está listo pero **no se pudo desplegar** (§7) |

---

## 3. Correcciones del profesor

### 3.1 "En las rutas tenés la lógica de validación"

- Nuevos `backend/src/validations/`:
  - `common.validation.js`
  - `auth.validation.js`
  - `activity.validation.js` (incluye la validación del query del listado)
  - `reservation.validation.js`
  - `user.validation.js`
- Cada archivo exporta arrays que ya incluyen el middleware `validate`. Las reglas y el formato de respuesta (`{ message: 'Validation error', errors: [{ field, message }] }`) se mantuvieron.
- Los cuatro routers ya no importan `express-validator`; solo encadenan `protect` / `adminOnly` / validación / controlador.
- Las reglas de negocio quedaron en los servicios: cupos, duplicados, fecha pasada, último admin y cascadas.

### 3.2 "Tenés las importaciones con CommonJS; deberías cambiarla a ECM"

- `"type": "module"` en `backend/package.json`; los 20 archivos originales, más los nuevos, usan `import`/`export`, con extensión `.js` en todos los imports relativos.
- La carga del `.env` va antes de evaluar el resto: `import 'dotenv/config'` es el **primer import** de `server.js` y `seed.js`. Además, `app.js` lee `CLIENT_URL` en cada request y no al cargarse el módulo.
- El frontend no se tocó en este aspecto: ya usaba ESM.

---

## 4. Entidades y CRUD

| Entidad | Create | Read | Update | Delete | Interfaz |
|---|---|---|---|---|---|
| **User** | `POST /api/auth/register` | `GET /api/auth/me`, `GET /api/users` (admin), `GET /api/users/:id` (admin) | `PATCH /api/users/me` (propio, sin rol; contraseña con la actual), `PATCH /api/users/:id` (admin: nombre, email, rol) | `DELETE /api/users/:id` (admin; no a sí mismo ni al último admin) | `Register`, `Profile`, `AdminUsers`, `AdminUserEdit` |
| **Activity** | `POST /api/activities` (cualquier usuario autenticado; `createdBy` = `req.user`) | `GET /api/activities`, `GET /api/activities/:id`, `GET /api/activities/mine`, `GET /api/activities/:id/participants` (organizador o admin) | `PUT /api/activities/:id` (organizador o admin) | `DELETE /api/activities/:id` (organizador o admin; cascada a reservas y favoritos) | `Activities`, `ActivityDetail`, `MyActivities`, `ActivityParticipants`, `AdminActivities`, `ActivityCreate`, `ActivityEdit` (las dos últimas compartidas por usuario y admin) |
| **Reservation** | `POST /api/reservations` | `my-reservations`, `GET /` (admin), `GET /:id` (dueño o admin) | `PATCH /:id/cancel` (dueño o admin) | `DELETE /:id` (dueño o admin) | `ActivityDetail`, `MyReservations`, `AdminReservations` |
| **Favoritos** (relación dentro de User) | `POST /api/users/me/favorites/:activityId` (`$addToSet`) | `GET /api/users/me/favorites` | — | `DELETE /api/users/me/favorites/:activityId` (`$pull`) | `FavoriteButton` (tarjetas y detalle), `MyFavorites` |

Para evitar referencias huérfanas:
- **Al eliminar un usuario** (`services/user.service.js`, `deleteUser`): se borran sus reservas, sus favoritos desaparecen con su documento y las actividades que organizaba pasan al admin que lo elimina, con las reservas de otros intactas. Si ese admin tenía reservas activas en esas actividades, se cancelan (nadie puede reservar lo que organiza). Las protecciones de "último admin" y "no eliminarse a sí mismo" se mantienen.
- **Al eliminar una actividad** (`services/activity.service.js`, `deleteActivity`): se borran sus reservas y se quita (`$pull`) de los favoritos de todos los usuarios.

---

## 5. Problemas de funcionamiento corregidos

| Problema | Corrección | Verificación |
|---|---|---|
| `?search=(` devolvía 500 | Búsqueda y categoría escapadas como texto literal | Test automatizado + navegador (estado vacío, sin error) |
| `page` y `limit` sin validar | `listActivitiesValidation` (`page ≥ 1`, `limit` entre 1 y 100) | Tests: `page=abc`, `page=0` y `limit=1000` → 400 |
| Al editar, la fecha se desplazaba por la zona horaria | Primero con `datetime-local`; ahora reemplazado por `utils/timezone.js` (zona fija Buenos Aires) y reenvío del instante original si la fecha no cambia (§6.1) | Tests de backend y frontend con varias zonas horarias + navegador |
| Los badges de cupos de las tarjetas nunca aparecían | El listado incluye `availableCapacity`/`reservedCount` (`addAvailability`); la tarjeta muestra "x de y cupos libres", "Pocos lugares", "Sin cupos" o "Finalizada" | Test + navegador |
| Se podían reservar actividades pasadas, y las fechas del seed ya habían pasado | El servicio rechaza fechas pasadas; el seed usa fechas relativas al día en que se ejecuta | Test + `npm run seed` en base aislada |
| `index.html` referenciaba `/vite.svg`, que no existía | `frontend/public/favicon.svg` | Build |
| `confirm()` nativo para eliminar o cancelar | `ConfirmDialog` sobre `<dialog>` (foco atrapado, Escape, textos que distinguen cancelar de eliminar) | Navegador |
| Etiquetas de formulario sin asociar | `htmlFor`/`id`, `aria-invalid`, `aria-describedby` y labels para búsqueda y filtro | Lectura del árbol de accesibilidad en navegador |
| En móvil, scroll horizontal de página en las tablas admin | `.table-container { position: relative }` (el `<caption class="sr-only">` escapaba del contenedor) | Vista de 390 px en navegador: `scrollWidth === clientWidth` |
| Contadores sin plural ("1 reservas") | Plurales en los encabezados del admin | Navegador |
| La CORS admitía un solo origen | `CLIENT_URL` acepta una lista separada por comas y rechaza orígenes no listados | `curl` con origen permitido (cabecera presente) y no permitido (ausente) |

---

## 6. Funcionalidades agregadas

- **Favoritos:**
  - Corazón en las tarjetas (`aria-pressed` + nombre accesible) y en el detalle (botón con texto).
  - Página privada `/favorites` con estados de carga, vacío y error.
  - Persistencia en MongoDB y estado compartido mediante `FavoritesContext`.
  - Si un visitante toca el corazón, se lo redirige a login con un aviso y vuelve a la página original después de ingresar.
- **Perfil** (`/profile`): edición de nombre y email, y cambio de contraseña con la contraseña actual.
- **Administración de usuarios** (`/admin/users`): listado, edición de nombre, email y rol, y eliminación.
- **Administración de reservas** (`/admin/reservations`): filtro por estado, cancelar y eliminar.
- **Mejora visual moderada** con la misma hoja de estilos (`global.css`):
  - Paleta y contraste ajustados: badges y alertas con texto más oscuro.
  - Tipografía, sombras, radios, botones (incluye `btn-outline-danger`) y foco visible global.
  - Barra de filtros, tablas, pestañas del panel admin, enlace "Saltar al contenido" y menú hamburguesa accesible en móvil (`aria-expanded`).
  - Se conservaron el layout, la jerarquía y los recorridos existentes.

### 6.1 Evolución: usuarios organizadores (2026-12-07)

Sin rol nuevo: siguen `user` y `admin`. Cualquier usuario registrado es organizador de las actividades que publica.

| Aspecto | Implementación |
|---|---|
| Propiedad | `createdBy` = organizador, asignado desde `req.user` en `createActivity`. El servicio solo acepta los campos editables (`pickEditable`), así que `createdBy`, `_id` y similares enviados en el body se ignoran al crear y al editar. Del organizador se expone solo `{ _id, name }` |
| Permisos | `POST /activities` requiere sesión (ya no admin). `PUT`, `DELETE` y `GET /:id/participants` pasan por `findManageableActivity`: organizador o admin, si no `403`. Rutas sin lógica de validación nueva; la regla "fecha futura" para crear está en `validations/activity.validation.js` |
| Mis actividades | `GET /activities/mine` + página `/my-activities` (próximas / finalizadas, capacidad, reservados, disponibles, participantes, editar, eliminar, estados de carga/error/vacío) |
| Participantes | `GET /activities/:id/participants`: reservas con `user: { _id, name }`, `quantity`, `status`, `createdAt` y totales separando **lugares** (`reservedSeats`) de **reservas** (`activeReservations`). Página `ActivityParticipants`, de solo consulta |
| Reglas | No reservar lo propio (`403`); capacidad ≥ lugares ocupados (`400`); con reservas activas no se cambia la fecha (`400`, también admin); fecha nueva siempre futura; actividad pasada editable si no se toca la fecha |
| Fechas | Zona `America/Argentina/Buenos_Aires` explícita. Se guarda UTC; `utils/timezone.js` convierte con `Intl` sin usar la zona del navegador; el formulario reenvía el instante original si no cambió. El seed también arma las horas en hora de Argentina |
| Calendario | `DateTimePicker.jsx` propio (sin dependencias): español, semana desde lunes, meses navegables, día seleccionado y "hoy" marcados, días pasados deshabilitados, hora + minutos (pasos de 5), foco visible, flechas / Inicio / Fin / Re Pág / Av Pág, nota de zona horaria y resumen de lo elegido. Con reservas activas el campo se muestra bloqueado con explicación |
| Reutilización | Un solo `ActivityForm`, `ActivityCreate`, `ActivityEdit` y `ActivityParticipants` para usuario y admin (prop `backTo`); `DeleteActivityDialog` y `CapacitySummary` compartidos; `isOwnActivity` en `utils/ownership.js` |
| Integración | Link "Mis actividades" en la navbar (separado de "Mis reservas"); en el detalle, el organizador ve "Ver participantes / Editar / Eliminar" en lugar de reservar y se muestra "Organiza: …"; insignia "Tu actividad" en tarjetas; columna "Organiza" y botón "Participantes" en el panel admin |
| Migración | No hace falta: las actividades existentes ya tienen `createdBy` (el admin que las creó). Correr el seed es opcional y solo para tener los datos de demo nuevos |

---

## 7. Pruebas ejecutadas

| Comprobación | Resultado |
|---|---|
| `npm test` (backend, 48 pruebas: auth, actividades, cupos/permisos, favoritos, **organizadores**, **fechas/zonas horarias**, usuarios) sobre `reservapp_test` | **48/48 OK** (2026-12-07) |
| `npm test` (frontend, 4 pruebas de `timezone.js` y `formatDateTime` repetidas con TZ UTC, Buenos Aires, Tokio, Los Ángeles y Madrid) | **4/4 OK** |
| `node --check` en todo `backend/src` + análisis estático de CommonJS y de reglas en routes | OK, sin coincidencias |
| `npm start` y `npm run dev` (nodemon) contra una base aislada | Ambos conectan y levantan |
| `npm run seed` sobre la base aislada `reservapp_e2e` | OK |
| Protección del seed con una URI remota ficticia | Se cancela con exit 1 sin conectarse |
| `vite build` (a una carpeta temporal, sin generar `dist/` en el repo) | OK (también después de la evolución) |
| CORS con origen permitido y no permitido | Correcto |
| Fallback de rutas en dev (`/admin/users` directo) | 200 |

**En navegador (Chrome, contra `reservapp_e2e`, con datos creados en la sesión):**
- **Visitante:** catálogo, corazón → login con aviso, redirección de `/my-reservations` a login.
- **Registro:** validación de campos vacíos y alta de un usuario nuevo.
- **Favoritos:** dos agregados, persisten tras recargar (`aria-pressed=true`), y se quita uno desde `/favorites`.
- **Búsqueda con `(`:** estado vacío, sin error.
- **Reserva:** cantidad mayor a los cupos → error; 3 cupos → los disponibles pasan de 10 a 7. Cancelación con diálogo → reserva cancelada.
- **Perfil:** cambio de nombre reflejado en la navbar.
- **Permisos:** un usuario común que entra a `/admin/users` es redirigido al inicio. Logout correcto.
- **Admin:**
  - Eliminar reserva con diálogo.
  - Editar una actividad sin tocar la fecha (instante conservado).
  - Crear una actividad: 6 errores con el formulario vacío y error de URL de imagen.
  - Eliminar una actividad.
  - Quitarse el rol siendo el único admin → bloqueado con mensaje.
  - Eliminar un usuario; el botón de autoeliminación aparece deshabilitado.
- **Vista móvil (390 px):** catálogo, detalle, perfil, panel de usuarios y menú desplegado.

**En navegador, evolución "organizadores" (2026-12-07, contra `reservapp_e2e` sembrada y luego eliminada, con Juan, Lucía y el admin):**
- Juan: "Mis actividades" muestra "Clase de Tango" con 30 / 2 / 28. Al editarla, la fecha aparece bloqueada con la explicación; capacidad 1 → error "no puede ser menor a los 2 lugares"; con capacidad 25 guarda y el instante queda idéntico (`2026-12-15T22:00:00.000Z`).
- Juan publica una actividad con el calendario: formulario vacío → 6 mensajes; navegación por teclado (→, ↓, Av Pág) llega a 15/1/2027; 18:30 elegido → guardado `2027-01-15T21:30:00.000Z` con `createdBy` Juan. En el detalle ve el panel de organizador y no el formulario de reserva; `POST /reservations` propio → 403.
- Lucía: ve "Organiza: Juan Perez", agrega a favoritos y reserva 3 de 4 lugares. Al abrir por URL los participantes o la edición de la actividad de Juan → mensaje de acceso denegado. "Mis actividades" vacía con botón para publicar la primera.
- Juan: participantes = Lucía, 3 lugares, activa; totales 4 / 3 / 1. Eliminar → el diálogo advierte "3 lugares reservados"; tras confirmar, en la base no quedan la actividad, sus reservas ni el favorito de Lucía.
- Admin: columna "Organiza"; editar la actividad de Juan muestra la fecha bloqueada; cambiar la fecha por API → 400; ve los participantes.
- Calendario en 390 px (iframe): una columna, sin scroll horizontal, días de 37 px.
- Catálogo, filtros y paginación siguen respondiendo.

**Limitación de la prueba en navegador:** a mitad de la sesión, los clics y teclas simulados por la herramienta dejaron de llegar a la página (no se registraba ni un `pointerdown`). Los flujos admin posteriores (eliminar reserva, crear, editar y eliminar actividad, usuarios) se ejecutaron disparando `element.click()` y eventos de input en el DOM: corren los mismos handlers de React contra la API real, pero no son una interacción física. En la prueba del 2026-12-07 pasó lo mismo desde el inicio: todo el recorrido (incluido el teclado del calendario, con `KeyboardEvent` despachados) se hizo por DOM. La ventana tampoco se pudo redimensionar, así que la vista móvil se revisó en `iframe`s de 390 px.

**No verificado:**
- El deploy: no existe.
- El rewrite de Render en producción.
- El funcionamiento con MongoDB Atlas.
- Concurrencia: dos reservas simultáneas podrían superar el cupo por milisegundos, porque no se usan transacciones.

Las bases `reservapp_e2e` y `reservapp_test` quedaron vacías o eliminadas. La base de desarrollo `reservapp` **no se modificó**.

---

## 8. Pendientes

### Obligatorio para entregar

1. **Deploy público:** requiere una cuenta en MongoDB Atlas y otra en Render (u otro host gratuito), que solo puede crear el dueño del proyecto. Los pasos exactos están en el README, sección "Despliegue":
   - Crear el cluster M0 y su usuario.
   - Ejecutar una vez `SEED_FORCE=true npm run seed` sobre la base **nueva**.
   - Crear el Blueprint en Render con `render.yaml`.
   - Cargar `MONGO_URI`, `CLIENT_URL` y `VITE_API_URL`.
   - Verificar `/api/health`, el login y las rutas internas cargadas directamente.
2. Escribir las **URLs verificadas** en el README.
3. Preparar los **`.env` reales** (local y producción) para entregarlos por separado.
4. Hacer **commit** de los cambios (todavía no están commiteados).

### Recomendado antes de la defensa

- En la base local `reservapp`, las actividades del seed anterior tienen fechas pasadas: correr `npm run seed` (borra y recarga esa base local) para que vuelvan a poder reservarse.
- Repetir a mano el recorrido del README (puntos 3 y 5) con mouse y teclado reales, ya que se probó disparando eventos en el DOM.
- Correr `npm run seed` en la base local también agrega a Lucía y la actividad organizada por Juan para la demo de organizador/participante.

### Opcional (fuera de la consigna)

- Paginación visual en el catálogo (hoy pide hasta 100 actividades).
- Transacciones o una actualización atómica para evitar sobreventa en reservas concurrentes.
- Edición de la cantidad de una reserva.
