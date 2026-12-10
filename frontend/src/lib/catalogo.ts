import { esCategoria } from "@/lib/categorias";
import { esFechaValida } from "@/lib/fechas";
import { RUTA_SERVICIOS } from "@/lib/rutas";
import type { FiltrosCatalogo } from "@/types/servicios";

// Los filtros del catálogo viven en la URL: /servicios?categoria=Pena&zona=Goya&fecha=2027-01-15
// Así se pueden compartir, el botón "atrás" del navegador funciona y la página no necesita JavaScript.

type ParametrosUrl = Record<string, string | string[] | undefined>;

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

/** El catálogo con esos filtros. Sin filtros: "/servicios". */
export function urlCatalogo(filtros: FiltrosCatalogo = {}): string {
  return RUTA_SERVICIOS + consultaDeFiltros(filtros);
}

/**
 * El detalle de un servicio. Lleva los filtros del catálogo para que «Volver» te deje
 * donde estabas y para resaltar la fecha que buscaste.
 */
export function urlServicio(id: number, filtros: FiltrosCatalogo = {}): string {
  return `${RUTA_SERVICIOS}/${id}` + consultaDeFiltros(filtros);
}

/**
 * Las zonas las escribe cada prestador como "Localidad - Lugar" ("Corrientes Capital - Costanera").
 * En el filtro ofrecemos la localidad ("Corrientes Capital"): la API busca las zonas que CONTIENEN
 * ese texto, así que encuentra todos los lugares de esa localidad.
 */
export function localidadDe(zona: string): string {
  return zona.split(/\s+[-–]\s+/)[0].trim();
}
