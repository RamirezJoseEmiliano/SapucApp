// Validaciones del formulario «Reservá tu lugar» (en el detalle de cada servicio).
// Se usan en el navegador (para avisar al instante) y en la Server Action (porque el navegador se puede
// saltear). Son las reglas de la API (CrearReservaDto y ReservaService.CrearAsync): un día de hoy en adelante
// y al menos 1 lugar. Cuántos lugares quedan cada día lo sabemos en el navegador (vienen con el servicio);
// en el servidor lo controla la API.

import { esFechaValida } from "@/lib/fechas";
import { leerTexto } from "@/lib/validaciones";
import type { DisponibilidadDto } from "@/types/servicios";

export type CampoReserva = "dia" | "lugares";

/** En el orden de la pantalla (así el cursor va al primero que haya que corregir). */
export const CAMPOS_RESERVA = ["dia", "lugares"] as const satisfies readonly CampoReserva[];

/** Nunca se pueden pedir más lugares que el cupo máximo de un día (el mismo límite que al publicar). */
export const MAXIMO_LUGARES = 10_000;

const MENSAJES = {
  diaVacio: "Elegí qué día querés ir.",
  diaInvalido: "Elegí uno de los días de la lista.",
  diaPasado: "Ese día ya pasó. Elegí otro de la lista.",
  diaCompleto: "Ese día ya no quedan lugares. Elegí otro de la lista.",
  lugaresVacio: "Escribí cuántos lugares necesitás.",
  lugaresInvalido: "Escribí los lugares solo con números. Por ejemplo: 2.",
  lugaresCero: "Tiene que ser al menos 1 lugar.",
  lugaresDemasiados: "Son demasiados lugares (hasta 10.000).",
} as const;

/** "2" → 2. Solo números enteros, sin puntos ni comas; si no, null. */
export function leerLugares(texto: string): number | null {
  const limpio = texto.trim();
  return /^\d{1,6}$/.test(limpio) ? Number(limpio) : null;
}

/** Cuando pide más lugares de los que quedan ese día. */
function mensajeSinLugares(libres: number): string {
  if (libres === 1) return "Ese día queda un solo lugar. Bajá la cantidad a 1 o elegí otro día.";
  return `Ese día quedan ${libres} lugares. Bajá la cantidad a ${libres} o menos, o elegí otro día.`;
}

/**
 * Valida UN campo del formulario.
 * - `hoy`: la fecha de hoy en la Argentina ("AAAA-MM-DD"). La pasa quien llama, porque en el navegador y en el
 *   servidor se calcula distinto.
 * - `fechas`: los días que se pueden elegir, con sus lugares libres. En el navegador los tenemos; en el servidor
 *   no (queda undefined) y lo controla la API.
 */
export function validarCampoReserva(
  campo: CampoReserva,
  datos: FormData,
  hoy: string,
  fechas?: DisponibilidadDto[],
): string | undefined {
  const dia = leerTexto(datos, "dia");
  const elegido = fechas?.find((disponibilidad) => disponibilidad.fecha === dia);

  if (campo === "dia") {
    if (dia === "") return MENSAJES.diaVacio;
    if (!esFechaValida(dia)) return MENSAJES.diaInvalido;
    if (dia < hoy) return MENSAJES.diaPasado;
    if (fechas && !elegido) return MENSAJES.diaInvalido;
    if (elegido && elegido.cuposDisponibles <= 0) return MENSAJES.diaCompleto;
    return undefined;
  }

  const texto = leerTexto(datos, "lugares").trim();
  if (texto === "") return MENSAJES.lugaresVacio;
  const lugares = leerLugares(texto);
  if (lugares === null) return MENSAJES.lugaresInvalido;
  if (lugares < 1) return MENSAJES.lugaresCero;
  // Si el día elegido ya está completo, el aviso va en el día: no tiene sentido pedir que baje la cantidad.
  if (elegido && elegido.cuposDisponibles > 0 && lugares > elegido.cuposDisponibles) {
    return mensajeSinLugares(elegido.cuposDisponibles);
  }
  if (lugares > MAXIMO_LUGARES) return MENSAJES.lugaresDemasiados;
  return undefined;
}
