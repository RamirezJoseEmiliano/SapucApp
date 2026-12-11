"use client";

import { useState } from "react";

import { MensajeError } from "@/components/acceso/mensaje-error";
import { cn } from "@/lib/utils";
import { LIMITES_SERVICIO } from "@/lib/validaciones-servicio";

const formatoNumero = new Intl.NumberFormat("es-AR");
const MAXIMO = LIMITES_SERVICIO.descripcion;

interface CampoDescripcionProps {
  error?: string;
  /** Lo que había escrito antes (si el servidor devolvió un error). */
  valorInicial?: string;
}

/**
 * La descripción: una caja grande de texto con un contador de letras debajo.
 * El contador no se anuncia con cada letra (sería molesto): el lector de pantalla lo lee al entrar a la caja.
 */
export function CampoDescripcion({ error, valorInicial = "" }: CampoDescripcionProps) {
  // Igual que el navegador: cada "Enter" cuenta como una letra.
  const [largo, setLargo] = useState(valorInicial.replace(/\r\n?/g, "\n").length);
  const quedan = MAXIMO - largo;

  const describedBy = [error ? "descripcion-error" : null, "descripcion-ayuda", "descripcion-contador"]
    .filter(Boolean)
    .join(" ");

  return (
    <div data-campo="descripcion" className={cn("flex flex-col gap-2", error && "border-l-4 border-destructive pl-4")}>
      <label htmlFor="descripcion" className="text-xl leading-snug font-bold text-foreground">
        Descripción
      </label>
      <p id="descripcion-ayuda" className="text-lg leading-normal text-muted-foreground">
        Contá qué incluye, cuánto dura y qué conviene llevar. Por ejemplo: «Cena con empanadas y chipá, y
        música en vivo hasta la 1 de la mañana».
      </p>
      {error && <MensajeError id="descripcion-error">{error}</MensajeError>}
      <textarea
        id="descripcion"
        name="descripcion"
        rows={6}
        maxLength={MAXIMO}
        defaultValue={valorInicial}
        onChange={(evento) => setLargo(evento.target.value.length)}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className="min-h-48 w-full rounded-xl border-2 border-input bg-card px-4 py-3 text-xl leading-normal text-foreground transition-[border-color] duration-150 outline-none focus-visible:border-noche focus-visible:foco aria-invalid:border-destructive"
      />
      <p
        id="descripcion-contador"
        className={cn("text-lg", quedan <= 100 ? "font-bold text-vino" : "text-muted-foreground")}
      >
        {quedan === MAXIMO
          ? `Podés escribir hasta ${formatoNumero.format(MAXIMO)} letras.`
          : `Te quedan ${formatoNumero.format(quedan)} letras.`}
      </p>
    </div>
  );
}
