import { ArrowRight, CalendarDays, CalendarX, CircleSlash, MapPin } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { EtiquetaCategoria } from "@/components/servicios/etiqueta-categoria";
import { PortadaServicio } from "@/components/servicios/portada-servicio";
import { buttonVariants } from "@/components/ui/button";
import { fechasDesde, textoLugares, urlServicio } from "@/lib/catalogo";
import { formatearDia } from "@/lib/fechas";
import { formatearPrecio } from "@/lib/precios";
import { cn } from "@/lib/utils";
import type { FiltrosCatalogo, ServicioDto } from "@/types/servicios";

interface TarjetaServicioProps {
  servicio: ServicioDto;
  /** Los filtros de la búsqueda: el enlace al detalle los lleva, y si se eligió un día, mostramos ese día. */
  filtros: FiltrosCatalogo;
  /** "AAAA-MM-DD" de hoy: las fechas anteriores ya pasaron. */
  hoy: string;
}

/**
 * Un servicio del catálogo. Se puede tocar en cualquier parte, pero tiene un solo enlace (el título, estirado
 * sobre toda la tarjeta): con el teclado se pasa una sola vez por cada tarjeta y el lector de pantalla lee
 * el nombre del servicio. El «botón» de abajo es solo una señal visual de que se puede tocar.
 */
export function TarjetaServicio({ servicio, filtros, hoy }: TarjetaServicioProps) {
  const idTitulo = `servicio-${servicio.id}`;

  return (
    <li className="flex">
      <article
        aria-labelledby={idTitulo}
        className="group/tarjeta relative flex w-full flex-col overflow-hidden rounded-3xl border-2 border-border bg-card transition-[border-color] duration-150 hover:border-noche has-[a:focus-visible]:foco"
      >
        <PortadaServicio
          categoria={servicio.categoria}
          foto={servicio.fotos[0]}
          alt=""
          sizes="(min-width: 1024px) 22rem, (min-width: 640px) 50vw, 100vw"
          className="aspect-[16/10]"
        />

        <div className="flex flex-1 flex-col gap-4 p-5 sm:p-6">
          <EtiquetaCategoria categoria={servicio.categoria} />

          <div className="flex flex-col gap-2">
            <h2 id={idTitulo} className="text-2xl leading-snug font-bold break-words">
              <Link
                href={urlServicio(servicio.id, filtros)}
                // after: estira el enlace sobre toda la tarjeta. El foco se dibuja en la tarjeta entera
                // (has-[a:focus-visible]:foco, arriba), no alrededor del título.
                className="underline-offset-4 group-hover/tarjeta:underline after:absolute after:inset-0 focus-visible:shadow-none"
              >
                {servicio.titulo}
              </Link>
            </h2>
            <p className="flex items-start gap-2 text-lg text-muted-foreground">
              <MapPin aria-hidden className="mt-1 size-5 shrink-0" />
              <span className="break-words">{servicio.zona}</span>
            </p>
            <p className="text-lg">
              <strong className="text-xl">{formatearPrecio(servicio.precio)}</strong> por persona
            </p>
          </div>

          <ResumenFechas servicio={servicio} fecha={filtros.fecha} hoy={hoy} />

          <span
            aria-hidden
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "mt-auto w-full group-hover/tarjeta:bg-secondary",
            )}
          >
            Ver fechas y detalles
            <ArrowRight />
          </span>
        </div>
      </article>
    </li>
  );
}

/**
 * Las fechas, en corto:
 * - si se buscó un día: cómo está ESE día (la API lo manda aunque ya no queden lugares);
 * - si no: la próxima fecha con lugar y cuántas más hay.
 */
function ResumenFechas({ servicio, fecha, hoy }: { servicio: ServicioDto; fecha?: string; hoy: string }) {
  const delDia = fecha ? servicio.disponibilidades.find((disponibilidad) => disponibilidad.fecha === fecha) : undefined;
  if (delDia) {
    const completo = delDia.cuposDisponibles <= 0;
    return (
      <Recuadro completo={completo}>
        <span className="font-bold first-letter:uppercase">{formatearDia(delDia.fecha, hoy)}</span>
        <span className={cn(completo && "font-bold text-destructive")}>
          {completo ? "Completo ese día" : textoLugares(delDia.cuposDisponibles, delDia.cupoTotal)}
        </span>
      </Recuadro>
    );
  }

  const proximas = fechasDesde(servicio.disponibilidades, hoy);
  if (proximas.length === 0) {
    return (
      <Recuadro icono={<CalendarX aria-hidden className="mt-0.5 size-6 shrink-0" />}>
        <span>Por ahora no tiene fechas.</span>
      </Recuadro>
    );
  }

  const conLugar = proximas.filter((disponibilidad) => disponibilidad.cuposDisponibles > 0);
  if (conLugar.length === 0) {
    return (
      <Recuadro completo>
        <span className="font-bold text-destructive">Todas sus fechas están completas.</span>
      </Recuadro>
    );
  }

  const [proxima] = conLugar;
  const otras = conLugar.length - 1;
  return (
    <Recuadro>
      <span>
        Próxima fecha con lugar: <strong>{formatearDia(proxima.fecha, hoy)}</strong>
      </span>
      <span>{textoLugares(proxima.cuposDisponibles, proxima.cupoTotal)}</span>
      {otras > 0 && <span className="text-muted-foreground">y {otras === 1 ? "1 fecha más" : `${otras} fechas más`}</span>}
    </Recuadro>
  );
}

interface RecuadroProps {
  /** Sin lugares: ícono de «no» en rojo (no solo el color: también el ícono y el texto lo dicen). */
  completo?: boolean;
  icono?: ReactNode;
  children: ReactNode;
}

function Recuadro({ completo = false, icono, children }: RecuadroProps) {
  return (
    <div className="flex items-start gap-3 rounded-2xl bg-muted p-4 text-lg leading-snug">
      {icono ??
        (completo ? (
          <CircleSlash aria-hidden className="mt-0.5 size-6 shrink-0 text-destructive" />
        ) : (
          <CalendarDays aria-hidden className="mt-0.5 size-6 shrink-0" />
        ))}
      <p className="flex min-w-0 flex-col gap-1">{children}</p>
    </div>
  );
}
