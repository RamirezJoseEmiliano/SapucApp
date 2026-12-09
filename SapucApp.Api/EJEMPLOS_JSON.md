# Contratos de la API - SapucApp

Este documento define qué envía y qué recibe el frontend en cada operación de la API.
Las rutas marcadas como **Implementado** ya existen en `backend`; el resto es el contrato acordado que se va a implementar en las próximas ramas.

| Estado | Significado |
| --- | --- |
| ✅ Implementado | Ya se puede probar en Swagger (`/swagger`) o con `SapucApp.Api.http`. |
| 📝 Acordado | Contrato definido, falta implementarlo. El front puede trabajar con estos ejemplos. |

## 0. Reglas generales

- **Formato:** todo es JSON. Las propiedades viajan en `camelCase`.
- **Autenticación:** las rutas protegidas exigen el header `Authorization: Bearer <token>`. El token sale de `login` o `register`.
- **Enums en solicitudes:** se envían como **número**.
- **Enums en respuestas:** se reciben como **texto** (`"Pena"`, `"Pendiente"`, etc.).
- **Fechas:** `DateOnly` en formato `"AAAA-MM-DD"` (ejemplo: `"2027-01-09"`).
- **Listados:** devuelven un **array JSON** (`[...]`), sin objeto contenedor ni paginación.
- **Errores:** todos los errores que arma la API usan el formato `ErrorResponseDto` (sección 5). **Excepción:** los `401` (sin token o con token vencido) y `403` (rol incorrecto) que genera el propio framework llegan **con cuerpo vacío**. El front tiene que decidir por el código de estado, no por el cuerpo.

### Valores de los enums

| Enum | Valores (número = texto) |
| --- | --- |
| `RolUsuario` | `1` = Turista, `2` = Prestador, `3` = Administrador |
| `CategoriaServicio` | `1` = Alojamiento, `2` = Pena, `3` = Traslado, `4` = Guia |
| `EstadoServicio` (moderación) | `1` = Pendiente, `2` = Aprobado, `3` = Rechazado |
| `EstadoPublicacion` | `1` = Activa, `2` = Pausada, `3` = Suspendida |
| `EstadoReserva` | `1` = Pendiente, `2` = Confirmada, `3` = Rechazada |
| `EstadoCuenta` | `1` = Activa, `2` = Pausada, `3` = Suspendida |

### Cómo se calculan los cupos

`cuposDisponibles = cupoTotal de esa fecha − suma de cantidadLugares de las reservas **Confirmadas** de esa fecha`.

Las reservas **Pendientes** no consumen cupos. Recién se descuentan cuando el prestador confirma.

## Resumen de endpoints

| Método | Ruta | Quién puede | Estado | Responsable |
| --- | --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Público | ✅ Implementado | Emiliano |
| `POST` | `/api/auth/login` | Público | ✅ Implementado | Emiliano |
| `GET` | `/api/users/me` | Cualquier usuario logueado | ✅ Implementado | Emiliano |
| `POST` | `/api/servicios` | Prestador | 📝 Acordado | Hernán |
| `GET` | `/api/servicios/mis-servicios` | Prestador | 📝 Acordado | Hernán |
| `GET` | `/api/servicios/pendientes` | Administrador | 📝 Acordado | Hernán |
| `PATCH` | `/api/servicios/{id}/moderacion` | Administrador | 📝 Acordado | Hernán |
| `GET` | `/api/servicios` | Público | 📝 Acordado | Hernán |
| `GET` | `/api/servicios/{id}` | Público | 📝 Acordado | Hernán |
| `POST` | `/api/reservas` | Turista | 📝 Acordado | Emiliano |
| `GET` | `/api/reservas/mis-reservas` | Turista | 📝 Acordado | Emiliano |
| `GET` | `/api/reservas/recibidas` | Prestador | 📝 Acordado | Emiliano |
| `PATCH` | `/api/reservas/{id}/estado` | Prestador dueño del servicio | 📝 Acordado | Hernán + Ramiro (cupos) |

---

## 1. Autenticación ✅

### `POST /api/auth/register` → `201 Created`

El registro público solo acepta `rol` 1 (Turista) o 2 (Prestador). El administrador se crea con el seed.

```json
{
  "nombre": "Prestador Demo",
  "email": "prestador@example.test",
  "password": "Demo-local-2026!",
  "rol": 2,
  "telefonoWhatsapp": "5493794112233"
}
```

### `POST /api/auth/login` → `200 OK`

```json
{
  "email": "prestador@example.test",
  "password": "Demo-local-2026!"
}
```

### Respuesta de `register` y `login` (`AuthResponseDto`)

