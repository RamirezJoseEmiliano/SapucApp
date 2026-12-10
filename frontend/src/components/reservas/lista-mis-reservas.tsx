import { CalendarCheck, CircleCheck, Search } from "lucide-react";
import { io } from "next/cache";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AvisoSinConexion, SoloTuristas } from "@/components/cuenta/avisos";
import { buttonVariants } from "@/components/ui/button";
import type { ParametrosUrl } from "@/lib/catalogo";
import { formatearDia, hoyEnArgentina } from "@/lib/fechas";
import { cantidadDeLugares, leerIdReserva, primerNombre, separarPorFecha } from "@/lib/reservas";
import { RUTA_INGRESAR, RUTA_MIS_RESERVAS, RUTA_SERVICIOS } from "@/lib/rutas";
import { leerToken } from "@/lib/sesion";
import { obtenerUsuarioActual } from "@/lib/usuario-actual";
import { cn } from "@/lib/utils";
import { listarMisReservas } from "@/services/reservas";
import type { ReservaDto } from "@/types/reservas";

import { TarjetaReserva } from "./tarjeta-reserva";

const TITULO_ERROR = "No pudimos cargar tus reservas";

/**
 * Las reservas del turista logueado (GET /api/reservas/mias): las próximas primero (la más cercana arriba) y
 * después las que ya pasaron. Lee la sesión y la URL (?reservada=ID después de pedir una): va dentro de <Suspense>.
 */
export async function ListaMisReservas({ searchParams }: { searchParams: Promise<ParametrosUrl> }) {
  const usuario = await obtenerUsuarioActual();
  if (!usuario) return <AvisoSinConexion titulo={TITULO_ERROR} reintentar={RUTA_MIS_RESERVAS} />;
  if (usuario.rol !== "Turista") return <SoloTuristas />;

  // obtenerUsuarioActual ya comprobó que hay sesión; esto es solo por las dudas.
  const token = await leerToken();
  if (!token) redirect(RUTA_INGRESAR);

  const [resultado, parametros] = await Promise.all([listarMisReservas(token), searchParams]);
  if (!resultado.ok) {
    const { status, mensaje } = resultado.error;
    if (status === 401) {
      redirect(`${RUTA_INGRESAR}?${new URLSearchParams({ sesion: "vencida", volver: RUTA_MIS_RESERVAS })}`);
    }
    if (status === 403) return <SoloTuristas />;
    if (status !== 0) console.error(`[SapucApp] GET /api/reservas/mias respondió ${status}: ${mensaje}`);
    return <AvisoSinConexion titulo={TITULO_ERROR} reintentar={RUTA_MIS_RESERVAS} />;
  }

  // Leemos el reloj (para separar las que ya pasaron) recién acá: io() le avisa a Next que esta parte se arma
  // en cada visita y no se guarda armada de antemano.
  await io();
  const hoy = hoyEnArgentina();

  const reservas = resultado.datos;
  const { proximas, pasadas } = separarPorFecha(reservas, hoy);
  // Recién pedida: el aviso de arriba solo tiene sentido mientras espera la respuesta.
  const idPedida = leerIdReserva(parametros.reservada);
  const recienPedida = reservas.find((reserva) => reserva.id === idPedida && reserva.estado === "Pendiente");

  if (reservas.length === 0) {
    return (
      <section
        aria-labelledby="sin-reservas"
        className="flex flex-col items-start gap-4 rounded-3xl border-2 border-dashed border-input bg-card p-6 sm:p-10"
      >
        <span aria-hidden className="grid size-16 place-items-center rounded-2xl bg-sol text-noche">
          <CalendarCheck className="size-8" />
        </span>
        <h2 id="sin-reservas" className="font-display text-3xl font-semibold">
          Todavía no pediste ninguna reserva
        </h2>
        <p className="max-w-[40rem] text-xl leading-normal text-pretty">
          Buscá una peña, un alojamiento, un traslado o un recorrido guiado, elegí el día y pedí tu lugar.
        </p>
        <BotonBuscar className="mt-2" />
      </section>
    );
  }

  return (
    <>
      {recienPedida && <AvisoPedida reserva={recienPedida} hoy={hoy} />}

      <section aria-labelledby="reservas-proximas" className="flex flex-col gap-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 id="reservas-proximas" className="font-display text-3xl font-semibold">
            Próximas
          </h2>
          <BotonBuscar texto="Buscar más servicios" />
        </div>
        {proximas.length === 0 ? (
          <p className="rounded-2xl bg-muted p-5 text-xl leading-normal">No tenés reservas para los próximos días.</p>
        ) : (
          <ul className="grid gap-6 lg:grid-cols-2">
            {proximas.map((reserva) => (
              <TarjetaReserva key={reserva.id} reserva={reserva} hoy={hoy} />
            ))}
          </ul>
        )}
      </section>

      {pasadas.length > 0 && (
        <section aria-labelledby="reservas-pasadas" className="mt-4 flex flex-col gap-4">
          <h2 id="reservas-pasadas" className="font-display text-3xl font-semibold">
            Ya pasaron
          </h2>
          <ul className="grid gap-6 lg:grid-cols-2">
            {pasadas.map((reserva) => (
              <TarjetaReserva key={reserva.id} reserva={reserva} hoy={hoy} />
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

/** «¡Sapucay! Pediste 2 lugares…»: aparece arriba al llegar recién de pedir una reserva. */
function AvisoPedida({ reserva, hoy }: { reserva: ReservaDto; hoy: string }) {
  return (
    <div
      role="status"
      className="flex items-start gap-3 rounded-2xl border-2 border-exito/40 bg-exito-suave p-5 text-exito"
    >
      <CircleCheck aria-hidden className="mt-0.5 size-7 shrink-0" />
      <div className="flex min-w-0 flex-col gap-1">
        <p className="text-xl font-bold break-words">
          ¡Sapucay! Pediste {cantidadDeLugares(reserva.cantidadLugares)} en «{reserva.tituloServicio}» para el{" "}
          {formatearDia(reserva.fecha, hoy)}.
        </p>
        <p className="text-lg">
          Ahora {primerNombre(reserva.nombrePrestador)} tiene que confirmarlo. Cuando lo confirme, acá vas a ver el
          botón para escribirle por WhatsApp.
        </p>
      </div>
    </div>
  );
}

function BotonBuscar({ texto = "Buscar servicios", className }: { texto?: string; className?: string }) {
  return (
    <Link href={RUTA_SERVICIOS} className={cn(buttonVariants({ size: "xl" }), "max-sm:w-full", className)}>
      <Search aria-hidden />
      {texto}
    </Link>
  );
}
