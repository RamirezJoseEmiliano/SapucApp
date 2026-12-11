// Ayudas para mostrar las reservas: textos, nombres, el link de WhatsApp y el orden de las listas.

import type { ReservaDto } from "@/types/reservas";

/** "1 lugar" · "2 lugares". */
export function cantidadDeLugares(cantidad: number): string {
  return cantidad === 1 ? "1 lugar" : `${cantidad} lugares`;
}

/** "Laura Fernández" → "Laura": para nombrar a la persona en los textos y en los botones. */
export function primerNombre(nombre: string): string {
  return nombre.trim().split(/\s+/)[0] || nombre;
}

/**
 * El link de WhatsApp lo arma la API (https://wa.me/<número>?text=<mensaje>). Igual lo revisamos antes de
 * ponerlo en un botón: si no tiene esa forma, no lo mostramos.
 */
export function esLinkWhatsapp(url: string | null): url is string {
  return url !== null && /^https:\/\/wa\.me\/\d+(\?|$)/.test(url);
}

/**
 * El número de una reserva que llega en un formulario o en la dirección ("12" → 12). Si no es válido, null.
 * Si en la dirección viene repetido (?reservada=1&reservada=2), usamos el primero.
 */
export function leerIdReserva(valor: string | string[] | undefined): number | null {
  const texto = Array.isArray(valor) ? valor[0] : valor;
  return texto !== undefined && /^[1-9]\d{0,8}$/.test(texto) ? Number(texto) : null;
}

/**
 * Separa las reservas en las que vienen (de hoy en adelante, la más cercana primero) y las que ya pasaron
 * (la más reciente primero). Las fechas "AAAA-MM-DD" se pueden comparar como texto.
 * sort() mantiene el orden de la API entre las del mismo día.
 */
export function separarPorFecha(reservas: ReservaDto[], hoy: string) {
  return {
    proximas: reservas.filter((reserva) => reserva.fecha >= hoy).sort((a, b) => a.fecha.localeCompare(b.fecha)),
    pasadas: reservas.filter((reserva) => reserva.fecha < hoy).sort((a, b) => b.fecha.localeCompare(a.fecha)),
  };
}
