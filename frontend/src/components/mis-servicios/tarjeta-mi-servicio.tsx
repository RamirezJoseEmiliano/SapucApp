import { CircleCheck, CirclePause, CircleSlash, Clock, MapPin } from "lucide-react";
import type { ReactNode } from "react";

import { EtiquetaCategoria } from "@/components/servicios/etiqueta-categoria";
import { formatearFecha } from "@/lib/fechas";
import { formatearPrecio } from "@/lib/precios";
import { cn } from "@/lib/utils";
import type { ServicioDto } from "@/types/servicios";

/** Cuántas fechas próximas mostramos en cada tarjeta (el resto se resume en "y N fechas más"). */
const FECHAS_A_MOSTRAR = 4;

interface Estado {
  etiqueta: string;
  explicacion: string;
  icono: ReactNode;
  /** Colores de la etiqueta. Todos con contraste de 7:1 o más. */
  colores: string;
}

const ICONO = "size-5 shrink-0";

/**
 * En qué estado está el servicio, en palabras simples. Junta los dos estados de la API:
 * - estadoModeracion: si el equipo ya lo revisó (Pendiente, Aprobado, Rechazado);
 * - estadoPublicacion: si está Activa, Pausada o Suspendida.
 * En el catálogo solo aparece si está Aprobado y Activa.
 */
function estadoDe(servicio: ServicioDto): Estado {
  if (servicio.estadoPublicacion === "Suspendida") {
    return {
      etiqueta: "Suspendido",
      explicacion:
        "Un administrador lo suspendió y no aparece en el catálogo. Si tenés dudas, escribile al equipo de SapucApp.",
      icono: <CircleSlash aria-hidden className={ICONO} />,
      colores: "bg-error-suave text-destructive",
    };
  }
  switch (servicio.estadoModeracion) {
    case "Aprobado":
      return servicio.estadoPublicacion === "Pausada"
        ? {
            etiqueta: "Pausado",
            explicacion: "Está aprobado, pero pausado: por ahora no aparece en el catálogo.",
            icono: <CirclePause aria-hidden className={ICONO} />,
            colores: "bg-muted text-foreground",
          }
        : {
            etiqueta: "Publicado",
            explicacion: "Ya aparece en el catálogo: los turistas lo pueden ver.",
            icono: <CircleCheck aria-hidden className={ICONO} />,
            colores: "bg-exito-suave text-exito",
          };
    case "Rechazado":
      return {
        etiqueta: "No aprobado",
        explicacion:
          "El equipo de SapucApp no lo aprobó, así que no aparece en el catálogo. Si tenés dudas, escribiles.",
        icono: <CircleSlash aria-hidden className={ICONO} />,
        colores: "bg-error-suave text-destructive",
      };
    default:
      return {
        etiqueta: "En revisión",
        explicacion: "El equipo de SapucApp lo está revisando. Todavía no aparece en el catálogo.",
        icono: <Clock aria-hidden className={ICONO} />,
        colores: "bg-durazno text-noche",
      };
  }
}

interface TarjetaMiServicioProps {
  servicio: ServicioDto;
  /** "AAAA-MM-DD": las fechas anteriores ya pasaron y no se muestran. */
  hoy: string;
}

/** Un servicio del prestador: qué es, en qué estado está y sus próximas fechas con los lugares libres. */
export function TarjetaMiServicio({ servicio, hoy }: TarjetaMiServicioProps) {
  const estado = estadoDe(servicio);
  const proximas = servicio.disponibilidades
    .filter((disponibilidad) => disponibilidad.fecha >= hoy)
    .sort((a, b) => a.fecha.localeCompare(b.fecha));
  const idTitulo = `mi-servicio-${servicio.id}`;

  return (
    <li>
      <article
        aria-labelledby={idTitulo}
        className="flex h-full flex-col gap-5 rounded-3xl border-2 border-border bg-card p-5 sm:p-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <EtiquetaCategoria categoria={servicio.categoria} />
          <span
            className={cn(
              "inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-lg font-bold",
              estado.colores,
            )}
          >
            {estado.icono}
            {estado.etiqueta}
          </span>
        </div>

        <div className="flex flex-col gap-2">
          <h2 id={idTitulo} className="text-2xl leading-snug font-bold break-words">
            {servicio.titulo}
          </h2>
          <p className="flex items-start gap-2 text-lg text-muted-foreground">
            <MapPin aria-hidden className="mt-1 size-5 shrink-0" />
            <span className="break-words">{servicio.zona}</span>
          </p>
          <p className="text-lg">
            <strong className="text-xl">{formatearPrecio(servicio.precio)}</strong> por persona
          </p>
        </div>

        <p className="rounded-xl bg-muted p-4 text-lg leading-normal">{estado.explicacion}</p>

        <div className="mt-auto flex flex-col gap-2">
          <h3 className="text-lg font-bold">Próximas fechas</h3>
          {proximas.length === 0 ? (
            <p className="text-lg text-muted-foreground">No tiene fechas desde hoy en adelante.</p>
          ) : (
            <ul className="flex flex-col gap-1 text-lg">
              {proximas.slice(0, FECHAS_A_MOSTRAR).map((disponibilidad) => (
                <li key={disponibilidad.fecha} className="flex flex-wrap justify-between gap-x-4">
                  <span className="first-letter:uppercase">
                    {/* Si es de otro año, lo decimos: "sábado 9 de enero de 2027". */}
                    {formatearFecha(disponibilidad.fecha, { conAnio: disponibilidad.fecha.slice(0, 4) !== hoy.slice(0, 4) })}
                  </span>
                  <span className={cn(disponibilidad.cuposDisponibles === 0 ? "font-bold text-destructive" : "text-muted-foreground")}>
                    {textoLugares(disponibilidad.cuposDisponibles, disponibilidad.cupoTotal)}
                  </span>
                </li>
              ))}
              {proximas.length > FECHAS_A_MOSTRAR && (
                <li className="text-muted-foreground">
                  y {proximas.length - FECHAS_A_MOSTRAR}{" "}
                  {proximas.length - FECHAS_A_MOSTRAR === 1 ? "fecha más" : "fechas más"}
                </li>
              )}
            </ul>
          )}
        </div>
      </article>
    </li>
  );
}

/** "Quedan 18 de 20 lugares" · "Queda 1 de 20 lugares" · "Completo". */
function textoLugares(libres: number, total: number): string {
  if (libres <= 0) return "Completo";
  return `${libres === 1 ? "Queda 1" : `Quedan ${libres}`} de ${total} ${total === 1 ? "lugar" : "lugares"}`;
}
