"use client";

import { CircleAlert } from "lucide-react";
import type { ReactNode, Ref } from "react";

export interface EnlaceError {
  /** id del campo al que lleva el enlace. */
  campo: string;
  texto: string;
}

interface ResumenErroresProps {
  ref?: Ref<HTMLDivElement>;
  titulo: string;
  children?: ReactNode;
  enlaces?: EnlaceError[];
}

/**
 * Recuadro arriba del formulario que explica qué pasó y cómo seguir.
 * role="alert" hace que los lectores de pantalla lo lean apenas aparece.
 * Cada enlace lleva el cursor directo al campo a corregir.
 */
export function ResumenErrores({ ref, titulo, children, enlaces = [] }: ResumenErroresProps) {
  function irAlCampo(campo: string) {
    const elemento = document.getElementById(campo);
    elemento?.focus();
    elemento?.scrollIntoView({ block: "center" });
  }

  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="alert"
      className="resumen-errores flex gap-3 rounded-2xl border-2 border-destructive bg-destructive/8 p-5 outline-none"
    >
      <CircleAlert aria-hidden className="mt-0.5 size-6 shrink-0 text-destructive" />
      <div className="flex flex-col gap-2">
        <p className="text-lg font-bold leading-snug text-destructive">{titulo}</p>
        {children && <div className="text-base leading-normal text-foreground">{children}</div>}
        {enlaces.length > 0 && (
          <ul className="flex flex-col gap-2">
            {enlaces.map((enlace) => (
              <li key={enlace.campo}>
                <a
                  href={`#${enlace.campo}`}
                  onClick={(evento) => {
                    evento.preventDefault();
                    irAlCampo(enlace.campo);
                  }}
                  className="text-base font-bold text-destructive underline underline-offset-4"
                >
                  {enlace.texto}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
