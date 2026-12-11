# 🌿 SapucApp

**Turismo cultural en Corrientes.**

SapucApp conecta a quienes visitan Corrientes con prestadores locales de peñas, alojamientos, traslados y guías. El turista busca un servicio, elige un día con lugares libres y pide su lugar. El prestador confirma o rechaza el pedido y, si lo confirma, los dos pueden escribirse por WhatsApp.

> **Estado:** en desarrollo. Este README describe lo que la app hace hoy.

## Perfiles

### Turista

- Mira el catálogo de servicios aprobados y lo filtra por categoría (alojamiento, peña, traslado o guía), localidad y día. El catálogo se puede ver sin cuenta.
- Abre el detalle de un servicio: fotos, descripción, precio por persona, fechas con lugares libres y un botón para ver la ubicación en Google Maps.
- Pide lugares para un día. La reserva queda **Pendiente** hasta que responde el prestador.
- Sigue sus reservas en **Mis reservas**. Si una está **Confirmada**, tiene un botón para escribirle al prestador por WhatsApp. Si está **Rechazada**, puede elegir otro día.

### Prestador

- Publica servicios: categoría, nombre, descripción, precio por persona, localidad y los días con su cupo de lugares. Si quiere, suma una dirección, la ubicación exacta y fotos (con el enlace de una foto que ya esté en internet).
- Ve sus publicaciones en **Mis servicios**, con el estado de cada una (en revisión, publicado o no aprobado) y los lugares libres de las próximas fechas.
- Responde los pedidos en **Solicitudes recibidas**: los confirma o los rechaza. En su inicio ve cuántos pedidos esperan respuesta.
- Cuando confirma una reserva, tiene un botón para escribirle al turista por WhatsApp.

### Administrador

- Su cuenta la crea la API al arrancar, con los datos de `AdminSeed` (ver [Cómo correrlo en local](#cómo-correrlo-en-local)). No se puede crear desde el registro.
- **La moderación de publicaciones está en desarrollo.** La API ya tiene los endpoints para listar los servicios pendientes y aprobarlos o rechazarlos (`GET /api/servicios/pendientes` y `PATCH /api/servicios/{id}/moderacion`), pero en el front el administrador todavía no tiene una pantalla para hacerlo: su inicio lo muestra como «Muy pronto». Mientras tanto, un servicio nuevo queda **en revisión** y no aparece en el catálogo hasta que se aprueba desde Swagger con la cuenta de administrador.

### Cuenta y acceso

- Cualquiera puede registrarse como turista o como prestador. El WhatsApp es opcional.
- Todas las cuentas pueden ingresar, cerrar sesión y recuperar la contraseña desde «¿Olvidaste tu contraseña?»: llega un link por mail que sirve una sola vez y durante 24 horas. Por ahora el mail no se envía: la API lo escribe en su consola, con el link.

## Cómo funciona una reserva

1. El turista elige un servicio, un día y cuántos lugares quiere. La reserva queda **Pendiente**.
2. El prestador la **confirma** o la **rechaza**. La API no deja confirmar más lugares de los que quedan libres.
3. Los lugares se descuentan del cupo recién cuando la reserva queda **Confirmada**: las pendientes no ocupan lugar.
4. Con la reserva confirmada, cada uno ve un botón para escribirle al otro por WhatsApp (si el otro cargó su número).

## Tecnologías

| Parte | Qué usa |
| --- | --- |
| Backend | ASP.NET Core (.NET 10) en capas (N-Tier), ASP.NET Core Identity para usuarios, contraseñas y roles, y JWT para autenticar los pedidos a la API. |
| Base de datos | SQL Server, con Entity Framework Core y migraciones. |
| Frontend | Next.js 16 (App Router) + TypeScript + Tailwind CSS. El JWT se guarda en una cookie httpOnly. |

El backend está dividido en cuatro proyectos:

| Proyecto | Qué tiene |
| --- | --- |
| `SapucApp.Api` | Controladores, configuración (`Program.cs`) y la carga inicial de roles y usuarios (`DbInitializer.cs`). |
| `SapucApp.Services` | Lógica de negocio y DTOs. |
| `SapucApp.Data` | `AppDbContext` y migraciones. |
| `SapucApp.Entities` | Modelos y enums. |

El front está en `frontend/`. En `docs/` están el diagrama de la base de datos y `seed.sql`, con datos de ejemplo.

## Cómo correrlo en local

### Requisitos

- SDK de .NET 10.
- SQL Server. La conexión por defecto (en `SapucApp.Api/appsettings.json`) usa `localhost\SQLEXPRESS` con autenticación de Windows.
- La herramienta de Entity Framework: `dotnet tool install --global dotnet-ef`.
- Node.js 20.9 o más nuevo.

### 1. Cargar los user-secrets de la API

Desde la raíz del repo, con tus propios valores:

```bash
dotnet user-secrets set "Jwt:Key" "<clave-de-al-menos-32-caracteres>" --project SapucApp.Api
dotnet user-secrets set "AdminSeed:Email" "<email-del-administrador>" --project SapucApp.Api
dotnet user-secrets set "AdminSeed:Password" "<contraseña-del-administrador>" --project SapucApp.Api
```

- `Jwt:Key` es obligatoria y tiene que tener al menos 32 caracteres. Sin ella no arrancan ni la API ni `dotnet ef`.
- `AdminSeed:Email` y `AdminSeed:Password` crean la cuenta de administrador (la contraseña necesita al menos 6 caracteres). Si faltan, la API arranca igual, pero sin administrador.
- Si tu SQL Server no es `localhost\SQLEXPRESS`, cargá tu cadena de conexión en `ConnectionStrings:DefaultConnection` con el mismo comando.

### 2. Crear la base de datos

```bash
dotnet ef database update --project SapucApp.Data --startup-project SapucApp.Api
```

Las migraciones están en `SapucApp.Data` y la configuración en `SapucApp.Api`: por eso el comando nombra los dos proyectos.

### 3. Levantar la API

```bash
dotnet run --project SapucApp.Api
```

La API queda en <http://localhost:5145> y Swagger en <http://localhost:5145/swagger>. Al arrancar crea los roles, el administrador y los usuarios demo.

**Datos de ejemplo (opcional):** después de arrancar la API al menos una vez, abrí `docs/seed.sql` en SQL Server Management Studio, conectado a la base `SapucAppDb`, y ejecutalo. Carga servicios de los prestadores demo (uno queda en revisión) y algunas reservas de los turistas demo.

### 4. Levantar el front

En otra terminal, desde la raíz del repo:

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

`.env.local` le dice al front dónde está la API (`NEXT_PUBLIC_API_URL=http://localhost:5145`). Después abrí <http://localhost:3000>.

## Usuarios demo

Los crea la API al arrancar. La contraseña de todos es `Demo1234`.

| Perfil | Email |
| --- | --- |
| Turista | `laura.turista@gmail.com` |
| Turista | `martin.turista@gmail.com` |
| Prestador | `carlos.prestador@sapucapp.com` |
| Prestador | `ramon.prestador@sapucapp.com` |
| Administrador | El que cargaste en `AdminSeed:Email` |
