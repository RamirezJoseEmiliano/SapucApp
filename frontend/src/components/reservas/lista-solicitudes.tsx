import { CircleCheck, ClipboardList, Inbox, Info } from "lucide-react";
import { io } from "next/cache";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AvisoSinConexion, SoloPrestadores } from "@/components/cuenta/avisos";
import { buttonVariants } from "@/components/ui/button";
import type { ParametrosUrl } from "@/lib/catalogo";
import { formatearDia, hoyEnArgentina } from "@/lib/fechas";
import { cantidadDeLugares, leerIdReserva, primerNombre } from "@/lib/reservas";
import { RUTA_INGRESAR, RUTA_MIS_SERVICIOS, RUTA_SOLICITUDES } from "@/lib/rutas";
import { leerToken } from "@/lib/sesion";
import { obtenerUsuarioActual } from "@/lib/usuario-actual";
import { cn } from "@/lib/utils";
import { listarSolicitudesRecibidas } from "@/services/reservas";
import { listarMisServicios } from "@/services/servicios";
import type { ReservaDto } from "@/types/reservas";
import type { DisponibilidadDto } from "@/types/servicios";

import { BotonWhatsapp } from "./boton-whatsapp";
import { TarjetaSolicitud } from "./tarjeta-solicitud";

const TITULO_ERROR = "No pudimos cargar los pedidos";

/** Para quien entra con una cuenta que no es de prestador. */
function SoloPrestadoresPedidos() {
  return (
    <SoloPrestadores>
      Ver y responder pedidos de reserva es para las cuentas de prestador: las de quienes ofrecen peñas, alojamientos,
      traslados o recorridos guiados.
    </SoloPrestadores>
  );
}

/**
 * Los pedidos de reserva que recibió el prestador logueado (GET /api/reservas/recibidas), en tres grupos:
 * los que esperan respuesta, los confirmados que vienen y los anteriores (rechazados o de días que ya pasaron).
 * Lee la sesión y la URL (?respondida=ID después de responder uno): va dentro de <Suspense>.
 */
