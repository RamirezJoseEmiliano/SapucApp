import type { ComponentProps, ReactNode } from "react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

import { MensajeError } from "./mensaje-error";

interface CampoTextoProps extends Omit<ComponentProps<"input">, "id" | "name"> {
  /** Se usa como id y como name del input (lo que recibe la Server Action). */
  nombre: string;
  etiqueta: ReactNode;
  /** Texto de ayuda o ejemplo, siempre visible debajo de la etiqueta. */
  ayuda?: ReactNode;
  error?: string;
  /** Algo para mostrar pegado al campo (por ejemplo, el botón "Mostrar"). */
  extra?: ReactNode;
}

/**
 * Un campo completo: etiqueta arriba, ayuda, error (si hay) y el input.
 * El orden sigue el patrón de GOV.UK: el error queda entre la ayuda y el campo, a la vista.
 * Los lectores de pantalla leen la ayuda y el error al entrar al campo (aria-describedby).
 */
export function CampoTexto({
  nombre,
  etiqueta,
  ayuda,
  error,
  extra,
  className,
  ...inputProps
}: CampoTextoProps) {
  const idAyuda = ayuda ? `${nombre}-ayuda` : undefined;
  const idError = error ? `${nombre}-error` : undefined;
  const describedBy = [idError, idAyuda].filter(Boolean).join(" ") || undefined;

  return (
    <div data-campo={nombre} data-error={error ? true : undefined} className="campo flex flex-col gap-2">
      <label htmlFor={nombre} className="text-lg font-bold leading-snug text-foreground">
        {etiqueta}
      </label>
      {ayuda && (
        <p id={idAyuda} className="text-base leading-normal text-muted-foreground">
          {ayuda}
        </p>
      )}
      {error && <MensajeError id={idError}>{error}</MensajeError>}
      <div className="flex items-stretch gap-2">
        <Input
          id={nombre}
          name={nombre}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn("min-w-0 flex-1", className)}
          {...inputProps}
        />
        {extra}
      </div>
    </div>
  );
}
