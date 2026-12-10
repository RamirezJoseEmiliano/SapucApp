import { ExternalLink, MapPin, Store } from "lucide-react";
import { io } from "next/cache";
import { notFound } from "next/navigation";

import { AvisoSinConexion, EnlaceVolver } from "@/components/cuenta/avisos";
import { SeccionReserva } from "@/components/reservas/seccion-reserva";
import { EtiquetaCategoria } from "@/components/servicios/etiqueta-categoria";
import { PortadaServicio, esFotoValida } from "@/components/servicios/portada-servicio";
import { buttonVariants } from "@/components/ui/button";
import {
  hayFiltros,
  leerFiltros,
  leerIdServicio,
  urlCatalogo,
  urlServicio,
  type ParametrosUrl,
} from "@/lib/catalogo";
import { hoyEnArgentina } from "@/lib/fechas";
import { formatearPrecio } from "@/lib/precios";
import { RUTA_SERVICIOS } from "@/lib/rutas";
import { obtenerUsuarioSiHay } from "@/lib/usuario-actual";
import { cn } from "@/lib/utils";
import { obtenerServicio } from "@/services/servicios";
import type { ServicioDto } from "@/types/servicios";

interface DetalleServicioProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<ParametrosUrl>;
}

/**
 * El detalle de un servicio (GET /api/servicios/{id}): fotos, descripción, precio y el formulario para reservar
 * (o solo las fechas con lugares libres, según quién mire).
 * Lee la URL, la sesión y llama a la API, así que se usa dentro de <Suspense>.
 */
export async function DetalleServicio({ params, searchParams }: DetalleServicioProps) {
  const [{ id: texto }, parametros] = await Promise.all([params, searchParams]);
  const id = leerIdServicio(texto);
  if (id === null) notFound();

  // Los filtros con los que llegó desde el catálogo: «Volver» lo deja donde estaba y resaltamos el día que buscó.
  const filtros = leerFiltros(parametros);
  const volver = (
    <EnlaceVolver href={urlCatalogo(filtros)}>
      {hayFiltros(filtros) ? "Volver a los resultados" : "Volver a todos los servicios"}
    </EnlaceVolver>
  );

  // El servicio y quién mira, al mismo tiempo. Sin sesión, usuario es null y se ve como visitante.
  const [resultado, usuario] = await Promise.all([obtenerServicio(id), obtenerUsuarioSiHay()]);
  if (!resultado.ok) {
    const { status, mensaje } = resultado.error;
    // 404: no existe, o no está aprobado y publicado. Se muestra not-found.tsx.
    if (status === 404) notFound();
    if (status !== 0) console.error(`[SapucApp] GET /api/servicios/${id} respondió ${status}: ${mensaje}`);
    return (
      <>
        {volver}
        <AvisoSinConexion titulo="No pudimos cargar este servicio" reintentar={urlServicio(id, filtros)} />
      </>
    );
  }

  // Leemos el reloj (para no mostrar fechas que ya pasaron) recién acá: io() le avisa a Next
  // que esta parte se arma en cada visita.
  await io();
  const hoy = hoyEnArgentina();
  const servicio = resultado.datos;
  // Next deja escondidas en la página las últimas que visitaste (así «Atrás» es instantáneo). Los id llevan
  // el número del servicio para no repetirse: si no, el lector de pantalla podría leer el título de otro.
  const ids = {
    titulo: `detalle-${servicio.id}-titulo`,
    fechas: `detalle-${servicio.id}-fechas`,
    descripcion: `detalle-${servicio.id}-descripcion`,
  };
  // El prestador escribe la descripción con Enter entre párrafos: cada línea es un párrafo.
  const parrafos = servicio.descripcion
    .split(/\n+/)
    .map((parrafo) => parrafo.trim())
    .filter(Boolean);

  return (
    <>
      {volver}

      {/*
        Celular: una columna, en este orden: título, fotos, precio y fechas, descripción y ubicación.
        Computadora: precio y fechas pasan a la columna derecha. La última fila (1fr) se estira si la
        columna derecha es más alta, así los bloques de la izquierda no quedan separados.
      */}
      <article
        aria-labelledby={ids.titulo}
        className="grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:grid-rows-[auto_auto_auto_1fr] lg:gap-x-10"
      >
        <header className="flex flex-col gap-3 lg:col-start-1">
          <EtiquetaCategoria categoria={servicio.categoria} />
          <h1
            id={ids.titulo}
            className="font-display text-[2.125rem] leading-[1.1] font-semibold tracking-[-0.01em] text-balance break-words lg:text-[2.75rem]"
          >
            {servicio.titulo}
          </h1>
          <p className="flex items-start gap-2 text-xl">
            <MapPin aria-hidden className="mt-1 size-6 shrink-0" />
            <span className="break-words">{servicio.zona}</span>
          </p>
          <p className="flex items-start gap-2 text-lg text-muted-foreground">
            <Store aria-hidden className="mt-0.5 size-6 shrink-0" />
            <span>
              Lo ofrece <strong className="text-foreground">{servicio.nombrePrestador}</strong>
            </span>
          </p>
        </header>

        <Galeria servicio={servicio} className="lg:col-start-1" />

        <section
          aria-labelledby={ids.fechas}
          className="flex flex-col gap-6 self-start rounded-3xl border-2 border-border bg-card p-5 sm:p-7 lg:col-start-2 lg:row-span-4 lg:row-start-1"
        >
          <div>
            <p className="text-lg text-muted-foreground">Precio por persona</p>
            <p className="font-display text-4xl leading-tight font-semibold">{formatearPrecio(servicio.precio)}</p>
          </div>
          <SeccionReserva
            servicio={servicio}
            usuario={usuario}
            idTitulo={ids.fechas}
            filtros={filtros}
            parametros={parametros}
            hoy={hoy}
          />
        </section>

        <section aria-labelledby={ids.descripcion} className="flex flex-col gap-3 lg:col-start-1">
          <h2 id={ids.descripcion} className="text-2xl font-bold">
            Sobre este servicio
          </h2>
          {parrafos.map((parrafo, indice) => (
            <p key={indice} className="max-w-[42rem] text-xl leading-relaxed text-pretty break-words">
              {parrafo}
            </p>
          ))}
        </section>

        <Ubicacion servicio={servicio} className="lg:col-start-1" />
      </article>
    </>
  );
}