```json
{
  "id": 6,
  "nombre": "Turista Demo",
  "email": "turista@example.test",
  "rol": "Turista",
  "estadoCuenta": "Activa",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

| Código | Cuándo |
| --- | --- |
| `400` | Datos inválidos o rol Administrador en el registro. |
| `401` | Email o contraseña incorrectos. |
| `403` | Cuenta suspendida. |
| `409` | El email ya está registrado. |

### `GET /api/users/me` → `200 OK` 🔒

```json
{
  "id": 2,
  "nombre": "Carlos Gómez",
  "email": "carlos.prestador@sapucapp.com",
  "rol": "Prestador",
  "estadoCuenta": "Activa",
  "telefonoWhatsapp": "5493794112233",
  "fechaCreacion": "2026-12-08T20:44:27Z"
}
```

---

## 2. Servicio: objeto de respuesta (`ServicioResponseDto`)

Todas las rutas de servicios devuelven este objeto (o un array de él).

```json
{
  "id": 1,
  "titulo": "Cabaña frente a los Esteros del Iberá",
  "descripcion": "Cabaña equipada para 4 personas con desayuno regional incluido.",
  "categoria": "Alojamiento",
  "precio": 45000.00,
  "fotos": [
    "https://placehold.co/800x500/2e7d32/ffffff/png?text=Cabana+Frente",
    "https://placehold.co/800x500/1565c0/ffffff/png?text=Cabana+Interior"
  ],
  "zona": "Colonia Carlos Pellegrini",
  "latitud": -28.5361,
  "longitud": -57.1725,
  "disponibilidades": [
    { "fecha": "2027-01-09", "cupoTotal": 4 },
    { "fecha": "2027-01-10", "cupoTotal": 4 }
  ],
  "fechaCupos": "2027-01-09",
  "cuposDisponibles": 2,
  "estadoModeracion": "Aprobado",
  "estadoPublicacion": "Activa",
  "nombrePrestador": "Carlos Gómez"
}
```

- `fechaCupos` y `cuposDisponibles` solo vienen cargados cuando la consulta incluye `?fecha=`. Sin fecha, ambos son `null`.
- `disponibilidades` muestra el cupo **total** de cada fecha. Lo que queda libre es `cuposDisponibles`.

---

## 3. Publicación y moderación de servicios 📝

### `POST /api/servicios` → `201 Created` 🔒 Prestador

El servicio se crea siempre con `estadoModeracion: "Pendiente"` y `estadoPublicacion: "Activa"`. No aparece en el catálogo hasta que un administrador lo apruebe.

Solicitud (`CrearServicioDto`):

```json
{
  "titulo": "Peña El Chamamecero",
  "descripcion": "Noche de chamamé en vivo con cena regional y pista de baile.",
  "categoria": 2,
  "precio": 18000.00,
  "fotos": [
    "https://placehold.co/800x500/6a1b9a/ffffff/png?text=Pena"
  ],
  "zona": "Corrientes Capital",
  "latitud": -27.4692,
  "longitud": -58.8306,
  "disponibilidades": [
    { "fecha": "2027-01-15", "cupoTotal": 10 },
    { "fecha": "2027-01-16", "cupoTotal": 6 }
  ]
}
```

Respuesta: un `ServicioResponseDto` con `estadoModeracion: "Pendiente"`.

Validaciones:

- `titulo` (máximo 150), `descripcion` (máximo 2000) y `zona` (máximo 100) son obligatorios.
- `precio` tiene que ser mayor a 0.
- Se aceptan hasta 10 fotos (URLs).
- `latitud` entre -90 y 90, `longitud` entre -180 y 180.
- `cupoTotal` no puede ser negativo, y no se puede repetir una fecha dentro de `disponibilidades`.

| Código | Cuándo |
| --- | --- |
| `400` | Alguna validación falla. |
| `401` | Sin token. |
| `403` | El usuario no es Prestador. |

### `GET /api/servicios/mis-servicios` → `200 OK` 🔒 Prestador

Devuelve todos los servicios del prestador logueado, **en cualquier estado** (Pendiente, Aprobado, Rechazado). Sirve para que el prestador vea si su publicación quedó pendiente.

Respuesta: `ServicioResponseDto[]`.

### `GET /api/servicios/pendientes` → `200 OK` 🔒 Administrador

Cola de moderación: servicios con `estadoModeracion: "Pendiente"`, del más antiguo al más nuevo.

Respuesta: `ServicioResponseDto[]`.

### `PATCH /api/servicios/{id}/moderacion` → `200 OK` 🔒 Administrador

Solicitud (`ModerarServicioDto`):

```json
{ "aprobar": true }
```

- `true`: pasa a `"Aprobado"` y empieza a aparecer en el catálogo.
- `false`: pasa a `"Rechazado"` y queda fuera del catálogo.

Respuesta: el `ServicioResponseDto` actualizado.

| Código | Cuándo |
| --- | --- |
| `400` | Falta `aprobar`. |
| `403` | El usuario no es Administrador. |
| `404` | No existe un servicio con ese `id`. |
| `409` | El servicio ya fue moderado (no está Pendiente). |

---

## 4. Catálogo 📝

### `GET /api/servicios` → `200 OK` (público, sin token)

Devuelve solo servicios con `estadoModeracion: "Aprobado"` y `estadoPublicacion: "Activa"`. Todos los filtros son opcionales y se pueden combinar.

| Parámetro | Ejemplo | Comportamiento |
| --- | --- | --- |
| `categoria` | `?categoria=2` o `?categoria=Pena` | Filtra por categoría. Acepta número o texto. |
| `zona` | `?zona=Corrientes` | Coincidencia parcial, sin distinguir mayúsculas. |
| `fecha` | `?fecha=2027-01-15` | Devuelve solo servicios con disponibilidad cargada **y al menos 1 cupo libre** esa fecha. Completa `fechaCupos` y `cuposDisponibles`. |

Ejemplo: `GET /api/servicios?categoria=2&fecha=2027-01-15&zona=Corrientes`

Respuesta: `ServicioResponseDto[]`. Si no hay resultados, devuelve `[]` (no es un error). Cada elemento trae `latitud` y `longitud` para dibujar el marcador en el mapa.

| Código | Cuándo |
| --- | --- |
| `400` | `categoria` o `fecha` con formato inválido. |

### `GET /api/servicios/{id}` → `200 OK` (público)

Detalle de un servicio. Acepta el mismo `?fecha=` para calcular los cupos de ese día.

- Un servicio aprobado y activo lo puede ver cualquiera.
- Uno pendiente, rechazado o pausado solo lo ven su prestador y el administrador. Para el resto responde `404`.

---

## 5. Reservas 📝

### Objeto de respuesta (`ReservaResponseDto`)

```json
{
  "id": 10,
  "servicioId": 1,
  "tituloServicio": "Cabaña frente a los Esteros del Iberá",
  "nombreTurista": "Laura Fernández",
  "nombrePrestador": "Carlos Gómez",
  "fecha": "2027-01-09",
  "cantidadLugares": 2,
  "estado": "Pendiente",
  "whatsappUrl": null
}
```

`whatsappUrl` es `null` mientras la reserva no esté **Confirmada**. Cuando se confirma:

- En `mis-reservas` (turista): link al WhatsApp del **prestador**, por ejemplo `"https://wa.me/5493794112233"`.
- En `recibidas` (prestador): link al WhatsApp del **turista**, si cargó su teléfono. Si no lo cargó, sigue en `null`.

### `POST /api/reservas` → `201 Created` 🔒 Turista

Solicitud (`CrearReservaDto`):

```json
{
  "servicioId": 1,
  "fecha": "2027-01-09",
  "cantidadLugares": 2
}
```

La reserva se guarda como `"Pendiente"` y **no descuenta cupos**.

| Código | Cuándo |
| --- | --- |
| `400` | `cantidadLugares` menor a 1, o el servicio no tiene disponibilidad cargada esa fecha. |
| `404` | El servicio no existe o no está aprobado y activo. |
| `409` | No alcanzan los cupos disponibles para esa fecha. |

### `GET /api/reservas/mis-reservas` → `200 OK` 🔒 Turista

Reservas del turista logueado, de la más nueva a la más vieja. Respuesta: `ReservaResponseDto[]`.

### `GET /api/reservas/recibidas` → `200 OK` 🔒 Prestador

Solicitudes recibidas en los servicios del prestador logueado. Respuesta: `ReservaResponseDto[]`.

### `PATCH /api/reservas/{id}/estado` → `200 OK` 🔒 Prestador dueño del servicio

Solicitud (`CambiarEstadoReservaDto`):

```json
{ "confirmar": true }
```

- `true`: pasa a `"Confirmada"`, descuenta los cupos de esa fecha y habilita `whatsappUrl`.
- `false`: pasa a `"Rechazada"` y no toca los cupos.

Solo se puede responder una reserva **Pendiente**. Confirmar dos veces la misma reserva no vuelve a descontar.

Respuesta: el `ReservaResponseDto` actualizado.

| Código | Cuándo |
| --- | --- |
| `403` | La reserva es de un servicio de otro prestador. |
| `404` | No existe la reserva. |
| `409` | La reserva ya fue respondida, o al confirmar ya no quedan cupos suficientes (por ejemplo, porque otra reserva tomó los últimos lugares). |

---

## 6. Respuesta de error (`ErrorResponseDto`)

```json
{
  "statusCode": 409,
  "mensaje": "No hay cupos suficientes disponibles para la fecha seleccionada.",
  "errores": null
}
```

En los errores de validación (`400`), `errores` trae el detalle de cada campo:

```json
{
  "statusCode": 400,
  "mensaje": "Datos de entrada inválidos.",
  "errores": [
    "El título es obligatorio.",
    "El precio debe ser mayor a 0."
  ]
}
```

---

## 7. Pendiente de definir (fuera de este contrato)

Estas acciones figuran en el README pero no tienen tarjeta asignada en Trello:

- El prestador **edita, pausa o elimina** sus publicaciones.
- El administrador **activa o suspende** usuarios y servicios.
