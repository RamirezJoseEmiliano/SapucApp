import { CalendarDays, CalendarSearch, ClipboardList, Store, Users } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { urlServicio } from "@/lib/catalogo";
import { conMayuscula, formatearDia } from "@/lib/fechas";
import { cantidadDeLugares, primerNombre } from "@/lib/reservas";
import { cn } from "@/lib/utils";
import type { ReservaDto } from "@/types/reservas";

import { BotonWhatsapp } from "./boton-whatsapp";
import { EtiquetaEstado } from "./etiqueta-estado";

interface DatosReservaProps {
  fecha: string;
  lugares: number;
  hoy: string;
  /** El nombre del servicio (en las solicitudes del prestador, que puede tener varios). */
  servicio?: string;
}

/** Los datos de una reserva en filas: «Día: Sábado 9 de enero», «Lugares: 2 lugares». */
export function DatosReserva({ fecha, lugares, hoy, servicio }: DatosReservaProps) {
  return (
    <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-lg">
      {servicio && (
        <>
          <dt className="flex items-center gap-2 font-bold">
            <ClipboardList aria-hidden className="size-5 shrink-0" />
            Servicio:
          </dt>
          <dd className="break-words">{servicio}</dd>
        </>
      )}
      <dt className="flex items-center gap-2 font-bold">
        <CalendarDays aria-hidden className="size-5 shrink-0" />
        Día:
      </dt>
      <dd>{conMayuscula(formatearDia(fecha, hoy))}</dd>
      <dt className="flex items-center gap-2 font-bold">
        <Users aria-hidden className="size-5 shrink-0" />
        Lugares:
      </dt>
      <dd>{cantidadDeLugares(lugares)}</dd>
    </dl>
  );
}

/** Qué pasa con el pedido, contado para el turista. */
function explicacion(reserva: ReservaDto, paso: boolean): string {
  const prestador = primerNombre(reserva.nombrePrestador);
  switch (reserva.estado) {
    case "Confirmada":
      return paso
        ? "Tu lugar estuvo confirmado. ¡Ojalá lo hayas disfrutado!"
        : `¡Listo! ${prestador} confirmó tu lugar. Escribile para coordinar los detalles.`;
    case "Rechazada":
      return paso
        ? `${prestador} no pudo recibirte ese día.`
        : `${prestador} no puede recibirte ese día. Si querés, elegí otro día del mismo servicio.`;
    default:
      return paso
        ? `${prestador} no llegó a responder este pedido antes de ese día.`
        : `${prestador} todavía no respondió. Cuando confirme tu lugar, acá vas a ver el botón para escribirle por WhatsApp.`;
  }
}

interface TarjetaReservaProps {
  reserva: ReservaDto;
  /** "AAAA-MM-DD" de hoy: si el día ya pasó, la tarjeta no ofrece nada para hacer. */
  hoy: string;
}

/** Una reserva del turista: qué pidió, en qué estado está y qué puede hacer ahora. */
export function TarjetaReserva({ reserva, hoy }: TarjetaReservaProps) {
  const paso = reserva.fecha < hoy;
  const idTitulo = `mi-reserva-${reserva.id}`;

  return (
    <li>
      <article
        aria-labelledby={idTitulo}
        className="flex h-full flex-col gap-5 rounded-3xl border-2 border-border bg-card p-5 sm:p-7"
      >
        <EtiquetaEstado estado={reserva.estado} paso={paso} vista="turista" />

        <div className="flex flex-col gap-2">
          <h3 id={idTitulo} className="text-2xl leading-snug font-bold break-words">
            {/* El título lleva al servicio: para mirarlo de nuevo o pedir otro día. */}
            <Link
              href={urlServicio(reserva.servicioId)}
              className="rounded-sm underline decoration-fucsia decoration-2 underline-offset-4"
            >
              {reserva.tituloServicio}
            </Link>
          </h3>
          <p className="flex items-start gap-2 text-lg text-muted-foreground">
            <Store aria-hidden className="mt-0.5 size-5 shrink-0" />
            <span className="break-words">
              Lo ofrece <strong className="text-foreground">{reserva.nombrePrestador}</strong>
            </span>
          </p>
        </div>

        <DatosReserva fecha={reserva.fecha} lugares={reserva.cantidadLugares} hoy={hoy} />

        <p className="rounded-xl bg-muted p-4 text-lg leading-normal">{explicacion(reserva, paso)}</p>

        {!paso && reserva.estado === "Confirmada" && (
          <div className="mt-auto">
            <BotonWhatsapp url={reserva.whatsappUrl} nombre={reserva.nombrePrestador} />
          </div>
        )}
        {!paso && reserva.estado === "Rechazada" && (
          <Link
            href={urlServicio(reserva.servicioId)}
            className={cn(buttonVariants({ variant: "outline", size: "lg" }), "mt-auto self-start max-sm:w-full")}
          >
            <CalendarSearch aria-hidden />
            Elegir otro día
          </Link>
        )}
      </article>
    </li>
  );
}
