import "server-only";

import { redirect } from "next/navigation";
import { cache } from "react";

import { RUTA_INGRESAR } from "@/lib/rutas";
import { leerToken } from "@/lib/sesion";
import { obtenerMiPerfil } from "@/services/auth";
import type { UsuarioPerfilDto } from "@/types/auth";

/**
 * Devuelve el usuario logueado, preguntándole a la API (GET /api/users/me).
 * - Sin sesión → al login.
 * - Token inválido o usuario borrado → al login avisando que la sesión venció.
 * - La API no responde → null, para mostrar un mensaje amable con la opción de reintentar.
 *
 * cache() hace que, en una misma visita, varias partes de la página puedan pedir el usuario
 * y la API se consulte una sola vez.
 */
export const obtenerUsuarioActual = cache(async (): Promise<UsuarioPerfilDto | null> => {
  const token = await leerToken();
  if (!token) redirect(RUTA_INGRESAR);

  const resultado = await obtenerMiPerfil(token);
  if (resultado.ok) return resultado.datos;

  const { status } = resultado.error;
  if (status === 401 || status === 404) {
    redirect(`${RUTA_INGRESAR}?sesion=vencida`);
  }
  return null;
});

/**
 * Para las páginas públicas (como el detalle de un servicio): el usuario logueado, o null si no hay sesión.
 * A diferencia de obtenerUsuarioActual, nunca manda al login: sin sesión la página se ve igual, como visitante.
 * Si el token ya no sirve (la API responde 401) o la API no responde, también devuelve null.
 * No miramos el vencimiento del token acá: eso lee el reloj, y Next no deja leerlo mientras arma la parte fija
 * de la página. Si venció, la API lo dice igual.
 */
export const obtenerUsuarioSiHay = cache(async (): Promise<UsuarioPerfilDto | null> => {
  const token = await leerToken();
  if (!token) return null;

  const resultado = await obtenerMiPerfil(token);
  return resultado.ok ? resultado.datos : null;
});
