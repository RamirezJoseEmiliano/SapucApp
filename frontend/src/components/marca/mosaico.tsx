import { cn } from "@/lib/utils";

import {
  TeselaAtardecer,
  TeselaBotonera,
  TeselaFuelle,
  TeselaGuitarra,
  TeselaRio,
  TeselaSapucay,
  TeselaSol,
} from "./teselas";

/**
 * Mosaico del panel de marca.
 * - Celular: una fila de 5 teselas, como una guarda.
 * - Computadora: 4 columnas que "suben" hacia la derecha, como el grito del sapucay,
 *   más una tesela con la definición de la palabra.
 */
export function Mosaico({ className }: { className?: string }) {
  return (
    <div className={cn("mosaico grid grid-cols-5 lg:grid-cols-4", className)}>
      <TeselaAtardecer className="lg:col-start-1 lg:row-start-2" />
      <TeselaFuelle className="lg:col-start-2 lg:row-start-2" />
      <TeselaBotonera className="lg:col-start-3 lg:row-start-2" />
      <TeselaSapucay className="lg:col-start-4 lg:row-start-1" />
      <TeselaGuitarra className="lg:col-start-4 lg:row-start-3" />

      {/* Solo en computadora */}
      <div className="hidden bg-nacar px-6 text-noche lg:col-span-2 lg:col-start-1 lg:row-start-3 lg:flex lg:flex-col lg:justify-center">
        <p className="font-display text-[1.75rem] leading-none font-bold">sapucay</p>
        <p className="mt-2 text-lg leading-snug">
          Del guaraní <span className="font-bold">sapukái</span>: «grito». El grito del chamamé.
        </p>
      </div>
      <TeselaRio className="hidden lg:col-start-4 lg:row-start-2 lg:block" />
      <TeselaSol className="hidden lg:col-start-3 lg:row-start-3 lg:block" />
    </div>
  );
}
