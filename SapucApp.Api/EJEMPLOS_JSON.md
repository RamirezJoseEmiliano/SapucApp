# Contratos de la API - SapucApp

Este documento define qué envía y qué recibe el frontend en cada operación de la API.
Las rutas marcadas como **Implementado** ya existen en `backend` y el documento describe lo que hace el código. El resto es el contrato acordado que se va a implementar en las próximas ramas.

| Estado | Significado |
| --- | --- |
| ✅ Implementado | Ya está en `backend`. Se puede probar en Swagger (`/swagger`) o con `SapucApp.Api.http`. |
| 🔀 En PR | Implementado y probado en la rama `feat/servicios-reservas`, esperando revisión para entrar a `backend`. El front puede programar contra este contrato. |
| 📝 Acordado | Contrato definido, falta implementarlo. El front puede trabajar con estos ejemplos. |

## 0. Reglas generales

- **Formato:** todo es JSON. Las propiedades viajan en `camelCase`.
- **Autenticación:** las rutas protegidas exigen el header `Authorization: Bearer <token>`. El token sale de `login` o `register`.
- **Enums en solicitudes:** se envían como **número**.
- **Enums en respuestas:** se reciben como **texto** (`"Pena"`, `"Pendiente"`, etc.).
- **Fechas:** `DateOnly` en formato `"AAAA-MM-DD"` (ejemplo: `"2027-01-09"`).
- **Listados:** devuelven un **array JSON** (`[...]`), sin objeto contenedor ni paginación.
- **Errores:** todos los errores que arma la API usan el formato `ErrorResponseDto` (sección 6). **Excepción:** los `401` (sin token o con token vencido) y `403` (rol incorrecto) que genera el propio framework llegan **con cuerpo vacío**. El front tiene que decidir por el código de estado, no por el cuerpo.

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
| `POST` | `/api/auth/olvide-contrasena` | Público | 🔀 En PR (`feat/recuperar-contrasena`) | Emiliano |
| `POST` | `/api/auth/restablecer-contrasena` | Público | 🔀 En PR (`feat/recuperar-contrasena`) | Emiliano |
| `POST` | `/api/servicios` | Prestador | 🔀 En PR | Hernán |
| `GET` | `/api/servicios/mios` | Prestador | 🔀 En PR | Hernán |
| `GET` | `/api/servicios/pendientes` | Administrador | 🔀 En PR | Hernán |
| `PATCH` | `/api/servicios/{id}/moderacion` | Administrador | 🔀 En PR | Hernán |
| `GET` | `/api/servicios` | Público | 🔀 En PR | Hernán |
| `GET` | `/api/servicios/{id}` | Público | 🔀 En PR | Hernán |
| `POST` | `/api/reservas` | Turista | 🔀 En PR | Hernán |
| `GET` | `/api/reservas/mias` | Turista | 🔀 En PR | Hernán |
| `GET` | `/api/reservas/recibidas` | Prestador | 🔀 En PR | Hernán |
| `PATCH` | `/api/reservas/{id}/estado` | Prestador dueño del servicio | 🔀 En PR | Hernán + Ramiro (cupos) |

> El código de servicios y reservas parte de la implementación de Emiliano (rama `respaldo/servicios-reservas-emiliano`), con correcciones y pruebas de Hernán.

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

### `POST /api/auth/olvide-contrasena` → `200 OK` 🔀

«¿Olvidaste tu contraseña?». Si el email es de una cuenta, la API genera un token con Identity (`GeneratePasswordResetTokenAsync`) y manda un mail con el link usando `IEmailSender`. Program.cs elige cómo:

- Si está configurado `Smtp:User`, el mail **sale de verdad por SMTP** (Gmail) con `SmtpEmailSender`, en HTML y en texto.
- Si no, usa `ConsoleEmailSender`: el mail **se escribe en la consola de la API** (de ahí se copia el link para probar).

El mail se manda **en segundo plano**: la API responde enseguida y el envío sigue después (así la demora de Gmail no delata qué emails tienen cuenta). Si el mail no se puede mandar (por ejemplo, Gmail rechaza la clave), el error queda en el log de la API; la respuesta ya fue el mismo `200`.

```json
{
  "email": "turista@example.test"
}
```

Responde **siempre `200` con el mismo mensaje**, exista o no la cuenta, para no revelar qué emails están registrados:

```json
{
  "mensaje": "Si el email es de una cuenta de SapucApp, te mandamos un link para crear una contraseña nueva."
}
```

El link lleva al front: `{Frontend:Url}/restablecer-contrasena?email=...&token=...`. El token va en Base64Url (sin `+`, `/` ni `=`, que se rompen en una URL) y sirve **24 horas y una sola vez**.

