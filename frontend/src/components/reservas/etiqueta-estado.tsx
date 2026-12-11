import { CircleCheck, CircleSlash, Clock, Hourglass } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";
import type { EstadoReserva } from "@/types/reservas";

const ICONO = "size-5 shrink-0";

interface Etiqueta {
  texto: string;
  icono: ReactNode;
  /** Colores de la etiqueta. Todos con contraste de 7:1 o más. */
  colores: string;
}

/**
 * Cómo se llama cada estado para quien lo mira. Un mismo pedido «Pendiente» es «Esperando respuesta» para el
 * turista y «Para responder» para el prestador. Si el día ya pasó y nadie respondió, ya no espera nada.
 */
function etiquetaDe(estado: EstadoReserva, paso: boolean, vista: "turista" | "prestador"): Etiqueta {
  if (estado === "Confirmada") {
    return { texto: "Confirmada", icono: <CircleCheck aria-hidden className={ICONO} />, colores: "bg-exito-suave text-exito" };
  }
  if (estado === "Rechazada") {
    return {
      texto: "Rechazada",
      icono: <CircleSlash aria-hidden className={ICONO} />,
      colores: "bg-error-suave text-destructive",
    };
  }
  if (paso) {
    return {
      texto: vista === "turista" ? "Sin respuesta" : "Sin responder",
      icono: <Hourglass aria-hidden className={ICONO} />,
      colores: "bg-muted text-foreground",
    };
  }
  return vista === "turista"
    ? { texto: "Esperando respuesta", icono: <Clock aria-hidden className={ICONO} />, colores: "bg-durazno text-noche" }
    : { texto: "Para responder", icono: <Clock aria-hidden className={ICONO} />, colores: "bg-sol text-noche" };
}

interface EtiquetaEstadoProps {
  estado: EstadoReserva;
  /** true si el día de la reserva ya pasó. */
  paso: boolean;
  /** Quién la mira: el que pidió (turista) o el que tiene que responder (prestador). */
  vista: "turista" | "prestador";
}

/** El estado de una reserva en una etiqueta: ícono + palabras (nunca solo color). */
export function EtiquetaEstado({ estado, paso, vista }: EtiquetaEstadoProps) {
  const etiqueta = etiquetaDe(estado, paso, vista);
  return (
    <p
      className={cn(
        "inline-flex items-center gap-2 self-start rounded-full px-4 py-1.5 text-lg font-bold",
        etiqueta.colores,
      )}
    >
      {etiqueta.icono}
      <span>
        <span className="sr-only">Estado: </span>
        {etiqueta.texto}
      </span>
    </p>
  );
}