export async function ListaSolicitudes({ searchParams }: { searchParams: Promise<ParametrosUrl> }) {
  const usuario = await obtenerUsuarioActual();
  if (!usuario) return <AvisoSinConexion titulo={TITULO_ERROR} reintentar={RUTA_SOLICITUDES} />;
  if (usuario.rol !== "Prestador") return <SoloPrestadoresPedidos />;

  // obtenerUsuarioActual ya comprobó que hay sesión; esto es solo por las dudas.
  const token = await leerToken();
  if (!token) redirect(RUTA_INGRESAR);

  // Los pedidos y, al mismo tiempo, los servicios del prestador: de ahí sale cuántos lugares quedan cada día.
  const [resultado, servicios, parametros] = await Promise.all([
    listarSolicitudesRecibidas(token),
    listarMisServicios(token),
    searchParams,
  ]);
  if (!resultado.ok) {
    const { status, mensaje } = resultado.error;
    if (status === 401) {
      redirect(`${RUTA_INGRESAR}?${new URLSearchParams({ sesion: "vencida", volver: RUTA_SOLICITUDES })}`);
    }
    if (status === 403) return <SoloPrestadoresPedidos />;
    if (status !== 0) console.error(`[SapucApp] GET /api/reservas/recibidas respondió ${status}: ${mensaje}`);
    return <AvisoSinConexion titulo={TITULO_ERROR} reintentar={RUTA_SOLICITUDES} />;
  }

  // Leemos el reloj (para separar los días que ya pasaron) recién acá: io() le avisa a Next que esta parte se arma
  // en cada visita y no se guarda armada de antemano.
  await io();
  const hoy = hoyEnArgentina();

  // Los lugares de cada día de cada servicio, por "servicio|día" (por ejemplo, "3|2027-01-09").
  // Si «Mis servicios» no respondió, las tarjetas no muestran los lugares (igual la API controla al confirmar).
  const lugares = new Map<string, DisponibilidadDto>();
  if (servicios.ok) {
    for (const servicio of servicios.datos) {
      for (const disponibilidad of servicio.disponibilidades) {
        lugares.set(`${servicio.id}|${disponibilidad.fecha}`, disponibilidad);
      }
    }
  }
  const lugaresDe = (reserva: ReservaDto) => lugares.get(`${reserva.servicioId}|${reserva.fecha}`);

  const reservas = resultado.datos;
  // La API los manda por día (el más cercano primero) y, el mismo día, por orden de llegada.
  const paraResponder = reservas.filter((reserva) => reserva.estado === "Pendiente" && reserva.fecha >= hoy);
  const confirmadas = reservas.filter((reserva) => reserva.estado === "Confirmada" && reserva.fecha >= hoy);
  // Los rechazados y los de días que ya pasaron: el más reciente primero.
  const anteriores = reservas
    .filter((reserva) => reserva.estado === "Rechazada" || reserva.fecha < hoy)
    .sort((a, b) => b.fecha.localeCompare(a.fecha));

  const idRespondida = leerIdReserva(parametros.respondida);
  const respondida = reservas.find((reserva) => reserva.id === idRespondida);

  if (reservas.length === 0) {
    return (
      <section
        aria-labelledby="solicitudes-vacias"
        className="flex flex-col items-start gap-4 rounded-3xl border-2 border-dashed border-input bg-card p-6 sm:p-10"
      >
        <span aria-hidden className="grid size-16 place-items-center rounded-2xl bg-sol text-noche">
          <Inbox className="size-8" />
        </span>
        <h2 id="solicitudes-vacias" className="font-display text-3xl font-semibold">
          Todavía no recibiste pedidos de reserva
        </h2>
        <p className="max-w-[40rem] text-xl leading-normal text-pretty">
          Cuando alguien pida lugar en uno de tus servicios, el pedido va a aparecer acá para que lo confirmes o lo
          rechaces.
        </p>
        <Link href={RUTA_MIS_SERVICIOS} className={cn(buttonVariants({ size: "xl" }), "mt-2 max-sm:w-full")}>
          <ClipboardList aria-hidden />
          Ver mis servicios
        </Link>
      </section>
    );
  }

  return (
    <>
      {respondida && <AvisoRespondida reserva={respondida} hoy={hoy} />}

      <section aria-labelledby="solicitudes-para-responder" className="flex flex-col gap-4">
        <h2 id="solicitudes-para-responder" className="font-display text-3xl font-semibold">
          Para responder
        </h2>
        {paraResponder.length === 0 ? (
          <p className="flex items-start gap-3 rounded-2xl bg-exito-suave p-5 text-xl leading-normal text-exito">
            <CircleCheck aria-hidden className="mt-0.5 size-7 shrink-0" />
            <span>No tenés pedidos para responder. ¡Estás al día!</span>
          </p>
        ) : (
          <>
            <p className="text-xl leading-normal">
              {paraResponder.length === 1
                ? "Tenés 1 pedido esperando tu respuesta."
                : `Tenés ${paraResponder.length} pedidos esperando tu respuesta.`}{" "}
              Primero, los de los días más cercanos.
            </p>
            <ul className="grid gap-6 lg:grid-cols-2">
              {paraResponder.map((reserva) => (
                <TarjetaSolicitud key={reserva.id} reserva={reserva} hoy={hoy} disponibilidad={lugaresDe(reserva)} />
              ))}
            </ul>
          </>
        )}
      </section>

      {confirmadas.length > 0 && (
        <section aria-labelledby="solicitudes-confirmadas" className="mt-4 flex flex-col gap-4">
          <h2 id="solicitudes-confirmadas" className="font-display text-3xl font-semibold">
            Confirmadas
          </h2>
          <ul className="grid gap-6 lg:grid-cols-2">
            {confirmadas.map((reserva) => (
              <TarjetaSolicitud key={reserva.id} reserva={reserva} hoy={hoy} />
            ))}
          </ul>
        </section>
      )}

      {anteriores.length > 0 && (
        <section aria-labelledby="solicitudes-anteriores" className="mt-4 flex flex-col gap-4">
          <div>
            <h2 id="solicitudes-anteriores" className="font-display text-3xl font-semibold">
              Anteriores
            </h2>
            <p className="mt-2 text-xl leading-normal text-muted-foreground">
              Los pedidos que rechazaste y los de días que ya pasaron.
            </p>
          </div>
          <ul className="grid gap-6 lg:grid-cols-2">
            {anteriores.map((reserva) => (
              <TarjetaSolicitud key={reserva.id} reserva={reserva} hoy={hoy} />
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

/** El aviso de arriba después de responder un pedido: cómo quedó y, si lo confirmó, el botón de WhatsApp. */
function AvisoRespondida({ reserva, hoy }: { reserva: ReservaDto; hoy: string }) {
  const turista = primerNombre(reserva.nombreTurista);
  const detalle = `${cantidadDeLugares(reserva.cantidadLugares)} para el ${formatearDia(reserva.fecha, hoy)} en «${reserva.tituloServicio}».`;

  if (reserva.estado === "Confirmada") {
    return (
      <div
        role="status"
        className="flex items-start gap-3 rounded-2xl border-2 border-exito/40 bg-exito-suave p-5 text-exito"
      >
        <CircleCheck aria-hidden className="mt-0.5 size-7 shrink-0" />
        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-col gap-1">
            <p className="text-xl font-bold break-words">¡Sapucay! Confirmaste el pedido de {reserva.nombreTurista}.</p>
            <p className="text-lg break-words">
              {detalle} Escribile a {turista} para coordinar los detalles.
            </p>
          </div>
          <BotonWhatsapp url={reserva.whatsappUrl} nombre={reserva.nombreTurista} />
        </div>
      </div>
    );
  }

  if (reserva.estado === "Rechazada") {
    return (
      <div role="status" className="flex items-start gap-3 rounded-2xl border-2 border-sol bg-nacar p-5">
        <Info aria-hidden className="mt-0.5 size-7 shrink-0" />
        <div className="flex min-w-0 flex-col gap-1">
          <p className="text-xl font-bold break-words">Rechazaste el pedido de {reserva.nombreTurista}.</p>
          <p className="text-lg break-words">
            {detalle} {turista} lo va a ver en «Mis reservas» y va a poder elegir otro día.
          </p>
        </div>
      </div>
    );
  }

  return null;
}
