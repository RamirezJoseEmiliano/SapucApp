"use client";

import { CircleAlert } from "lucide-react";
import Link from "next/link";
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
  /** Un camino alternativo, por ejemplo "¿Nunca te registraste? Creá tu cuenta". */
  sugerencia?: { texto: string; href: string };
}

/**
 * Recuadro arriba del formulario que explica qué pasó y cómo seguir.
 * role="alert" hace que los lectores de pantalla lo lean apenas aparece.
 * Cada enlace lleva el cursor directo al campo a corregir.
 */
export function ResumenErrores({ ref, titulo, children, enlaces = [], sugerencia }: ResumenErroresProps) {
  function irAlCampo(campo: string) {
    const elemento = document.getElementById(campo);
    elemento?.focus({ preventScroll: true });
    (elemento?.closest("[data-campo]") ?? elemento)?.scrollIntoView({ block: "center" });
  }

  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="alert"
      className="aparece-suave flex gap-3 rounded-2xl border-2 border-destructive bg-error-suave p-5 outline-none focus-visible:foco"
    >
      <CircleAlert aria-hidden className="mt-0.5 size-7 shrink-0 text-destructive" />
      <div className="flex min-w-0 flex-col gap-3">
        <p className="text-xl leading-snug font-bold text-destructive">{titulo}</p>
        {children && <div className="text-lg leading-normal text-foreground">{children}</div>}
        {(enlaces.length > 0 || sugerencia) && (
          <ul className="flex flex-col gap-1">
            {enlaces.map((enlace) => (
              <li key={enlace.campo}>
                <a
                  href={`#${enlace.campo}`}
                  onClick={(evento) => {
                    evento.preventDefault();
                    irAlCampo(enlace.campo);
                  }}
                  className="inline-flex min-h-11 items-center text-lg font-bold text-destructive underline underline-offset-4"
                >
                  {enlace.texto}
                </a>
              </li>
            ))}
            {sugerencia && (
              <li>
                <Link
                  href={sugerencia.href}
                  className="inline-flex min-h-11 items-center text-lg font-bold text-destructive underline underline-offset-4"
                >
                  {sugerencia.texto}
                </Link>
              </li>
            )}
          </ul>
        )}
      </div>
    </div>
  );
}
