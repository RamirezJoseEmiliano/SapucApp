import { CircleAlert, Users } from "lucide-react";

import { cantidadDeLugares, primerNombre } from "@/lib/reservas";
import { cn } from "@/lib/utils";
import type { ReservaDto } from "@/types/reservas";
import type { DisponibilidadDto } from "@/types/servicios";

import { BotonWhatsapp } from "./boton-whatsapp";
import { BotonesRespuesta } from "./botones-respuesta";
import { EtiquetaEstado } from "./etiqueta-estado";
import { DatosReserva } from "./tarjeta-reserva";

interface TarjetaSolicitudProps {
  reserva: ReservaDto;
  /** "AAAA-MM-DD" de hoy: si el día ya pasó, la tarjeta no ofrece nada para hacer. */
  hoy: string;
  /** Los lugares de ese servicio ese día (salen de «Mis servicios»). undefined si no los pudimos saber. */
  disponibilidad?: DisponibilidadDto;
}

/** Un pedido de reserva que recibió el prestador: quién, qué servicio, qué día, cuántos lugares y qué hacer. */
export function TarjetaSolicitud({ reserva, hoy, disponibilidad }: TarjetaSolicitudProps) {
  const paso = reserva.fecha < hoy;
  const turista = primerNombre(reserva.nombreTurista);
  const paraResponder = reserva.estado === "Pendiente" && !paso;
  // Si no sabemos cuántos lugares quedan, dejamos confirmar: igual la API controla que alcancen.
  const alcanzan = disponibilidad === undefined || reserva.cantidadLugares <= disponibilidad.cuposDisponibles;
  const idTitulo = `solicitud-${reserva.id}`;

  return (
    <li>
      <article
        aria-labelledby={idTitulo}
        className={cn(
          "flex h-full flex-col gap-5 rounded-3xl border-2 bg-card p-5 sm:p-7",
          // Los que esperan respuesta, con el borde más marcado.
          paraResponder ? "border-noche" : "border-border",
        )}
      >
        <EtiquetaEstado estado={reserva.estado} paso={paso} vista="prestador" />

        <h3 id={idTitulo} className="text-2xl leading-snug font-bold break-words">
          Pedido de {reserva.nombreTurista}
        </h3>

        <DatosReserva servicio={reserva.tituloServicio} fecha={reserva.fecha} lugares={reserva.cantidadLugares} hoy={hoy} />

        {paraResponder ? (
          <div className="mt-auto flex flex-col gap-4">
            {disponibilidad && (
              <LugaresDelDia pedidos={reserva.cantidadLugares} disponibilidad={disponibilidad} turista={turista} />
            )}
            <BotonesRespuesta reservaId={reserva.id} nombre={turista} puedeConfirmar={alcanzan} />
          </div>
        ) : (
          <>
            <p className="rounded-xl bg-muted p-4 text-lg leading-normal">{explicacion(reserva, paso, turista)}</p>
            {!paso && reserva.estado === "Confirmada" && (
              <div className="mt-auto">
                <BotonWhatsapp url={reserva.whatsappUrl} nombre={reserva.nombreTurista} />
              </div>
            )}
          </>
        )}
      </article>
    </li>
  );
}

/** Qué pasó con un pedido que ya no espera respuesta, contado para el prestador. */
function explicacion(reserva: ReservaDto, paso: boolean, turista: string): string {
  if (reserva.estado === "Confirmada") {
    return paso ? "Confirmaste este pedido." : `Confirmaste este pedido. Escribile a ${turista} para coordinar los detalles.`;
  }
  if (reserva.estado === "Rechazada") return "Rechazaste este pedido.";
  return "Este pedido quedó sin responder.";
}

interface LugaresDelDiaProps {
  /** Cuántos lugares pide. */
  pedidos: number;
  disponibilidad: DisponibilidadDto;
  turista: string;
}

/**
 * Cuántos lugares le quedan ese día y cuántos le quedarían si confirma (la cuenta hecha, para no tener que hacerla).
 * Si no alcanzan, lo avisa: el botón «Confirmar» no aparece.
 */
function LugaresDelDia({ pedidos, disponibilidad, turista }: LugaresDelDiaProps) {
  const libres = disponibilidad.cuposDisponibles;

  if (pedidos > libres) {
    return (
      <p className="flex items-start gap-3 rounded-xl border-2 border-destructive bg-error-suave p-4 text-lg leading-normal">
        <CircleAlert aria-hidden className="mt-0.5 size-6 shrink-0 text-destructive" />
        <span>
          <strong>No alcanzan los lugares para confirmarlo:</strong> ese día{" "}
          {libres <= 0 ? "ya no te quedan lugares libres" : `te ${quedan(libres)}`} y {turista} pide{" "}
          {cantidadDeLugares(pedidos)}. Si no podés hacerle lugar, rechazá el pedido para que pueda elegir otro día.
        </span>
      </p>
    );
  }

  const despues = libres - pedidos;
  return (
    <p className="flex items-start gap-3 rounded-xl bg-muted p-4 text-lg leading-normal">
      <Users aria-hidden className="mt-0.5 size-6 shrink-0" />
      <span>
        Ese día te {quedan(libres)} de {disponibilidad.cupoTotal}.{" "}
        {despues === 0 ? "Si lo confirmás, ese día se completa." : `Si lo confirmás, te van a quedar ${despues}.`}
      </span>
    </p>
  );
}

/** "queda 1 lugar libre" · "quedan 12 lugares libres". */
function quedan(libres: number): string {
  return libres === 1 ? "queda 1 lugar libre" : `quedan ${libres} lugares libres`;
}
