import { NextResponse, type NextRequest } from "next/server";

import {
  RUTA_INGRESAR,
  RUTA_INICIO,
  esRutaDeAcceso,
  esRutaProtegida,
} from "@/lib/rutas";
import { COOKIE_SESION, tokenVencido } from "@/lib/token";

// El proxy (antes "middleware") corre ANTES de mostrar cada página.
// Hace un control rápido mirando solo la cookie: si hay sesión o no.
// No reemplaza la seguridad de la API: el token se valida de verdad en cada pedido a la API.

export function proxy(request: NextRequest) {
  // Las Server Actions (enviar un formulario) llegan como POST: esas no se redirigen.
  if (request.method !== "GET") return NextResponse.next();

  const { pathname, searchParams } = request.nextUrl;
  const token = request.cookies.get(COOKIE_SESION)?.value;
  const haySesion = token !== undefined && !tokenVencido(token);

  // /inicio descubrió que el token ya no sirve (por ejemplo, se reinició la base de datos)
  // y nos mandó a /ingresar?sesion=vencida: borramos la cookie y mostramos el login.
  if (pathname === RUTA_INGRESAR && searchParams.get("sesion") === "vencida") {
    const respuesta = NextResponse.next();
    respuesta.cookies.delete(COOKIE_SESION);
    return respuesta;
  }

  // La raíz todavía no tiene contenido propio: va al inicio o al login.
  if (pathname === "/") {
    return NextResponse.redirect(new URL(haySesion ? RUTA_INICIO : RUTA_INGRESAR, request.url));
  }

  // Página privada sin sesión → al login, recordando a dónde quería ir.
  if (esRutaProtegida(pathname) && !haySesion) {
    const login = new URL(RUTA_INGRESAR, request.url);
    if (pathname !== RUTA_INICIO) {
      login.searchParams.set("volver", pathname + request.nextUrl.search);
    }
    const respuesta = NextResponse.redirect(login);
    if (token) respuesta.cookies.delete(COOKIE_SESION); // había una cookie, pero vencida
    return respuesta;
  }

  // Ya tiene sesión y entra a /ingresar o /registro → directo a su inicio.
  if (esRutaDeAcceso(pathname) && haySesion) {
    return NextResponse.redirect(new URL(RUTA_INICIO, request.url));
  }

  return NextResponse.next();
}

export const config = {
  // No corre para archivos estáticos (imágenes, íconos, JS y CSS de Next).
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|xml)$).*)"],
};
