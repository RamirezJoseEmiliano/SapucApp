import "server-only";

import { llamarApi } from "@/services/api";
import type { CambiarEstadoReservaDto, CrearReservaDto, EstadoReserva, ReservaDto } from "@/types/reservas";

// Llamadas a la API de reservas (ReservasController). Todas necesitan el token de la sesión.

/**
 * POST /api/reservas 🔒 Turista → la reserva creada, "Pendiente" (todavía no ocupa lugares).
 * Errores posibles: 400 (día pasado o sin fecha cargada), 401 (token vencido), 403 (no es turista),
 * 404 (el servicio ya no está publicado) y 409 (no alcanzan los lugares, o ya pidió ese día).
 */
export function crearReserva(token: string, reserva: CrearReservaDto) {
  return llamarApi<ReservaDto>("/api/reservas", { metodo: "POST", cuerpo: reserva, token });
}

/** GET /api/reservas/mias 🔒 Turista → sus reservas, de la más nueva a la más vieja. */
export function listarMisReservas(token: string) {
  return llamarApi<ReservaDto[]>("/api/reservas/mias", { token });
}

/**
 * GET /api/reservas/recibidas 🔒 Prestador → los pedidos para sus servicios, ordenados por el día del servicio
 * y después por orden de llegada. Con `estado`, solo los de ese estado (por ejemplo, los "Pendiente").
 */
export function listarSolicitudesRecibidas(token: string, estado?: EstadoReserva) {
  const consulta = estado ? `?estado=${estado}` : "";
  return llamarApi<ReservaDto[]>(`/api/reservas/recibidas${consulta}`, { token });
}

/**
 * PATCH /api/reservas/{id}/estado 🔒 Prestador dueño del servicio → la reserva actualizada.
 * Confirmar descuenta los lugares de ese día; rechazar no los toca.
 * Errores posibles: 401 (token vencido), 403 (no es prestador), 404 (no existe o es de otro prestador)
 * y 409 (ya estaba respondida, o no quedan lugares suficientes para confirmarla).
 */
export function responderReserva(token: string, id: number, confirmar: boolean) {
  const cuerpo: CambiarEstadoReservaDto = { confirmar };
  return llamarApi<ReservaDto>(`/api/reservas/${id}/estado`, { metodo: "PATCH", cuerpo, token });
}