`Frontend:Url` sale de la configuración y nunca del pedido (si no, alguien podría hacer que el mail lleve a otra página). En desarrollo viene de `launchSettings.json` (`http://localhost:3000`); en el deploy hay que cargar la variable de entorno `Frontend__Url`.

Para que en el deploy los mails salgan de verdad, también hay que cargar `Smtp__User` (la cuenta de Gmail) y `Smtp__Password` (su clave de aplicación). `Host`, `Port` y `FromName` ya vienen en `appsettings.json`. En local, `User` y `Password` se cargan con `dotnet user-secrets`, nunca en el repo.

| Código | Cuándo |
| --- | --- |
| `400` | Email vacío o con formato inválido. |
| `500` | Falta configurar `Frontend:Url` (pasa con cualquier email, así tampoco revela nada). |

### `POST /api/auth/restablecer-contrasena` → `200 OK` 🔀

Recibe el email y el token **tal como vienen en el link** y la contraseña nueva (mínimo 6 caracteres). Usa `ResetPasswordAsync`, que además invalida el link: no sirve dos veces.

```json
{
  "email": "turista@example.test",
  "token": "Q2ZESjhBTm...",
  "nuevaPassword": "Nueva-clave-2026"
}
```

```json
{
  "mensaje": "Listo: cambiaste tu contraseña. Ya podés ingresar con la nueva."
}
```

| Código | Cuándo |
| --- | --- |
| `400` | Faltan datos o la contraseña nueva no cumple las reglas de Identity. |
| `410` | El link ya no sirve: venció, ya se usó, está cortado o el email no tiene cuenta. No se dice cuál de esas cosas pasó. El front muestra «Pedí un link nuevo». |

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
    { "fecha": "2027-01-09", "cupoTotal": 4, "cuposDisponibles": 2 },
    { "fecha": "2027-01-10", "cupoTotal": 4, "cuposDisponibles": 4 }
  ],
  "fechaCupos": "2027-01-09",
  "cuposDisponibles": 2,
  "estadoModeracion": "Aprobado",
  "estadoPublicacion": "Activa",
  "nombrePrestador": "Carlos Gómez"
}
```

- Cada elemento de `disponibilidades` trae el cupo total de esa fecha y los lugares que **quedan libres** (`cuposDisponibles`), ordenados por fecha.
- `fechaCupos` y `cuposDisponibles` (los de primer nivel) solo vienen cargados en el catálogo cuando la consulta incluye `?fecha=`. En el resto de los casos son `null`; los cupos de cada día se leen en `disponibilidades`.

---

## 3. Publicación y moderación de servicios 🔀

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

Respuesta: un `ServicioResponseDto` con `estadoModeracion: "Pendiente"`. El header `Location` apunta a `/api/servicios/{id}`.

Validaciones:

- `titulo` (máximo 150), `descripcion` (máximo 2000) y `zona` (máximo 100) son obligatorios y no pueden ser solo espacios.
- `precio` tiene que ser mayor a 0.
- Se aceptan hasta 10 fotos. Cada una tiene que ser una URL `http` o `https` de hasta 500 caracteres. Las vacías se ignoran.
- `latitud` entre -90 y 90, `longitud` entre -180 y 180.
- En `disponibilidades`: `cupoTotal` no puede ser negativo, no se puede repetir una fecha y no se aceptan fechas pasadas.

| Código | Cuándo |
| --- | --- |
| `400` | Alguna validación falla. |
| `401` | Sin token. |
| `403` | El usuario no es Prestador. |

### `GET /api/servicios/mios` → `200 OK` 🔒 Prestador

Devuelve todos los servicios del prestador logueado, **en cualquier estado** (Pendiente, Aprobado, Rechazado), del más nuevo al más viejo. Sirve para que el prestador vea si su publicación quedó pendiente.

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

Un servicio ya moderado se puede volver a moderar (por ejemplo, pasar de Aprobado a Rechazado).

Respuesta: el `ServicioResponseDto` actualizado.

| Código | Cuándo |
| --- | --- |
| `400` | Falta `aprobar`. |
| `403` | El usuario no es Administrador. |
| `404` | No existe un servicio con ese `id`. |

---

## 4. Catálogo 🔀

### `GET /api/servicios` → `200 OK` (público, sin token)

Devuelve solo servicios con `estadoModeracion: "Aprobado"` y `estadoPublicacion: "Activa"`, cuyo prestador tenga la cuenta activa. Vienen ordenados por título. Todos los filtros son opcionales y se pueden combinar.

| Parámetro | Ejemplo | Comportamiento |
| --- | --- | --- |
| `categoria` | `?categoria=2` o `?categoria=Pena` | Filtra por categoría. Acepta número o texto. |
| `zona` | `?zona=Corrientes` | Coincidencia parcial (la zona contiene el texto buscado). |
| `fecha` | `?fecha=2027-01-15` | Devuelve solo servicios con disponibilidad cargada esa fecha. Completa `fechaCupos` y `cuposDisponibles`. |

> ⚠️ El filtro por `fecha` incluye servicios **sin lugares libres** ese día (`cuposDisponibles: 0`). El front tiene que mostrarlos como agotados o deshabilitar el botón de reservar.

Ejemplo: `GET /api/servicios?categoria=2&fecha=2027-01-15&zona=Corrientes`

Respuesta: `ServicioResponseDto[]`. Si no hay resultados, devuelve `[]` (no es un error). Cada elemento trae `latitud` y `longitud` para dibujar el marcador en el mapa.

| Código | Cuándo |
| --- | --- |
| `400` | `categoria` o `fecha` con formato inválido. |

### `GET /api/servicios/{id}` → `200 OK` (público)

Detalle de un servicio. No recibe `?fecha=`: los cupos libres de cada día vienen en `disponibilidades`.

- Un servicio aprobado, activo y con prestador activo lo puede ver cualquiera.
- Uno pendiente, rechazado, pausado o de un prestador suspendido solo lo ven su prestador y el administrador. Para el resto responde `404`.

---

## 5. Reservas 🔀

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
  "estado": "Confirmada",
  "whatsappUrl": "https://wa.me/5493794112233?text=Hola%2C%20soy%20Laura%20Fern%C3%A1ndez..."
}
```

