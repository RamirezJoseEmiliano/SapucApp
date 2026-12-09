# SapucApp - Frontend

## Stack
- Next.js (App Router) + TypeScript (strict) + Tailwind CSS + shadcn/ui.
- El front va en la carpeta `frontend/` de este repo.
- API: ASP.NET Core en `NEXT_PUBLIC_API_URL` (en `.env.local`, local: http://localhost:5145). Nunca hardcodear URLs ni leer secrets.

## Autenticación (lo pide la consigna)
- Login `POST /api/auth/login`, registro `POST /api/auth/register`, usuario logueado `GET /api/users/me`.
- El JWT se guarda en una cookie httpOnly (Route Handler o Server Action), nunca en localStorage.
- Roles: Admin, Prestador, Turista.

## Servicios y reservas
- Todavía no hay endpoints en `backend` (son tareas de Hernán y Ramiro). Usar datos de ejemplo en `src/mocks/` con los tipos de `src/types/`, para conectarlos después.

## Convenciones
- Server Components por defecto; `'use client'` solo con estado, eventos o hooks del navegador.
- Llamadas a la API en `src/services/`, tipos en `src/types/`.
- Textos de la interfaz en español.
- Antes de dar algo por terminado: `npm run lint` y `npm run build`.

## Git
- Rama `frontend` (sale de `backend`). Nunca tocar `main` ni `backend`.
- Commits locales chicos y en español. NO hacer push ni abrir PR sin que lo pida.

## Cómo trabajamos
- Explicar cada cambio en español simple antes de aplicarlo.
- Hacer solo las tarjetas de Emiliano; no tocar tareas de otros sin preguntar.
- No commiteamos código que no podamos explicar.