/** La primera foto grande y el resto en una grilla. Sin fotos, el dibujo de la categoría. */
function Galeria({ servicio, className }: { servicio: ServicioDto; className?: string }) {
  const fotos = servicio.fotos.filter(esFotoValida);

  if (fotos.length === 0) {
    return (
      <PortadaServicio
        categoria={servicio.categoria}
        alt=""
        sizes="(min-width: 1024px) 40rem, 100vw"
        className={cn("aspect-[2/1] rounded-3xl", className)}
      />
    );
  }

  const [principal, ...resto] = fotos;
  const descripcion = (numero: number) => `Foto ${numero} de ${fotos.length} de «${servicio.titulo}»`;

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <PortadaServicio
        categoria={servicio.categoria}
        foto={principal}
        alt={descripcion(1)}
        sizes="(min-width: 1024px) 40rem, 100vw"
        prioritaria
        className="aspect-[16/10] rounded-3xl"
      />
      {resto.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {resto.map((foto, indice) => (
            <li key={`${indice}-${foto}`}>
              <PortadaServicio
                categoria={servicio.categoria}
                foto={foto}
                alt={descripcion(indice + 2)}
                sizes="(min-width: 1024px) 13rem, (min-width: 640px) 33vw, 50vw"
                className="aspect-[4/3] rounded-2xl"
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** La zona y un botón para ver el lugar en Google Maps (con la latitud y la longitud que cargó el prestador). */
function Ubicacion({ servicio, className }: { servicio: ServicioDto; className?: string }) {
  const { latitud, longitud } = servicio;
  // 0, 0 es el medio del océano: quiere decir que no se cargó la ubicación.
  const tieneUbicacion = Number.isFinite(latitud) && Number.isFinite(longitud) && !(latitud === 0 && longitud === 0);
  const mapa = `https://www.google.com/maps/search/?api=1&query=${latitud},${longitud}`;
  const idTitulo = `detalle-${servicio.id}-ubicacion`;

  return (
    <section aria-labelledby={idTitulo} className={cn("flex flex-col items-start gap-3", className)}>
      <h2 id={idTitulo} className="text-2xl font-bold">
        Dónde queda
      </h2>
      <p className="text-xl break-words">{servicio.zona}</p>
      {tieneUbicacion && (
        <>
          <a
            href={mapa}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(buttonVariants({ variant: "outline", size: "lg" }), "max-sm:w-full")}
          >
            <MapPin aria-hidden />
            Ver en Google Maps
            <ExternalLink aria-hidden />
          </a>
          <p className="text-lg text-muted-foreground">Se abre en otra pestaña.</p>
        </>
      )}
    </section>
  );
}

/** Mientras llega el servicio: el enlace para volver ya funciona, y cajas del mismo tamaño que el detalle. */
export function DetalleCargando() {
  return (
    <>
      <EnlaceVolver href={RUTA_SERVICIOS}>Volver a todos los servicios</EnlaceVolver>
      <div aria-busy="true" className="flex flex-col gap-6">
        <p role="status" className="flex min-h-12 items-center gap-3 text-xl">
          <span
            aria-hidden
            className="size-6 animate-spin rounded-full border-3 border-input/40 border-t-noche motion-reduce:animate-none"
          />
          Cargando el servicio…
        </p>
        <div aria-hidden className="grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-x-10">
          <div className="aspect-[16/10] rounded-3xl bg-muted" />
          <div className="min-h-80 rounded-3xl border-2 border-border bg-card" />
        </div>
      </div>
    </>
  );
}
