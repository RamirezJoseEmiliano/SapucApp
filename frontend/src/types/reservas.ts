// Tipos que copian los DTOs de reservas de la API (SapucApp.Services/DTOs/ReservaDtos.cs)
// y el contrato de EJEMPLOS_JSON.md (sección 5). La API manda el JSON en camelCase y el estado como texto.

/** En qué quedó el pedido: el turista lo pide (Pendiente) y el prestador lo confirma o lo rechaza. */
export type EstadoReserva = "Pendiente" | "Confirmada" | "Rechazada";

/** Lo que devuelven GET /api/reservas/mias, GET /api/reservas/recibidas, POST /api/reservas y el PATCH del estado. */
export interface ReservaDto {
  id: number;
  servicioId: number;
  tituloServicio: string;
  nombreTurista: string;
  nombrePrestador: string;
  /** El día reservado, "AAAA-MM-DD". */
  fecha: string;
  cantidadLugares: number;
  estado: EstadoReserva;
  /**
   * Link de WhatsApp con un mensaje ya escrito. Solo viene si la reserva está Confirmada y la otra persona cargó
   * su teléfono: al turista le llega el del prestador y al prestador, el del turista. Si no, null.
   */
  whatsappUrl: string | null;
}

/** POST /api/reservas (CrearReservaDto). La reserva queda "Pendiente" y todavía no ocupa lugares. */
export interface CrearReservaDto {
  servicioId: number;
  /** "AAAA-MM-DD": un día que el servicio tenga cargado, de hoy en adelante. */
  fecha: string;
  /** Al menos 1. */
  cantidadLugares: number;
}

/** PATCH /api/reservas/{id}/estado (CambiarEstadoReservaDto): true la confirma, false la rechaza. */
export interface CambiarEstadoReservaDto {
  confirmar: boolean;
}
