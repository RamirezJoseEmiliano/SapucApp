// Utilidades del token de sesión. Las usa el proxy y también el servidor.

/** Nombre de la cookie httpOnly donde guardamos el JWT. */
export const COOKIE_SESION = "sapucapp_sesion";

/**
 * Lee la fecha de vencimiento ("exp", en segundos) de un JWT SIN verificar la firma.
 * Solo la usamos para decidir redirecciones y cuánto dura la cookie:
 * quien valida el token de verdad es la API en cada pedido.
 */
export function leerVencimiento(token: string): number | null {
  const partes = token.split(".");
  if (partes.length !== 3) return null;

  try {
    const payload: unknown = JSON.parse(Buffer.from(partes[1], "base64url").toString("utf8"));
    if (typeof payload === "object" && payload !== null && "exp" in payload) {
      return typeof payload.exp === "number" ? payload.exp : null;
    }
    return null;
  } catch {
    return null;
  }
}

/** Segundos que le quedan al token, o null si no trae fecha de vencimiento. */
export function segundosRestantes(token: string): number | null {
  const vencimiento = leerVencimiento(token);
  if (vencimiento === null) return null;
  return vencimiento - Math.floor(Date.now() / 1000);
}

/** true solo si el token trae fecha de vencimiento y ya pasó (si no se puede leer, decide la API). */
export function tokenVencido(token: string): boolean {
  const restantes = segundosRestantes(token);
  return restantes !== null && restantes <= 0;
}
