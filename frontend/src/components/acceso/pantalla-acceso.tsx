import type { ReactNode } from "react";

import { Logo } from "@/components/marca/logo";
import { Mosaico } from "@/components/marca/mosaico";

interface PantallaAccesoProps {
  /** Frase grande del panel de marca (solo se ve en computadora). */
  frase: ReactNode;
  bajada: string;
  children: ReactNode;
}

/**
 * Estructura común de /ingresar y /registro:
 * - Computadora: panel de marca violeta a la izquierda (queda fijo al bajar) y el formulario a la derecha.
 * - Celular: el panel se achica a una franja arriba (logo + mosaico) y el formulario va debajo.
 */
export function PantallaAcceso({ frase, bajada, children }: PantallaAccesoProps) {
  return (
    <div className="min-h-dvh w-full lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="bg-noche">
        <aside
          aria-label="SapucApp, turismo cultural en Corrientes"
          className="text-nacar lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:overflow-hidden"
        >
          <div className="px-4 pt-5 sm:px-8 lg:px-12 lg:pt-12 [@media(min-width:64rem)_and_(max-height:50rem)]:pt-8">
            <Logo tono="oscuro" />
          </div>

          {/* Celular: una línea que explica qué es SapucApp */}
          <p className="px-4 pt-2 pb-4 text-lg text-lavanda sm:px-8 lg:hidden">
            Turismo cultural en Corrientes
          </p>

          {/* Computadora: la frase grande */}
          <div className="hidden px-12 pt-12 lg:block [@media(min-width:64rem)_and_(max-height:50rem)]:pt-8">
            <p className="font-display max-w-[13ch] text-[3.25rem] leading-[1.04] font-semibold tracking-[-0.015em] text-balance xl:text-[3.5rem] [@media(min-width:64rem)_and_(max-height:50rem)]:text-[2.6rem]">
              {frase}
            </p>
            <p className="mt-5 max-w-[22rem] text-xl leading-normal text-pretty text-lavanda">{bajada}</p>
          </div>

          <Mosaico className="lg:mt-auto" />
        </aside>
      </div>

      <main className="flex justify-center px-4 pt-8 pb-14 sm:px-8 lg:items-center lg:px-16 lg:py-16">
        <div className="w-full max-w-[32rem]">{children}</div>
      </main>
    </div>
  );
}
