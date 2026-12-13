import { Info, List, SearchX, X } from "lucide-react";
import { io } from "next/cache";
import Link from "next/link";

import { AvisoSinConexion } from "@/components/cuenta/avisos";
import { MapaServicios } from "@/components/mapa/mapa-servicios";
import { buttonVariants } from "@/components/ui/button";
import {
  consultaDeFiltros,
  hayFiltros,
  leerFiltros,
  resumirFiltros,
  urlCatalogo,
  urlMapa,
  type ParametrosUrl,
} from "@/lib/catalogo";
import { formatearDia, hoyEnArgentina } from "@/lib/fechas";
import { ALTO_MAPA, serviciosDelMapa } from "@/lib/mapa";
import { cn } from "@/lib/utils";
import { listarServicios } from "@/services/servicios";
import type { FiltrosCatalogo } from "@/types/servicios";

/**
 * Los servicios del catálogo en el mapa: el mismo pedido que la lista (GET /api/servicios con los filtros de la
 * URL), así el mapa muestra exactamente lo mismo. Lee la URL y llama a la API, así que se usa dentro de <Suspense>.
 */
export async function ResultadosMapa({ searchParams }: { searchParams: Promise<ParametrosUrl> }) {
  const pedidos = leerFiltros(await searchParams);

  // Leemos el reloj (para saber qué fechas ya pasaron) recién acá: io() le avisa a Next que esta parte
  // se arma en cada visita y no se guarda armada de antemano.
  await io();
  const hoy = hoyEnArgentina();

  // Igual que en la lista: un día que ya pasó no sirve para ir. Lo sacamos de la búsqueda y avisamos.
  const fechaPasada = pedidos.fecha && pedidos.fecha < hoy ? pedidos.fecha : undefined;
  const filtros: FiltrosCatalogo = fechaPasada ? { ...pedidos, fecha: undefined } : pedidos;
  const consulta = consultaDeFiltros(filtros);

  const resultado = await listarServicios(filtros);
  if (!resultado.ok) {
    const { status, mensaje } = resultado.error;
    // El detalle técnico queda en la consola del servidor; a la persona le hablamos en simple.
    if (status !== 0) console.error(`[SapucApp] GET /api/servicios${consulta} respondió ${status}: ${mensaje}`);
    return <AvisoSinConexion titulo="No pudimos cargar el mapa" reintentar={urlMapa(filtros)} />;
  }

  const cantidad = resultado.datos.length;
  const { enMapa, sinUbicacion } = serviciosDelMapa(resultado.datos, filtros);
  // Un id por búsqueda, como en la lista: Next deja guardadas las últimas búsquedas y no se tienen que mezclar.
  const idTitulo = `mapa-${consulta.slice(1).replace(/\W+/g, "-") || "todos"}`;

  return (
    <section aria-labelledby={idTitulo} className="flex flex-col gap-6">
      {fechaPasada && (
        <p className="flex items-start gap-3 rounded-2xl border-2 border-sol bg-nacar p-4 text-lg">
          <Info aria-hidden className="mt-0.5 size-6 shrink-0" />
          <span>
            <strong>El {formatearDia(fechaPasada, hoy)} ya pasó.</strong> Te mostramos todas las fechas que vienen.
          </span>
        </p>
      )}

      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        {/* role="status": el lector de pantalla lee cuántos servicios encontramos. */}
        <div role="status" className="flex flex-col gap-1">
          <h2 id={idTitulo} className="font-display text-3xl leading-tight font-semibold">
            {cantidad === 0
              ? "No encontramos servicios"
              : `Encontramos ${cantidad} ${cantidad === 1 ? "servicio" : "servicios"}`}
          </h2>
          <p className="text-xl text-pretty text-muted-foreground">
            {hayFiltros(filtros) ? `Buscaste: ${resumirFiltros(filtros, hoy)}.` : "Todos los servicios publicados."}
          </p>
        </div>
        {cantidad > 0 && (
          <div className="flex flex-col gap-3 sm:flex-row lg:shrink-0">
            {/* La lista tiene el buscador arriba: desde ahí también se cambia la búsqueda. */}
            <Link
              href={urlCatalogo(filtros)}
              className={cn(buttonVariants({ variant: "outline", size: "lg" }), "max-sm:w-full")}
            >
              <List aria-hidden />
              Ver la lista
            </Link>
            {hayFiltros(filtros) && (
              <Link href={urlMapa()} className={cn(buttonVariants({ variant: "outline", size: "lg" }), "max-sm:w-full")}>
                <X aria-hidden />
                Ver todos en el mapa
              </Link>
            )}
          </div>
        )}
      </div>

      {sinUbicacion > 0 && (
        <p className="flex items-start gap-3 rounded-2xl border-2 border-sol bg-nacar p-4 text-lg">
          <Info aria-hidden className="mt-0.5 size-6 shrink-0" />
          <span>
            {sinUbicacion === 1
              ? "1 servicio no tiene la ubicación cargada, así que no aparece en el mapa: lo encontrás en la lista."
              : `${sinUbicacion} servicios no tienen la ubicación cargada, así que no aparecen en el mapa: los encontrás en la lista.`}
          </span>
        </p>
      )}

      {cantidad === 0 ? (
        <SinResultados filtros={filtros} />
      ) : (
        // key: si cambia la búsqueda, el mapa se arma de nuevo y se acomoda a los alfileres nuevos.
        enMapa.length > 0 && <MapaServicios key={consulta || "todos"} servicios={enMapa} />
      )}
    </section>
  );
}

/** Sin resultados: sin filtros, todavía no hay nada publicado; con filtros, cambiar la búsqueda o ver todo. */
function SinResultados({ filtros }: { filtros: FiltrosCatalogo }) {
  if (!hayFiltros(filtros)) {
    return (
      <div className="rounded-3xl border-2 border-dashed border-input bg-card p-6 text-xl sm:p-10">
        Todavía no hay servicios publicados. Volvé a mirar en unos días.
      </div>
    );
  }

  return (
    <div className="flex flex-col items-start gap-5 rounded-3xl border-2 border-dashed border-input bg-card p-6 sm:p-10">
      <span aria-hidden className="grid size-16 place-items-center rounded-2xl bg-durazno text-noche">
        <SearchX className="size-8" />
      </span>
      <p className="max-w-[40rem] text-xl leading-normal text-pretty">
        No hay servicios que cumplan con todo lo que elegiste. Probá cambiando algo de la búsqueda.
      </p>
      <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
        <Link
          href={urlCatalogo(filtros)}
          className={cn(buttonVariants({ variant: "outline", size: "lg" }), "max-sm:w-full")}
        >
          Cambiar la búsqueda
        </Link>
        <Link href={urlMapa()} className={cn(buttonVariants({ size: "lg" }), "max-sm:w-full")}>
          Ver todos en el mapa
        </Link>
      </div>
    </div>
  );
}

/** Mientras llegan los servicios: el aviso y el lugar del mapa, del mismo tamaño, para que nada salte. */
export function ResultadosMapaCargando() {
  return (
    <div aria-busy="true" className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <p role="status" className="flex min-h-[4.75rem] items-center gap-3 text-xl">
          <span
            aria-hidden
            className="size-6 animate-spin rounded-full border-3 border-input/40 border-t-noche motion-reduce:animate-none"
          />
          Buscando servicios…
        </p>
        {/* El lugar del botón «Ver la lista», que en celular y tablet va debajo del título. */}
        <span aria-hidden className="h-12 lg:hidden" />
      </div>
      <div aria-hidden className={cn("rounded-3xl border-2 border-border bg-muted", ALTO_MAPA)} />
    </div>
  );
}
