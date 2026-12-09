import { CircleAlert } from "lucide-react";
import type { ReactNode } from "react";

/** Mensaje de error de un campo: ícono + texto (nunca solo color, para quien no distingue el rojo). */
export function MensajeError({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <p id={id} className="flex items-start gap-2 text-base font-bold leading-snug text-destructive">
      <CircleAlert aria-hidden className="mt-0.5 size-5 shrink-0" />
      <span>
        <span className="sr-only">Error: </span>
        {children}
      </span>
    </p>
  );
}
