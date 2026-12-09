import "server-only";

import { localidadDe } from "@/lib/catalogo";
import { catalogoDeEjemplo, detalleDeEjemplo } from "@/mocks/servicios";
import type { ResultadoApi } from "@/services/api";
import type { FiltrosCatalogo, ServicioDto } from "@/types/servicios";

// Llamadas a la API de servicios (ServiciosController).
// Esos endpoints TODAVÍA NO EXISTEN en el backend: por ahora contestamos con los datos de ejemplo
// de src/mocks, con la misma forma (ResultadoApi) que devuelve llamarApi.
// Para conectar la API: cambiar el cuerpo de cada función por la línea "Con la API" que tiene arriba
// (e importar llamarApi de "@/services/api" y consultaDeFiltros de "@/lib/catalogo"). Las páginas no cambian.

/** GET /api/servicios?categoria=...&zona=...&fecha=... → servicios aprobados y activos, por título. */
export async function listarServicios(filtros: FiltrosCatalogo): Promise<ResultadoApi<ServicioDto[]>> {
  // Con la API: return llamarApi<ServicioDto[]>("/api/servicios" + consultaDeFiltros(filtros));
  return { ok: true, datos: catalogoDeEjemplo(filtros) };
}

/** GET /api/servicios/{id}. Si no existe o no está publicado, la API responde 404. */
export async function obtenerServicio(id: number): Promise<ResultadoApi<ServicioDto>> {
  // Con la API: return llamarApi<ServicioDto>(`/api/servicios/${id}`);
  const servicio = detalleDeEjemplo(id);
  if (!servicio) {
    return { ok: false, error: { status: 404, mensaje: "El servicio no existe.", errores: [] } };
  }
  return { ok: true, datos: servicio };
}

/**
 * Las localidades que tienen servicios publicados, de la A a la Z, para el filtro de zona.
 * Salen del catálogo mismo: así nunca ofrecemos una zona donde no hay nada.
 */
export async function listarZonas(): Promise<string[]> {
  const resultado = await listarServicios({});
  if (!resultado.ok) return [];

  const localidades = new Set(resultado.datos.map((servicio) => localidadDe(servicio.zona)));
  return [...localidades].sort((a, b) => a.localeCompare(b, "es"));
}
