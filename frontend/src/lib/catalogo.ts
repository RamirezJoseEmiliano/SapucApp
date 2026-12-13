import { CATEGORIAS, esCategoria } from "@/lib/categorias";
import { esFechaValida, formatearDia } from "@/lib/fechas";
import { RUTA_MAPA, RUTA_SERVICIOS } from "@/lib/rutas";
import type { DisponibilidadDto, FiltrosCatalogo, ServicioDto } from "@/types/servicios";

// Los filtros del catálogo viven en la URL: /servicios?categoria=Pena&zona=Goya&fecha=2027-01-15
// Así se pueden compartir, el botón "atrás" del navegador funciona y la página no necesita JavaScript.

/** Lo que Next le pasa a una página en searchParams: /servicios?zona=Goya → { zona: "Goya" }. */
export type ParametrosUrl = Record<string, string | string[] | undefined>;

/** Si un parámetro viene repetido (?zona=a&zona=b), usamos el primero. */
function primero(valor: string | string[] | undefined): string {
  return (Array.isArray(valor) ? valor[0] : valor) ?? "";
}

/** Lee los filtros de la URL. Lo que no es válido se ignora (como si no estuviera). */
export function leerFiltros(parametros: ParametrosUrl): FiltrosCatalogo {
  const categoria = primero(parametros.categoria);
  const zona = primero(parametros.zona).trim();
  const fecha = primero(parametros.fecha);

  return {
    categoria: esCategoria(categoria) ? categoria : undefined,
    zona: zona || undefined,
    fecha: esFechaValida(fecha) ? fecha : undefined,
  };
}

export function hayFiltros({ categoria, zona, fecha }: FiltrosCatalogo): boolean {
  return Boolean(categoria || zona || fecha);
}

/**
 * "?categoria=Pena&fecha=2027-01-15", solo con los filtros que tienen valor ("" si no hay ninguno).
 * Son los mismos nombres que usa GET /api/servicios, así que sirve también para llamar a la API.
 */
export function consultaDeFiltros({ categoria, zona, fecha }: FiltrosCatalogo): string {
  const parametros = new URLSearchParams();
  if (categoria) parametros.set("categoria", categoria);
  if (zona) parametros.set("zona", zona);
  if (fecha) parametros.set("fecha", fecha);
  const texto = parametros.toString();
  return texto ? `?${texto}` : "";
}

/**
 * Lo que se está buscando, en palabras: "Peñas · en Goya · el sábado 9 de enero". Lo usan la lista y el mapa.
 * `hoy` ("AAAA-MM-DD") sirve para saber si hace falta escribir el año de la fecha.
 */
export function resumirFiltros({ categoria, zona, fecha }: FiltrosCatalogo, hoy: string): string {
  return [
    categoria ? CATEGORIAS[categoria].plural : "Todos los servicios",
    zona ? `en ${zona}` : "en toda Corrientes",
    fecha ? `el ${formatearDia(fecha, hoy)}` : "cualquier día",
  ].join(" · ");
}

/** El catálogo con esos filtros. Sin filtros: "/servicios". */
export function urlCatalogo(filtros: FiltrosCatalogo = {}): string {
  return RUTA_SERVICIOS + consultaDeFiltros(filtros);
}

/** El mapa con esos filtros (los mismos del catálogo). Sin filtros: "/mapa". */
export function urlMapa(filtros: FiltrosCatalogo = {}): string {
  return RUTA_MAPA + consultaDeFiltros(filtros);
}

/**
 * El detalle de un servicio. Lleva los filtros del catálogo para que «Volver» te deje
 * donde estabas y para resaltar la fecha que buscaste.
 */
export function urlServicio(id: number, filtros: FiltrosCatalogo = {}): string {
  return `${RUTA_SERVICIOS}/${id}` + consultaDeFiltros(filtros);
}

/**
 * El número de servicio de la dirección: /servicios/3 → 3. Si no es un entero positivo ("abc", "0", "-1"), null.
 * Hasta 9 cifras: la API guarda el id como int (hasta 2.147.483.647), así nunca nos pasamos.
 */
export function leerIdServicio(texto: string): number | null {
  return /^[1-9]\d{0,8}$/.test(texto) ? Number(texto) : null;
}

/**
 * Las zonas las escribe cada prestador como "Localidad - Lugar" ("Corrientes Capital - Costanera").
 * En el filtro ofrecemos la localidad ("Corrientes Capital"): la API busca las zonas que CONTIENEN
 * ese texto, así que encuentra todos los lugares de esa localidad.
 */
export function localidadDe(zona: string): string {
  return zona.split(/\s+[-–]\s+/)[0].trim();
}

/**
 * Los días de hoy en adelante, ordenados. La API manda también los que ya pasaron, pero esos no sirven
 * para ir. Las fechas "AAAA-MM-DD" se pueden comparar como texto: "2027-01-09" < "2027-01-15".
 */
export function fechasDesde(disponibilidades: DisponibilidadDto[], hoy: string): DisponibilidadDto[] {
  return disponibilidades
    .filter((disponibilidad) => disponibilidad.fecha >= hoy)
    .sort((a, b) => a.fecha.localeCompare(b.fecha));
}

/** "Quedan 18 de 20 lugares" · "Queda 1 de 20 lugares" · "Completo". */
export function textoLugares(libres: number, total: number): string {
  if (libres <= 0) return "Completo";
  return `${libres === 1 ? "Queda 1" : `Quedan ${libres}`} de ${total} ${total === 1 ? "lugar" : "lugares"}`;
}

export interface OpcionesFiltros {
  /** Localidades que tienen servicios publicados, de la A a la Z. */
  zonas: string[];
  /** Días (de hoy en adelante) en que algún servicio tiene fecha cargada, en orden. */
  fechas: string[];
}

/**
 * Qué ofrecer en los filtros de zona y de fecha. Sale del catálogo completo (sin filtros):
 * así nunca ofrecemos una zona o un día en los que no hay nada.
 */
export function opcionesDeFiltros(servicios: ServicioDto[], hoy: string): OpcionesFiltros {
  // La clave va en minúsculas para que "Goya" y "goya" no aparezcan dos veces.
  const zonas = new Map<string, string>();
  const fechas = new Set<string>();

  for (const servicio of servicios) {
    const localidad = localidadDe(servicio.zona);
    const clave = localidad.toLocaleLowerCase("es-AR");
    if (localidad && !zonas.has(clave)) zonas.set(clave, localidad);

    for (const { fecha } of fechasDesde(servicio.disponibilidades, hoy)) fechas.add(fecha);
  }

  return {
    zonas: [...zonas.values()].sort((a, b) => a.localeCompare(b, "es")),
    fechas: [...fechas].sort(),
  };
}