`whatsappUrl` es `null` mientras la reserva esté **Pendiente** o **Rechazada**, para los dos perfiles. Cuando se confirma:

- En `mias` (turista): link al WhatsApp del **prestador**.
- En `recibidas` (prestador): link al WhatsApp del **turista**.

El link ya trae un mensaje armado (`?text=...`) con el servicio y la fecha. Si la otra persona no cargó su teléfono, sigue en `null`. El front solo tiene que mostrar el botón cuando `whatsappUrl` no sea `null`.

### `POST /api/reservas` → `201 Created` 🔒 Turista

Solicitud (`CrearReservaDto`):

```json
{
  "servicioId": 1,
  "fecha": "2027-01-09",
  "cantidadLugares": 2
}
```

La reserva se guarda como `"Pendiente"` y **no descuenta cupos**. Respuesta: el `ReservaResponseDto` creado.

| Código | Cuándo |
| --- | --- |
| `400` | `cantidadLugares` menor a 1, fecha pasada, o el servicio no tiene disponibilidad cargada esa fecha. |
| `403` | El usuario no es Turista. |
| `404` | El servicio no existe o no está aprobado y activo. |
| `409` | No alcanzan los cupos libres para esa fecha, o el turista ya tiene una reserva Pendiente o Confirmada para ese servicio y fecha. |

### `GET /api/reservas/mias` → `200 OK` 🔒 Turista

Reservas del turista logueado, de la más nueva a la más vieja. Respuesta: `ReservaResponseDto[]`.

### `GET /api/reservas/recibidas` → `200 OK` 🔒 Prestador

Solicitudes recibidas en los servicios del prestador logueado, ordenadas por fecha del servicio y después por orden de llegada. Respuesta: `ReservaResponseDto[]`.

| Parámetro | Ejemplo | Comportamiento |
| --- | --- | --- |
| `estado` (opcional) | `?estado=Pendiente` o `?estado=1` | Filtra por estado. Acepta número o texto. |

### `PATCH /api/reservas/{id}/estado` → `200 OK` 🔒 Prestador dueño del servicio

Solicitud (`CambiarEstadoReservaDto`):

```json
{ "confirmar": true }
```

- `true`: pasa a `"Confirmada"`, descuenta los cupos de esa fecha y habilita `whatsappUrl`.
- `false`: pasa a `"Rechazada"` y no toca los cupos.

Solo se puede responder una reserva **Pendiente**. Confirmar dos veces la misma reserva no vuelve a descontar.

Respuesta: el `ReservaResponseDto` actualizado (con la vista del prestador: `whatsappUrl` apunta al turista).

| Código | Cuándo |
| --- | --- |
| `403` | El usuario no es Prestador. |
| `404` | No existe la reserva, **o es de un servicio de otro prestador** (para no revelar reservas ajenas, se responde como si no existiera). |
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
