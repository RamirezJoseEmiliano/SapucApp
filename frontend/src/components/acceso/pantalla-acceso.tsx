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
 *   Cómo hace el panel para entrar completo en cualquier alto de pantalla: ver "Panel de marca" en globals.css.
 * - Celular: el panel se achica a una franja arriba (logo + mosaico) y el formulario va debajo.
 */
export function PantallaAcceso({ frase, bajada, children }: PantallaAccesoProps) {
  return (
    <div className="min-h-dvh w-full lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="bg-noche">
        <aside aria-label="SapucApp, turismo cultural en Corrientes" className="panel-marca text-nacar">
          <div className="panel-marca-logo px-4 pt-5 sm:px-8 lg:px-12">
            <Logo tono="oscuro" />
          </div>

          {/* Celular: una línea que explica qué es SapucApp */}
          <p className="px-4 pt-2 pb-4 text-lg text-lavanda sm:px-8 lg:hidden">
            Turismo cultural en Corrientes
          </p>

          {/* Computadora: la frase grande */}
          <div className="panel-marca-textos hidden px-12 lg:block">
            <p className="panel-marca-frase font-display max-w-[13ch] leading-[1.04] font-semibold tracking-[-0.015em] text-balance">
              {frase}
            </p>
            <p className="panel-marca-bajada max-w-[22rem] text-xl leading-normal text-pretty text-lavanda">
              {bajada}
            </p>
          </div>

          {/* El mosaico ocupa el lugar que queda abajo del texto */}
          <div className="panel-marca-mosaico">
            <Mosaico />
          </div>
        </aside>
      </div>

      <main className="flex justify-center px-4 pt-8 pb-14 sm:px-8 lg:items-center lg:px-16 lg:py-16">
        <div className="w-full max-w-[32rem]">{children}</div>
      </main>
    </div>
  );
}
