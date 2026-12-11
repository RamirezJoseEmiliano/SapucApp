import { CircleCheck, Plus, Store } from "lucide-react";
import { io } from "next/cache";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AvisoSinConexion, SoloPrestadores } from "@/components/cuenta/avisos";
import { buttonVariants } from "@/components/ui/button";
import { hoyEnArgentina } from "@/lib/fechas";
import { RUTA_INGRESAR, RUTA_MIS_SERVICIOS, RUTA_PUBLICAR_SERVICIO } from "@/lib/rutas";
import { leerToken } from "@/lib/sesion";
import { obtenerUsuarioActual } from "@/lib/usuario-actual";
import { cn } from "@/lib/utils";
import { listarMisServicios } from "@/services/servicios";

import { TarjetaMiServicio } from "./tarjeta-mi-servicio";

type ParametrosUrl = Record<string, string | string[] | undefined>;

/**
 * Los servicios del prestador logueado (GET /api/servicios/mios), en cualquier estado.
 * Lee la sesión y la URL (?publicado=ID después de publicar): se usa dentro de <Suspense>.
 */
export async function ListaMisServicios({ searchParams }: { searchParams: Promise<ParametrosUrl> }) {
  const usuario = await obtenerUsuarioActual();
  if (!usuario) return <AvisoSinConexion titulo="No pudimos cargar tus servicios" reintentar={RUTA_MIS_SERVICIOS} />;
  if (usuario.rol !== "Prestador") return <SoloPrestadores />;

  // obtenerUsuarioActual ya comprobó que hay sesión; esto es solo por las dudas.
  const token = await leerToken();
  if (!token) redirect(RUTA_INGRESAR);

  const [resultado, parametros] = await Promise.all([listarMisServicios(token), searchParams]);
  if (!resultado.ok) {
    const { status } = resultado.error;
    if (status === 401) redirect(`${RUTA_INGRESAR}?sesion=vencida`);
    if (status === 403) return <SoloPrestadores />;
    if (status !== 0) console.error(`[SapucApp] GET /api/servicios/mios respondió ${status}: ${resultado.error.mensaje}`);
    return <AvisoSinConexion titulo="No pudimos cargar tus servicios" reintentar={RUTA_MIS_SERVICIOS} />;
  }

  // Leemos el reloj (para saber qué fechas ya pasaron) recién acá: io() le avisa a Next que esta parte
  // se arma en cada visita y no se guarda armada de antemano.
  await io();
  const hoy = hoyEnArgentina();

  const servicios = resultado.datos;
  const idPublicado = Array.isArray(parametros.publicado) ? parametros.publicado[0] : parametros.publicado;
  const recienPublicado = servicios.find((servicio) => String(servicio.id) === idPublicado);

  return (
    <>
      {recienPublicado && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border-2 border-exito/40 bg-exito-suave p-5 text-exito"
        >
          <CircleCheck aria-hidden className="mt-0.5 size-7 shrink-0" />
          <div>
            <p className="text-xl font-bold break-words">¡Sapucay! Publicaste «{recienPublicado.titulo}».</p>
            <p className="text-lg">
              Ahora el equipo de SapucApp lo revisa. Cuando lo apruebe, va a aparecer en el catálogo.
            </p>
          </div>
        </div>
      )}

      {servicios.length === 0 ? (
        <section
          aria-labelledby="sin-servicios"
          className="flex flex-col items-start gap-4 rounded-3xl border-2 border-dashed border-input bg-card p-6 sm:p-10"
        >
          <span aria-hidden className="grid size-16 place-items-center rounded-2xl bg-sol text-noche">
            <Store className="size-8" />
          </span>
          <h2 id="sin-servicios" className="font-display text-3xl font-semibold">
            Todavía no publicaste ningún servicio
          </h2>
          <p className="max-w-[40rem] text-xl leading-normal text-pretty">
            Contá qué ofrecés (una peña, un alojamiento, un traslado o un recorrido guiado) y en qué días hay lugar.
            Son 5 pasos cortos.
          </p>
          <Link href={RUTA_PUBLICAR_SERVICIO} className={cn(buttonVariants({ size: "xl" }), "mt-2 max-sm:w-full")}>
            <Plus aria-hidden />
            Publicar mi primer servicio
          </Link>
        </section>
      ) : (
        <>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xl">
              {servicios.length === 1 ? "Publicaste 1 servicio." : `Publicaste ${servicios.length} servicios.`}
            </p>
            <Link href={RUTA_PUBLICAR_SERVICIO} className={cn(buttonVariants({ size: "xl" }), "max-sm:w-full")}>
              <Plus aria-hidden />
              Publicar otro servicio
            </Link>
          </div>
          {/* Del más nuevo al más viejo, como los manda la API. */}
          <ul className="grid gap-6 lg:grid-cols-2">
            {servicios.map((servicio) => (
              <TarjetaMiServicio key={servicio.id} servicio={servicio} hoy={hoy} />
            ))}
          </ul>
        </>
      )}
    </>
  );
}

/** Mientras llegan los servicios: una tarjeta con el mismo alto aproximado, para que nada salte. */
export function ListaMisServiciosCargando() {
  return (
    <div
      aria-busy="true"
      className="flex min-h-72 items-center gap-3 rounded-3xl border-2 border-border bg-card p-6 text-xl sm:p-10"
    >
      <span
        aria-hidden
        className="size-6 animate-spin rounded-full border-3 border-input/40 border-t-noche motion-reduce:animate-none"
      />
      <span role="status">Cargando tus servicios…</span>
    </div>
  );
}
