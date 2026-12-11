# SapucApp · Frontend

Next.js 16 (App Router) + TypeScript estricto + Tailwind CSS v4 + shadcn/ui.

## Cómo levantarlo

1. Tener la API corriendo (`dotnet run --project SapucApp.Api --launch-profile http` desde la raíz del repo → `http://localhost:5145`).
2. En esta carpeta, copiar `.env.example` como `.env.local` (ya trae la URL local de la API).
3. Instalar y arrancar:

```bash
npm install
npm run dev
```

4. Abrir <http://localhost:3000>. Para probar sin registrarse: `laura.turista@gmail.com` / `Demo1234` (usuarios de prueba de `DbInitializer.cs`).

Antes de dar algo por terminado: `npm run lint` y `npm run build`.

## Cómo está organizado

```
src/
├── proxy.ts                  Control rápido antes de cada página (antes se llamaba "middleware")
├── actions/auth.ts           Server Actions: ingresar, registrarse, salir y recuperar la contraseña
├── services/                 Llamadas a la API (solo corren en el servidor)
│   ├── api.ts                fetch base: URL de .env, token, errores y tiempo máximo
│   └── auth.ts               login, registro, GET /api/users/me y «¿Olvidaste tu contraseña?»
├── types/                    Tipos (copian los DTOs del backend) y estado de los formularios
├── lib/
│   ├── sesion.ts             Guardar / leer / borrar la cookie httpOnly con el JWT
│   ├── token.ts              Nombre de la cookie y vencimiento del JWT
│   ├── usuario-actual.ts     "¿Quién está logueado?" (pregunta a la API)
│   ├── rutas.ts              Rutas de la app y redirección segura después del login
│   └── validaciones.ts       Reglas de los formularios (navegador y servidor) y WhatsApp
├── hooks/use-errores-formulario.ts   Qué error mostrar en cada campo y a dónde llevar el foco
├── components/acceso/        Formularios y piezas de las pantallas de ingreso y registro
├── components/inicio/        Saludo y accesos de /inicio (según el tipo de cuenta)
├── components/marca/         Logo y teselas del mosaico "Sapucay" (SVG hechos a mano)
├── components/ui/            Componentes de shadcn/ui (adaptados: más grandes y legibles)
└── app/
    ├── (acceso)/ingresar     /ingresar
    ├── (acceso)/registro     /registro
    ├── (acceso)/olvide-contrasena       /olvide-contrasena (pedir el link por mail)
    ├── (acceso)/restablecer-contrasena  /restablecer-contrasena (a donde lleva el link)
    └── inicio                /inicio (privada)
```

## Diseño "Sapucay"

La noche de peña correntina: violeta noche con los colores del chamamé (sol, coral, naranja, fucsia) sobre crema.
El panel de marca es un mosaico de teselas: atardecer sobre el Paraná, el fuelle y la botonera del acordeón,
la onda del sapucay (el grito del chamamé, del guaraní *sapukái*: «grito»), la guitarra y el río.

Pensado para personas de 50 a 60 años:

- Letra base de 18px, campos y botones de 60px de alto, etiquetas siempre visibles arriba del campo.
- Contraste AAA (7:1 o más) en todos los textos, medido con WCAG 2. El amarillo `sol` nunca va como texto
  sobre fondo claro.
- Fuentes: **Atkinson Hyperlegible Next** (hecha para baja visión) y **Fraunces** para títulos.
- Errores en castellano simple, al lado del campo y con un resumen arriba que lleva al campo a corregir.
- Botón «Mostrar» con texto en la contraseña y aviso de MAYÚSCULAS activadas.
- Foco grueso de dos colores (sol + noche) que se ve sobre fondo claro y oscuro.
- Pocas animaciones, una sola vez y sin bloquear nada; con «reducir movimiento» quedan solo fundidos.

Los colores están en `src/app/globals.css` (tokens de shadcn + colores de marca como `bg-noche`, `text-sol`).

## Cómo funciona el ingreso

1. El formulario valida en el navegador (avisos al instante) y se envía a una **Server Action**.
2. La Server Action valida de nuevo, llama a `POST /api/auth/login` (o `/register`) y guarda el JWT en una
   **cookie httpOnly**: el JavaScript del navegador no la puede leer, así que no se puede robar con un script.
   Nunca usamos `localStorage`.
3. Cada pedido a la API sale **desde el servidor** de Next con `Authorization: Bearer <token>`.
4. `proxy.ts` mira solo si hay cookie: sin sesión, `/inicio` manda a `/ingresar`; con sesión, `/ingresar` y
   `/registro` mandan a `/inicio`. La seguridad real la pone la API, que valida el token en cada pedido.
5. Si la API dice que el token ya no sirve, `/inicio` manda a `/ingresar?sesion=vencida` y el proxy borra la cookie.

## Detalles que conviene saber

- **El rol se manda como número** (`1` Turista, `2` Prestador): la API no acepta el texto.
- **El nombre admite hasta 100 caracteres**: es el límite de la base (el DTO dice 120, pero la base manda).
- **El WhatsApp se guarda como `549` + código de área + número** (ej. `5493794112233`), porque las reservas arman
  links `wa.me` con esos dígitos. `normalizarWhatsapp` acepta cómo lo escribe la gente: `0379 15 4112233`,
  `379 4112233`, `+54 9 379 4112233`…
- **Los correos con tildes o eñes** los rechaza Identity: avisamos antes, en castellano.
- **Los errores 400 de la API pueden venir en inglés**: nunca se muestran tal cual; quedan en la consola del servidor.
- Con **Cache Components** (activado), todo lo que lee la cookie o la URL va dentro de `<Suspense>`.
