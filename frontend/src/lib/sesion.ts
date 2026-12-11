import "server-only";

import { cookies } from "next/headers";

import { COOKIE_SESION, segundosRestantes } from "@/lib/token";

// El JWT vive en una cookie httpOnly: el JavaScript del navegador no la puede leer,
// así que un script malicioso no puede robar la sesión (por eso nunca usamos localStorage).

/** Por si el token no trae vencimiento: lo mismo que usa la API por defecto (120 minutos). */
const DURACION_POR_DEFECTO = 120 * 60;

/** Guarda el token. Solo se puede llamar desde una Server Action o un Route Handler. */
export async function guardarSesion(token: string) {
  const almacen = await cookies();
  almacen.set(COOKIE_SESION, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production", // en local la API y el front van por http
    sameSite: "lax",
    path: "/",
    // La cookie dura lo mismo que el token: cuando el token vence, el navegador la borra solo.
    maxAge: segundosRestantes(token) ?? DURACION_POR_DEFECTO,
  });
}

/** Devuelve el token guardado, o undefined si no hay sesión. */
export async function leerToken(): Promise<string | undefined> {
  return (await cookies()).get(COOKIE_SESION)?.value;
}

/** Borra la sesión (cerrar sesión). Solo desde una Server Action o un Route Handler. */
export async function borrarSesion() {
  (await cookies()).delete(COOKIE_SESION);
}
