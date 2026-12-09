// Rutas de la app en un solo lugar, para no escribirlas a mano en cada archivo.

export const RUTA_INGRESAR = "/ingresar";
export const RUTA_REGISTRO = "/registro";
export const RUTA_INICIO = "/inicio";
/** Catálogo de servicios. Es público: se puede mirar sin cuenta (como GET /api/servicios). */
export const RUTA_SERVICIOS = "/servicios";

/** Páginas que necesitan sesión. Cuando haya más (mis reservas, mis servicios...), se agregan acá. */
const RUTAS_PROTEGIDAS = [RUTA_INICIO];

/** Páginas para entrar o crear cuenta: si ya hay sesión, no tiene sentido mostrarlas. */
const RUTAS_DE_ACCESO = [RUTA_INGRESAR, RUTA_REGISTRO];

function coincide(pathname: string, ruta: string) {
  return pathname === ruta || pathname.startsWith(ruta + "/");
}

export function esRutaProtegida(pathname: string) {
  return RUTAS_PROTEGIDAS.some((ruta) => coincide(pathname, ruta));
}

export function esRutaDeAcceso(pathname: string) {
  return RUTAS_DE_ACCESO.some((ruta) => coincide(pathname, ruta));
}

/**
 * A dónde mandar a la persona después de ingresar.
 * Solo aceptamos rutas internas: "/inicio" sí, "https://otro-sitio.com" o "//otro-sitio.com" no
 * (si no, alguien podría armar un link que te lleve a una página falsa después del login).
 */
export function destinoSeguro(valor: unknown): string {
  if (typeof valor !== "string" || !valor.startsWith("/")) return RUTA_INICIO;

  // Interpretamos la ruta igual que el navegador (que ignora tabs y saltos de línea y lee "\" como "/"):
  // si el resultado apunta a otro sitio, la descartamos.
  const BASE = "http://sapucapp.local";
  let url: URL;
  try {
    url = new URL(valor, BASE);
  } catch {
    return RUTA_INICIO; // no es una URL válida
  }
  if (url.origin !== BASE || esRutaDeAcceso(url.pathname)) return RUTA_INICIO;

  return url.pathname + url.search + url.hash;
}
