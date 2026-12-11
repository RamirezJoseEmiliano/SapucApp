import "server-only";

import type { ErrorResponseDto } from "@/types/auth";

// Este archivo solo corre en el servidor ("server-only"): el token nunca llega al navegador.

/** Lo que devuelve cada llamada: o salió bien (ok: true) o trae el error para mostrarlo. */
export type ResultadoApi<T> = { ok: true; datos: T } | { ok: false; error: ErrorApi };

export interface ErrorApi {
  /** Código HTTP. 0 significa que no hubo respuesta (API apagada, sin internet o tardó demasiado). */
  status: number;
  mensaje: string;
  errores: string[];
}

/** Si la API no contesta en 10 segundos, cortamos y avisamos. */
const TIEMPO_MAXIMO_MS = 10_000;

interface OpcionesLlamada {
  metodo?: "GET" | "POST" | "PATCH";
  cuerpo?: unknown;
  /** JWT del usuario: se manda como "Authorization: Bearer <token>". */
  token?: string;
}

export async function llamarApi<T>(
  ruta: string,
  { metodo = "GET", cuerpo, token }: OpcionesLlamada = {},
): Promise<ResultadoApi<T>> {
  const urlBase = process.env.NEXT_PUBLIC_API_URL;
  if (!urlBase) {
    throw new Error("Falta NEXT_PUBLIC_API_URL: copiá .env.example como .env.local.");
  }

  const headers: Record<string, string> = { Accept: "application/json" };
  if (cuerpo !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let respuesta: Response;
  try {
    respuesta = await fetch(urlBase.replace(/\/+$/, "") + ruta, {
      method: metodo,
      headers,
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
      cache: "no-store", // datos de la sesión: nunca se guardan en caché
      signal: AbortSignal.timeout(TIEMPO_MAXIMO_MS),
    });
  } catch {
    return { ok: false, error: { status: 0, mensaje: "La API no respondió.", errores: [] } };
  }

  if (!respuesta.ok) {
    return { ok: false, error: await leerError(respuesta) };
  }

  return { ok: true, datos: (await respuesta.json()) as T };
}

// La API manda los errores como ErrorResponseDto ({ statusCode, mensaje, errores }).
// Si por algún motivo no viene en ese formato, usamos el texto del código HTTP.
async function leerError(respuesta: Response): Promise<ErrorApi> {
  try {
    const cuerpo = (await respuesta.json()) as Partial<ErrorResponseDto>;
    return {
      status: respuesta.status,
      mensaje: cuerpo.mensaje || respuesta.statusText,
      errores: cuerpo.errores ?? [],
    };
  } catch {
    return { status: respuesta.status, mensaje: respuesta.statusText, errores: [] };
  }
}
