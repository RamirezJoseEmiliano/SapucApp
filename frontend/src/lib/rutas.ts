// Rutas de la app en un solo lugar, para no escribirlas a mano en cada archivo.

export const RUTA_INGRESAR = "/ingresar";
export const RUTA_REGISTRO = "/registro";
/** «¿Olvidaste tu contraseña?»: se escribe el email para recibir el link. */
export const RUTA_OLVIDE_CONTRASENA = "/olvide-contrasena";
/**
 * A donde lleva el link del mail (?email=...&token=...; lo arma la API): ahí se elige la contraseña nueva.
 * Esta y la anterior no van en RUTAS_DE_ACCESO: el link del mail tiene que abrirse aunque en esa
 * computadora haya una sesión abierta.
 */
export const RUTA_RESTABLECER_CONTRASENA = "/restablecer-contrasena";
export const RUTA_INICIO = "/inicio";
/** Catálogo de servicios. Es público: se puede mirar sin cuenta (como GET /api/servicios). */
export const RUTA_SERVICIOS = "/servicios";
/** Los mismos servicios del catálogo, en un mapa. También es público. */
export const RUTA_MAPA = "/mapa";
/** Los servicios del prestador logueado y el formulario para publicar uno nuevo. */
export const RUTA_MIS_SERVICIOS = "/mis-servicios";
export const RUTA_PUBLICAR_SERVICIO = "/mis-servicios/publicar";
/** Las reservas que pidió el turista logueado, con el estado de cada una. */
export const RUTA_MIS_RESERVAS = "/mis-reservas";
/** Los pedidos de reserva que recibió el prestador logueado, para confirmarlos o rechazarlos. */
export const RUTA_SOLICITUDES = "/solicitudes";
/**
 * Las páginas del administrador. El proxy solo se fija que haya sesión: que la cuenta sea de administrador
 * lo controla cada página (y la API, que rechaza a cualquier otra).
 */
export const RUTA_ADMIN = "/admin";
/** Moderación, para el administrador: las publicaciones nuevas que esperan que las apruebe o las rechace. */
export const RUTA_MODERACION = "/admin/moderacion";

/**
 * Páginas que necesitan sesión (también todo lo que cuelga de ellas: /mis-servicios/publicar).
 * Cuando haya más, se agregan acá.
 */
const RUTAS_PROTEGIDAS = [RUTA_INICIO, RUTA_MIS_SERVICIOS, RUTA_MIS_RESERVAS, RUTA_SOLICITUDES, RUTA_ADMIN];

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
