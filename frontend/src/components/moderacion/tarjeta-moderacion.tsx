import { MapPin, Store } from "lucide-react";

import { EtiquetaCategoria } from "@/components/servicios/etiqueta-categoria";
import { PortadaServicio, esFotoValida } from "@/components/servicios/portada-servicio";
import { formatearPrecio } from "@/lib/precios";
import { primerNombre } from "@/lib/reservas";
import type { ServicioDto } from "@/types/servicios";

import { BotonesModeracion } from "./botones-moderacion";

/**
 * Una publicación que espera revisión: lo mismo que van a ver los turistas en el catálogo (fotos, categoría,
 * título, zona, precio y descripción), quién la publicó y los botones para aprobarla o rechazarla.
 */
export function TarjetaModeracion({ servicio }: { servicio: ServicioDto }) {
  // Los id llevan el número del servicio para no repetirse entre tarjetas.
  const ids = {
    titulo: `moderacion-${servicio.id}-titulo`,
    descripcion: `moderacion-${servicio.id}-descripcion`,
  };
  // El prestador escribe la descripción con Enter entre párrafos: cada línea es un párrafo (igual que en el detalle).
  const parrafos = servicio.descripcion
    .split(/\n+/)
    .map((parrafo) => parrafo.trim())
    .filter(Boolean);

  return (
    <li>
      <article
        aria-labelledby={ids.titulo}
        // Borde marcado, como los pedidos que esperan respuesta en «Solicitudes recibidas».
        className="flex h-full flex-col gap-5 rounded-3xl border-2 border-noche bg-card p-5 sm:p-7"
      >
        <Fotos servicio={servicio} />

        <EtiquetaCategoria categoria={servicio.categoria} />

        <div className="flex flex-col gap-2">
          <h2 id={ids.titulo} className="text-2xl leading-snug font-bold break-words">
            {servicio.titulo}
          </h2>
          <p className="flex items-start gap-2 text-lg text-muted-foreground">
            <Store aria-hidden className="mt-1 size-5 shrink-0" />
            <span className="min-w-0 break-words">
              Lo ofrece <strong className="text-foreground">{servicio.nombrePrestador}</strong>
            </span>
          </p>
          <p className="flex items-start gap-2 text-lg text-muted-foreground">
            <MapPin aria-hidden className="mt-1 size-5 shrink-0" />
            <span className="min-w-0 break-words">{servicio.zona}</span>
          </p>
          <p className="text-lg">
            <strong className="text-xl">{formatearPrecio(servicio.precio)}</strong> por persona
          </p>
        </div>

        <section aria-labelledby={ids.descripcion} className="flex flex-col gap-2">
          <h3 id={ids.descripcion} className="text-lg font-bold">
            Descripción
          </h3>
          {parrafos.map((parrafo, indice) => (
            <p key={indice} className="text-lg leading-normal text-pretty break-words">
              {parrafo}
            </p>
          ))}
        </section>

        <div className="mt-auto">
          <BotonesModeracion servicioId={servicio.id} prestador={primerNombre(servicio.nombrePrestador)} />
        </div>
      </article>
    </li>
  );
}

/**
 * Todas las fotos, para revisarlas antes de que se publiquen: la primera grande y el resto en una grilla
 * (como en el detalle del servicio). Sin fotos, el dibujo de la categoría y un aviso de que no cargó ninguna.
 */
function Fotos({ servicio }: { servicio: ServicioDto }) {
  const fotos = servicio.fotos.filter(esFotoValida);

  if (fotos.length === 0) {
    return (
      <div className="flex flex-col gap-2">
        <PortadaServicio
          categoria={servicio.categoria}
          alt=""
          sizes="(min-width: 1024px) 32rem, 100vw"
          className="aspect-[16/10] rounded-2xl"
        />
        <p className="text-lg text-muted-foreground">No cargó fotos: en el catálogo se va a ver este dibujo.</p>
      </div>
    );
  }

  const [principal, ...resto] = fotos;
  const descripcion = (numero: number) => `Foto ${numero} de ${fotos.length} de «${servicio.titulo}»`;

  return (
    <div className="flex flex-col gap-3">
      <PortadaServicio
        categoria={servicio.categoria}
        foto={principal}
        alt={descripcion(1)}
        sizes="(min-width: 1024px) 32rem, 100vw"
        className="aspect-[16/10] rounded-2xl"
      />
      {resto.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {resto.map((foto, indice) => (
            <li key={`${indice}-${foto}`}>
              <PortadaServicio
                categoria={servicio.categoria}
                foto={foto}
                alt={descripcion(indice + 2)}
                sizes="(min-width: 1024px) 10rem, (min-width: 640px) 33vw, 50vw"
                className="aspect-[4/3] rounded-xl"
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
