# 🌿 SapucApp

**Turismo cultural en Corrientes.**

SapucApp conecta a quienes visitan Corrientes con prestadores locales de peñas, alojamientos, traslados y guías. El turista busca un servicio en el catálogo o en el mapa, elige un día con lugares libres y pide su lugar. El prestador confirma o rechaza el pedido y, si lo confirma, los dos pueden escribirse por WhatsApp. Cada servicio nuevo lo revisa un administrador antes de que aparezca en el catálogo.

Se puede usar desde la computadora o desde el celular: el sitio se adapta a pantallas chicas.

## Demo online

| Parte | Dirección |
| --- | --- |
| Front (Vercel) | PENDIENTE |
| API (Azure) | <https://sapucapp-api-j2es5.azurewebsites.net/swagger> |

Para probar la API desde Swagger, ingresá con una de las [cuentas demo](#usuarios-demo) en `POST /api/auth/login`, copiá el `token` de la respuesta y pegalo en **Authorize** (sin la palabra Bearer).

Si la API estuvo un rato sin uso, el primer pedido puede tardar: en el plan gratuito, la base de Azure SQL se pausa sola y la API reintenta mientras se despierta.

### Variables de entorno

En Azure, la API toma su configuración de estas variables. Son las mismas claves que en local (ver [Cómo correrlo en local](#cómo-correrlo-en-local)), con `__` en lugar de `:`. Los valores secretos no están en el repo: se cargan solo en Azure.

| Variable de Azure | Qué es |
| --- | --- |
| `ConnectionStrings__DefaultConnection` | La cadena de conexión a la base de Azure SQL. También se puede cargar en la sección de cadenas de conexión de Azure, con el nombre `DefaultConnection`. |
| `Jwt__Key` | La clave con la que se firman los JWT. Tiene que tener al menos 32 caracteres. |
| `AdminSeed__Email` | El email de la cuenta de administrador, que la API crea al arrancar. |
| `AdminSeed__Password` | La contraseña de esa cuenta (al menos 6 caracteres). |
| `Frontend__Url` | La dirección del front en Vercel. Con ella, la API arma el link del mail para cambiar la contraseña. En local ya viene en `launchSettings.json` (`http://localhost:3000`). |
| `Smtp__User` | La cuenta de Gmail que manda los mails. |
| `Smtp__Password` | La clave de aplicación de esa cuenta de Gmail. |

El front, en Vercel, necesita una sola variable, la misma que `.env.local` en local:

| Variable de Vercel | Qué es |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | La dirección de la API en Azure: `https://sapucapp-api-j2es5.azurewebsites.net` (sin `/swagger`). |

## Perfiles

### Turista

- Mira el catálogo de servicios aprobados y lo filtra por categoría (alojamiento, peña, traslado o guía), localidad y día. El catálogo se puede ver sin cuenta.
- Ve los mismos servicios en el **Mapa** (`/mapa`), hecho con Leaflet y OpenStreetMap. Cada alfiler es un servicio: al tocarlo muestra la foto, el precio y el enlace para ver las fechas y reservar. El mapa usa los mismos filtros que el catálogo (el botón «Ver en el mapa» los pasa) y también se puede ver sin cuenta.
- Abre el detalle de un servicio: fotos, descripción, precio por persona, fechas con lugares libres y un botón para ver la ubicación en Google Maps.
- Pide lugares para un día. La reserva queda **Pendiente** hasta que responde el prestador.
- Sigue sus reservas en **Mis reservas**. Si una está **Confirmada**, tiene un botón para escribirle al prestador por WhatsApp. Si está **Rechazada**, puede elegir otro día.

### Prestador

- Publica servicios: categoría, nombre, descripción, precio por persona, localidad y los días con su cupo de lugares. Si quiere, suma una dirección, la ubicación exacta y fotos (con el enlace de una foto que ya esté en internet).
- La ubicación exacta la puede cargar con el GPS del celular («Usar dónde estoy ahora») o pegando las coordenadas de Google Maps. Si no la carga, en el mapa el servicio aparece en el centro de su localidad.
- Cada servicio nuevo queda **en revisión** y no aparece en el catálogo hasta que lo aprueba el administrador.
- Ve sus publicaciones en **Mis servicios**, con el estado de cada una (en revisión, publicado o no aprobado) y los lugares libres de las próximas fechas.
- Responde los pedidos en **Solicitudes recibidas**: los confirma o los rechaza. En su inicio ve cuántos pedidos esperan respuesta.
- Cuando confirma una reserva, tiene un botón para escribirle al turista por WhatsApp.

### Administrador

- Su cuenta la crea la API al arrancar, con los datos de `AdminSeed` (ver [Cómo correrlo en local](#cómo-correrlo-en-local)). No se puede crear desde el registro.
- Revisa las publicaciones nuevas en **Moderación** (`/admin/moderacion`). Ve cada una como la van a ver los turistas (fotos, título, zona, precio y descripción), junto con quién la publicó, y la **aprueba** o la **rechaza**.
- Si la aprueba, aparece en el catálogo. Si la rechaza (antes la app le pide que lo confirme), no aparece, y el prestador la ve como «No aprobado» en **Mis servicios**.
- En su inicio ve cuántas publicaciones esperan revisión.

### Cuenta y acceso

- Cualquiera puede registrarse como turista o como prestador. El WhatsApp es opcional.
- Todas las cuentas pueden ingresar, cerrar sesión y recuperar la contraseña desde «¿Olvidaste tu contraseña?»: llega un link por mail que sirve una sola vez y durante 24 horas. El mail sale por SMTP, desde una cuenta de Gmail.

## Cómo funciona una reserva

1. El turista elige un servicio, un día y cuántos lugares quiere. La reserva queda **Pendiente**.
2. El prestador la **confirma** o la **rechaza**. La API no deja confirmar más lugares de los que quedan libres.
3. Los lugares se descuentan del cupo recién cuando la reserva queda **Confirmada**: las pendientes no ocupan lugar.
4. Con la reserva confirmada, cada uno ve un botón para escribirle al otro por WhatsApp (si el otro cargó su número).

## Tecnologías

| Parte | Qué usa |
| --- | --- |
| Backend | ASP.NET Core 10 en capas (N-Tier), ASP.NET Core Identity para usuarios, contraseñas y roles, y JWT para autenticar los pedidos a la API. MailKit para mandar los mails por SMTP y Swagger para probar la API. |
| Base de datos | SQL Server, con Entity Framework Core y migraciones. En el deploy, Azure SQL. |
| Frontend | Next.js 16.5 (App Router) + TypeScript + Tailwind CSS 4, con componentes de shadcn/ui. El JWT se guarda en una cookie httpOnly y las llamadas a la API salen del servidor de Next, así el JavaScript del navegador nunca ve el token. El mapa usa Leaflet y OpenStreetMap. |
| Deploy | La API en Azure App Service y el front en Vercel (pendiente). |

El backend está dividido en cuatro proyectos:

| Proyecto | Qué tiene |
| --- | --- |
| `SapucApp.Api` | Controladores, configuración (`Program.cs`) y lo que hace la API al arrancar: aplicar las migraciones y crear los roles y los usuarios (`DbInitializer.cs`). |
| `SapucApp.Services` | Lógica de negocio, DTOs y envío de mails. |
| `SapucApp.Data` | `AppDbContext` y migraciones. |
| `SapucApp.Entities` | Modelos y enums. |

El front está en `frontend/`. En `docs/` están el diagrama de la base de datos y `seed.sql`, con datos de ejemplo.

## Cómo correrlo en local

### Requisitos

- SDK de .NET 10.
- SQL Server. La conexión por defecto (en `SapucApp.Api/appsettings.json`) usa `localhost\SQLEXPRESS` con autenticación de Windows.
- Node.js 20.9 o más nuevo.

### 1. Cargar los user-secrets de la API

Desde la raíz del repo, con tus propios valores:

```bash
dotnet user-secrets set "Jwt:Key" "<clave-de-al-menos-32-caracteres>" --project SapucApp.Api
dotnet user-secrets set "AdminSeed:Email" "<email-del-administrador>" --project SapucApp.Api
dotnet user-secrets set "AdminSeed:Password" "<contraseña-del-administrador>" --project SapucApp.Api
```

- `Jwt:Key` es obligatoria y tiene que tener al menos 32 caracteres. Sin ella, la API no arranca.
- `AdminSeed:Email` y `AdminSeed:Password` crean la cuenta de administrador (la contraseña necesita al menos 6 caracteres). Si faltan, la API arranca igual, pero sin administrador.
- Si tu SQL Server no es `localhost\SQLEXPRESS`, cargá tu cadena de conexión en `ConnectionStrings:DefaultConnection` con el mismo comando.

**Mails (opcional):** para que los mails salgan de verdad, cargá también la cuenta de Gmail que los manda:

```bash
dotnet user-secrets set "Smtp:User" "<cuenta-de-gmail>" --project SapucApp.Api
dotnet user-secrets set "Smtp:Password" "<clave-de-aplicación-de-gmail>" --project SapucApp.Api
```

- `Smtp:User` es la dirección de Gmail que manda los mails. Es también el remitente que ve quien los recibe.
- `Smtp:Password` es una **clave de aplicación** de esa cuenta, no su contraseña normal. Google la genera desde la seguridad de la cuenta, y solo si tiene activada la verificación en dos pasos.
- El servidor (`smtp.gmail.com`, puerto 587) y el nombre del remitente (SapucApp) ya están en `appsettings.json`.
- Si no cargás `Smtp:User`, la API no manda los mails: los escribe en su consola, con el link para cambiar la contraseña. Así se puede probar sin una cuenta de mail.

### 2. Levantar la API

```bash
dotnet run --project SapucApp.Api
```

La API queda en <http://localhost:5145> y Swagger en <http://localhost:5145/swagger>. Al arrancar, crea la base `SapucAppDb` si todavía no existe, le aplica las migraciones y crea los roles, el administrador y los usuarios demo: no hace falta preparar la base a mano.

**Datos de ejemplo (opcional):** después de arrancar la API al menos una vez, abrí `docs/seed.sql` en SQL Server Management Studio, conectado a la base `SapucAppDb`, y ejecutalo. Carga servicios de los prestadores demo (uno queda en revisión, para probar la moderación) y algunas reservas de los turistas demo.

### 3. Levantar el front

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
| Administrador | El que se cargó en `AdminSeed:Email` (en Azure, `AdminSeed__Email`) |

## Equipo

- Emiliano Ramírez
- Valentino Romani
- José Hernán Mayol
- Ramiro Mugnier
