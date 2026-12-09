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
  /** Un botón dentro de la caja del campo (por ejemplo, "Mostrar" en la contraseña). */
  extra?: ReactNode;
}

/**
 * Un campo completo: etiqueta arriba, ayuda, error (si hay) y el input.
 * - El error va entre la ayuda y el campo, a la vista, y el campo se marca con una barra roja a la izquierda.
 * - Los lectores de pantalla leen el error y la ayuda al entrar al campo (aria-describedby).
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

  const atributos = {
    id: nombre,
    name: nombre,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy,
    ...inputProps,
  };

  return (
    <div
      data-campo={nombre}
      className={cn("flex flex-col gap-2", error && "border-l-4 border-destructive pl-4")}
    >
      <label htmlFor={nombre} className="text-xl leading-snug font-bold text-foreground">
        {etiqueta}
      </label>
      {ayuda && (
        <div id={idAyuda} className="text-lg leading-normal text-muted-foreground">
          {ayuda}
        </div>
      )}
      {error && <MensajeError id={idError}>{error}</MensajeError>}

      {extra ? (
        // Caja con el input y un botón adentro: el borde y el foco los pone la caja.
        <div className="flex h-15 items-stretch rounded-xl border-2 border-input bg-card transition-[border-color] duration-150 has-[input:focus-visible]:border-noche has-[input:focus-visible]:foco has-[input[aria-invalid=true]]:border-destructive">
          <input
            {...atributos}
            className={cn(
              "min-w-0 flex-1 rounded-l-xl bg-transparent px-4 text-xl text-foreground outline-none focus-visible:shadow-none",
              className,
            )}
          />
          {extra}
        </div>
      ) : (
        <Input {...atributos} className={className} />
      )}
    </div>
  );
}
