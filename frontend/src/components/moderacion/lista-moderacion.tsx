import { CircleCheck, ClipboardCheck, Info, Search } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AvisoSinConexion } from "@/components/cuenta/avisos";
import { buttonVariants } from "@/components/ui/button";
import { leerIdServicio, type ParametrosUrl } from "@/lib/catalogo";
import { primerNombre } from "@/lib/reservas";
import { RUTA_INGRESAR, RUTA_INICIO, RUTA_MODERACION, RUTA_SERVICIOS } from "@/lib/rutas";
import { leerToken } from "@/lib/sesion";
import { obtenerUsuarioActual } from "@/lib/usuario-actual";
import { cn } from "@/lib/utils";
import { listarPendientes, obtenerServicioConToken } from "@/services/servicios";
import type { ServicioDto } from "@/types/servicios";

import { TarjetaModeracion } from "./tarjeta-moderacion";

const TITULO_ERROR = "No pudimos cargar las publicaciones";

/**
 * Las publicaciones que esperan revisión (GET /api/servicios/pendientes), de la más vieja a la más nueva.
 * Es solo para el administrador: el rol sale de obtenerUsuarioActual() y cualquier otra cuenta va a su inicio.
 * Lee la sesión y la URL (?moderado=ID después de aprobar o rechazar una): va dentro de <Suspense>.
 */
export async function ListaModeracion({ searchParams }: { searchParams: Promise<ParametrosUrl> }) {
  const usuario = await obtenerUsuarioActual();
  if (!usuario) return <AvisoSinConexion titulo={TITULO_ERROR} reintentar={RUTA_MODERACION} />;
  if (usuario.rol !== "Administrador") redirect(RUTA_INICIO);

  // obtenerUsuarioActual ya comprobó que hay sesión; esto es solo por las dudas.
  const token = await leerToken();
  if (!token) redirect(RUTA_INGRESAR);

  // La que se acaba de revisar ya no está entre las pendientes: la pedimos aparte (al mismo tiempo que la lista)
  // para contar cómo quedó. Si en la dirección viene repetido (?moderado=1&moderado=2), usamos el primero.
  const parametros = await searchParams;
  const moderado = Array.isArray(parametros.moderado) ? parametros.moderado[0] : parametros.moderado;
  const idModerado = moderado === undefined ? null : leerIdServicio(moderado);
  const [resultado, recienModerado] = await Promise.all([
    listarPendientes(token),
    idModerado === null ? null : obtenerServicioConToken(token, idModerado),
  ]);

  if (!resultado.ok) {
    const { status, mensaje } = resultado.error;
    if (status === 401) {
      redirect(`${RUTA_INGRESAR}?${new URLSearchParams({ sesion: "vencida", volver: RUTA_MODERACION })}`);
    }
    // La API tampoco la reconoce como cuenta de administrador.
    if (status === 403) redirect(RUTA_INICIO);
    if (status !== 0) console.error(`[SapucApp] GET /api/servicios/pendientes respondió ${status}: ${mensaje}`);
    return <AvisoSinConexion titulo={TITULO_ERROR} reintentar={RUTA_MODERACION} />;
  }

  const pendientes = resultado.datos;
  const aviso = recienModerado?.ok ? <AvisoModerado servicio={recienModerado.datos} /> : null;

  if (pendientes.length === 0) {
    return (
      <>
        {aviso}
        <section
          aria-labelledby="moderacion-vacia"
          className="flex flex-col items-start gap-4 rounded-3xl border-2 border-dashed border-input bg-card p-6 sm:p-10"
        >
          <span aria-hidden className="grid size-16 place-items-center rounded-2xl bg-sol text-noche">
            <ClipboardCheck className="size-8" />
          </span>
          <h2 id="moderacion-vacia" className="font-display text-3xl font-semibold">
            No hay publicaciones para revisar
          </h2>
          <p className="max-w-[40rem] text-xl leading-normal text-pretty">
            Cuando un prestador publique un servicio nuevo, va a aparecer acá para que lo apruebes o lo rechaces.
          </p>
          <Link href={RUTA_SERVICIOS} className={cn(buttonVariants({ size: "xl" }), "mt-2 max-sm:w-full")}>
            <Search aria-hidden />
            Ver el catálogo
          </Link>
        </section>
      </>
    );
  }

  return (
    <>
      {aviso}
      <p className="text-xl leading-normal">
        {pendientes.length === 1
          ? "Hay 1 publicación esperando tu revisión."
          : `Hay ${pendientes.length} publicaciones esperando tu revisión.`}{" "}
        Primero, las más antiguas.
      </p>
      {/* Del más viejo al más nuevo, como los manda la API. */}
      <ul className="grid gap-6 lg:grid-cols-2">
        {pendientes.map((servicio) => (
          <TarjetaModeracion key={servicio.id} servicio={servicio} />
        ))}
      </ul>
    </>
  );
}

/** El aviso de arriba después de aprobar o rechazar una publicación: cómo quedó y qué pasa ahora. */
function AvisoModerado({ servicio }: { servicio: ServicioDto }) {
  const prestador = primerNombre(servicio.nombrePrestador);

  if (servicio.estadoModeracion === "Aprobado") {
    return (
      <div
        role="status"
        className="flex items-start gap-3 rounded-2xl border-2 border-exito/40 bg-exito-suave p-5 text-exito"
      >
        <CircleCheck aria-hidden className="mt-0.5 size-7 shrink-0" />
        <div className="flex min-w-0 flex-col gap-1">
          <p className="text-xl font-bold break-words">¡Sapucay! Aprobaste la publicación «{servicio.titulo}».</p>
          <p className="text-lg break-words">Ya aparece en el catálogo: los turistas la pueden ver y pedir su lugar.</p>
        </div>
      </div>
    );
  }

  if (servicio.estadoModeracion === "Rechazado") {
    return (
      <div role="status" className="flex items-start gap-3 rounded-2xl border-2 border-sol bg-nacar p-5">
        <Info aria-hidden className="mt-0.5 size-7 shrink-0" />
        <div className="flex min-w-0 flex-col gap-1">
          <p className="text-xl font-bold break-words">Rechazaste la publicación «{servicio.titulo}».</p>
          <p className="text-lg break-words">
            No va a aparecer en el catálogo. {prestador} la va a ver como «No aprobado» en «Mis servicios».
          </p>
        </div>
      </div>
    );
  }

  return null; // sigue pendiente: no hay nada que avisar
}
