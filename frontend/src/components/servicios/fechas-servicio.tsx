import { CalendarX, CircleSlash, Info, Users } from "lucide-react";

import { fechasDesde, textoLugares } from "@/lib/catalogo";
import { formatearDia } from "@/lib/fechas";
import { cn } from "@/lib/utils";
import type { DisponibilidadDto } from "@/types/servicios";

interface FechasServicioProps {
  /** id del título, para que la sección que lo contiene lo use de nombre (aria-labelledby). */
  idTitulo: string;
  disponibilidades: DisponibilidadDto[];
  /** El día que se buscó en el catálogo ("AAAA-MM-DD"), para resaltarlo. */
  fechaBuscada?: string;
  /** "AAAA-MM-DD" de hoy: las fechas anteriores ya pasaron y no se muestran. */
  hoy: string;
}

/** Los días de hoy en adelante, cada uno con los lugares que quedan libres. */
export function FechasServicio({ idTitulo, disponibilidades, fechaBuscada, hoy }: FechasServicioProps) {
  const proximas = fechasDesde(disponibilidades, hoy);
  const faltaLaBuscada =
    fechaBuscada !== undefined &&
    fechaBuscada >= hoy &&
    !proximas.some((disponibilidad) => disponibilidad.fecha === fechaBuscada);

  return (
    <div className="flex flex-col gap-3">
      <h2 id={idTitulo} className="text-2xl font-bold">
        Fechas y lugares libres
      </h2>

      {faltaLaBuscada && (
        <p className="flex items-start gap-3 rounded-2xl border-2 border-sol bg-nacar p-4 text-lg">
          <Info aria-hidden className="mt-0.5 size-6 shrink-0" />
          <span>
            No tiene fecha el <strong>{formatearDia(fechaBuscada, hoy)}</strong>.
            {proximas.length > 0 && " Mirá los otros días."}
          </span>
        </p>
      )}

      {proximas.length === 0 ? (
        <p className="flex items-start gap-3 text-lg">
          <CalendarX aria-hidden className="mt-0.5 size-6 shrink-0" />
          <span>Por ahora no tiene fechas. Volvé a mirar en unos días.</span>
        </p>
      ) : (
        <ul className="flex flex-col">
          {proximas.map((disponibilidad) => (
            <FilaFecha
              key={disponibilidad.fecha}
              disponibilidad={disponibilidad}
              buscada={disponibilidad.fecha === fechaBuscada}
              hoy={hoy}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

interface FilaFechaProps {
  disponibilidad: DisponibilidadDto;
  buscada: boolean;
  hoy: string;
}

function FilaFecha({ disponibilidad, buscada, hoy }: FilaFechaProps) {
  const completo = disponibilidad.cuposDisponibles <= 0;

  return (
    <li
      className={cn(
        "flex flex-col gap-1 border-b-2 border-border py-3 last:border-b-0",
        // La que se buscó: recuadro durazno con borde, y además lo dice con palabras.
        buscada && "my-1 rounded-2xl border-2 border-noche bg-durazno px-4 last:border-b-2",
      )}
    >
      {buscada && <span className="text-lg font-bold text-vino">La fecha que buscaste</span>}
      <span className="text-xl font-bold first-letter:uppercase">{formatearDia(disponibilidad.fecha, hoy)}</span>
      <span className={cn("flex items-center gap-2 text-lg", completo && "font-bold text-destructive")}>
        {completo ? (
          <CircleSlash aria-hidden className="size-5 shrink-0" />
        ) : (
          <Users aria-hidden className="size-5 shrink-0" />
        )}
        {textoLugares(disponibilidad.cuposDisponibles, disponibilidad.cupoTotal)}
      </span>
    </li>
  );
}
