import "server-only";

import { cache } from "react";

import { consultaDeFiltros } from "@/lib/catalogo";
import { llamarApi, type ResultadoApi } from "@/services/api";
import type { CrearServicioDto, FiltrosCatalogo, ServicioDto } from "@/types/servicios";

// Llamadas a la API de servicios (ServiciosController). Todas van contra la API real.

// ---------- Catálogo público (sin token) ----------
//
// cache() de React guarda la respuesta SOLO mientras se arma una página: si dos partes piden lo mismo
// (los filtros y la lista piden el catálogo sin filtros; el título de la pestaña y el detalle piden el mismo
// servicio), la API se consulta una sola vez. En la visita siguiente se pregunta de nuevo, así los lugares
// libres están siempre al día. (fetch no lo hace solo: llamarApi le pone un tiempo máximo y eso lo desactiva.)

/** cache() compara los argumentos con ===: por eso la clave es el texto de la consulta y no el objeto. */
const pedirCatalogo = cache((consulta: string) => llamarApi<ServicioDto[]>(`/api/servicios${consulta}`));

/**
 * GET /api/servicios?categoria=...&zona=...&fecha=... → servicios aprobados y activos, ordenados por título.
 * Con fecha, vienen solo los que tienen ese día cargado (aunque esté completo), con los lugares libres
 * de ese día en fechaCupos y cuposDisponibles.
 */
export function listarServicios(filtros: FiltrosCatalogo): Promise<ResultadoApi<ServicioDto[]>> {
  return pedirCatalogo(consultaDeFiltros(filtros));
}

/**
 * GET /api/servicios/{id}. Cada día de disponibilidades trae sus lugares libres.
 * Si no existe, o no está aprobado y publicado, la API responde 404.
 */
export const obtenerServicio = cache(
  (id: number): Promise<ResultadoApi<ServicioDto>> => llamarApi<ServicioDto>(`/api/servicios/${id}`),
);

// ---------- Prestador (con token) ----------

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
