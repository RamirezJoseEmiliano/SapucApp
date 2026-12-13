import { Info, MapPinned, SearchX } from "lucide-react";
import { io } from "next/cache";
import Link from "next/link";

import { AvisoSinConexion } from "@/components/cuenta/avisos";
import { TarjetaServicio } from "@/components/servicios/tarjeta-servicio";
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
import { RUTA_SERVICIOS } from "@/lib/rutas";
import { cn } from "@/lib/utils";
import { listarServicios } from "@/services/servicios";
import type { FiltrosCatalogo, ServicioDto } from "@/types/servicios";

/**
 * La lista del catálogo (GET /api/servicios con los filtros de la URL).
 * Lee la URL y llama a la API, así que se usa dentro de <Suspense>.
 */
export async function Resultados({ searchParams }: { searchParams: Promise<ParametrosUrl> }) {
  const pedidos = leerFiltros(await searchParams);

  // Leemos el reloj (para saber qué fechas ya pasaron) recién acá: io() le avisa a Next que esta parte
  // se arma en cada visita y no se guarda armada de antemano.
  await io();
  const hoy = hoyEnArgentina();

  // Un día que ya pasó (por ejemplo, de un enlace viejo) no sirve para ir: lo sacamos de la búsqueda y avisamos.
  const fechaPasada = pedidos.fecha && pedidos.fecha < hoy ? pedidos.fecha : undefined;
  const filtros: FiltrosCatalogo = fechaPasada ? { ...pedidos, fecha: undefined } : pedidos;

  const resultado = await listarServicios(filtros);
  if (!resultado.ok) {
    const { status, mensaje } = resultado.error;
    // El detalle técnico queda en la consola del servidor; a la persona le hablamos en simple.
    if (status !== 0) {
      console.error(`[SapucApp] GET /api/servicios${consultaDeFiltros(filtros)} respondió ${status}: ${mensaje}`);
    }
    return <AvisoSinConexion titulo="No pudimos cargar los servicios" reintentar={urlCatalogo(filtros)} />;
  }

  const servicios = conLugarPrimero(resultado.datos, filtros.fecha);
  const cantidad = servicios.length;
  // Next deja escondidas en la página las últimas búsquedas (así «Atrás» es instantáneo). Cada una lleva
  // su propio id ("resultados-categoria-Pena"): si no, el lector de pantalla podría leer el título de otra.
  const idTitulo = `resultados-${consultaDeFiltros(filtros).slice(1).replace(/\W+/g, "-") || "todos"}`;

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

      {/* Cuántos encontramos y, si hay alguno, el botón para verlos en el mapa (en computadora, a la derecha). */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        {/* role="status": después de buscar, el lector de pantalla lee cuántos servicios encontramos. */}
        <div role="status" className="flex flex-col gap-1">
          <h2 id={idTitulo} className="font-display text-3xl leading-tight font-semibold">
            {cantidad === 0
              ? "No encontramos servicios"
              : `Encontramos ${cantidad} ${cantidad === 1 ? "servicio" : "servicios"}`}
          </h2>
          <p className="text-xl text-pretty text-muted-foreground">{describirBusqueda(filtros, hoy)}</p>
        </div>
        {cantidad > 0 && (
          <Link
            href={urlMapa(filtros)}
            className={cn(buttonVariants({ variant: "outline", size: "lg" }), "self-start max-sm:w-full lg:self-auto")}
          >
            <MapPinned aria-hidden />
            Ver en el mapa
          </Link>
        )}
      </div>

      {cantidad === 0 ? (
        <SinResultados filtros={filtros} />
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {servicios.map((servicio) => (
            <TarjetaServicio key={servicio.id} servicio={servicio} filtros={filtros} hoy={hoy} />
          ))}
        </ul>
      )}
    </section>
  );
}

/**
 * Con un día elegido, la API manda también los servicios que ya no tienen lugar ese día (por título).
 * Los ponemos al final: primero lo que se puede aprovechar. sort() respeta el orden por título dentro de cada grupo.
 */
function conLugarPrimero(servicios: ServicioDto[], fecha: string | undefined): ServicioDto[] {
  if (!fecha) return servicios;
  const sinLugar = (servicio: ServicioDto) => ((servicio.cuposDisponibles ?? 0) <= 0 ? 1 : 0);
  return [...servicios].sort((a, b) => sinLugar(a) - sinLugar(b));
}

/** "Buscaste: Peñas · en Goya · el sábado 9 de enero." Sin filtros: todo, de la A a la Z. */
function describirBusqueda(filtros: FiltrosCatalogo, hoy: string): string {
  if (!hayFiltros(filtros)) return "Todos los servicios publicados, de la A a la Z.";

  const aviso = filtros.fecha ? " Primero los que tienen lugar ese día." : "";
  return `Buscaste: ${resumirFiltros(filtros, hoy)}.${aviso}`;
}

/** Sin resultados: qué probar. Si se combinaron varios filtros, ofrecemos sacar de a uno. */
function SinResultados({ filtros }: { filtros: FiltrosCatalogo }) {
  if (!hayFiltros(filtros)) {
    return (
      <div className="rounded-3xl border-2 border-dashed border-input bg-card p-6 text-xl sm:p-10">
        Todavía no hay servicios publicados. Volvé a mirar en unos días.
      </div>
    );
  }

  // Con un solo filtro, sacarlo es lo mismo que «Ver todos los servicios»: no hace falta otro botón.
  const usados = [filtros.categoria, filtros.zona, filtros.fecha].filter(Boolean).length;
  const sugerencias: { texto: string; href: string }[] = [];
  if (usados > 1 && filtros.fecha) {
    sugerencias.push({ texto: "Buscar en cualquier día", href: urlCatalogo({ ...filtros, fecha: undefined }) });
  }
  if (usados > 1 && filtros.zona) {
    sugerencias.push({ texto: "Buscar en toda Corrientes", href: urlCatalogo({ ...filtros, zona: undefined }) });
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
        {sugerencias.map((sugerencia) => (
          <Link
            key={sugerencia.href}
            href={sugerencia.href}
            className={cn(buttonVariants({ variant: "outline", size: "lg" }), "max-sm:w-full")}
          >
            {sugerencia.texto}
          </Link>
        ))}
        <Link href={RUTA_SERVICIOS} className={cn(buttonVariants({ size: "lg" }), "max-sm:w-full")}>
          Ver todos los servicios
        </Link>
      </div>
    </div>
  );
}

/** Mientras llega la lista (también después de tocar «Buscar»): el aviso y tarjetas vacías del mismo tamaño. */
export function ResultadosCargando() {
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
        {/* El lugar del botón «Ver en el mapa», que en celular y tablet va debajo del título: así la lista no salta. */}
        <span aria-hidden className="h-12 lg:hidden" />
      </div>
      <ul aria-hidden className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((numero) => (
          <li key={numero} className="overflow-hidden rounded-3xl border-2 border-border bg-card">
            <div className="aspect-[16/10] bg-muted" />
            <div className="flex flex-col gap-4 p-5 sm:p-6">
              <div className="h-10 w-36 rounded-lg bg-muted" />
              <div className="h-8 w-4/5 rounded-lg bg-muted" />
              <div className="h-24 rounded-2xl bg-muted" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
