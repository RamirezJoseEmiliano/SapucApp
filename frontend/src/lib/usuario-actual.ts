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
