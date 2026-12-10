import "server-only";

import { localidadDe } from "@/lib/catalogo";
import { catalogoDeEjemplo, detalleDeEjemplo } from "@/mocks/servicios";
import { llamarApi, type ResultadoApi } from "@/services/api";
import type { CrearServicioDto, FiltrosCatalogo, ServicioDto } from "@/types/servicios";

// Llamadas a la API de servicios (ServiciosController, en la rama backend desde el PR #16).
//
// - Publicar y "Mis servicios" ya van contra la API real.
// - El catálogo (listarServicios, obtenerServicio) todavía contesta con los datos de ejemplo de src/mocks,
//   porque se armó cuando los endpoints no existían. Para pasarlo a la API: cambiar el cuerpo de cada función
//   por la línea "Con la API" que tiene arriba (e importar consultaDeFiltros de "@/lib/catalogo").

// ---------- Catálogo público (todavía con datos de ejemplo) ----------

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

// ---------- Prestador (API real) ----------

/**
 * POST /api/servicios 🔒 Prestador → el servicio creado, con estadoModeracion "Pendiente".
 * Errores posibles: 400 (algún dato no pasó la validación), 401 (token vencido), 403 (no es prestador).
 */
export function crearServicio(token: string, servicio: CrearServicioDto) {
  return llamarApi<ServicioDto>("/api/servicios", { metodo: "POST", cuerpo: servicio, token });
}

/** GET /api/servicios/mios 🔒 Prestador → todos sus servicios, en cualquier estado, del más nuevo al más viejo. */
export function listarMisServicios(token: string) {
  return llamarApi<ServicioDto[]>("/api/servicios/mios", { token });
}
