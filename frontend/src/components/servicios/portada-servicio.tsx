import type { ComponentType } from "react";

import {
  TeselaAtardecer,
  TeselaBotonera,
  TeselaFuelle,
  TeselaGuitarra,
  TeselaRio,
  TeselaSol,
} from "@/components/marca/teselas";
import { FotoServicio } from "@/components/servicios/foto-servicio";
import { CATEGORIAS } from "@/lib/categorias";
import { cn } from "@/lib/utils";
import type { CategoriaServicio } from "@/types/servicios";

type Tesela = ComponentType<{ className?: string }>;

/** Para los servicios sin fotos: dos teselas de la marca según la categoría, con su ícono encima. */
const TESELAS: Record<CategoriaServicio, [Tesela, Tesela]> = {
  Pena: [TeselaBotonera, TeselaGuitarra], // el acordeón y la guitarra del chamamé
  Alojamiento: [TeselaSol, TeselaAtardecer],
  Traslado: [TeselaRio, TeselaFuelle],
  Guia: [TeselaAtardecer, TeselaRio],
};

/** Las fotos son direcciones que carga el prestador. La API ya exige http o https; lo revisamos igual. */
export function esFotoValida(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

interface PortadaServicioProps {
  categoria: CategoriaServicio;
  /** Dirección de la foto. Sin foto, si no es válida o si no carga, se ve el dibujo de la categoría. */
  foto?: string;
  /** "" en las tarjetas (el título ya dice qué es); en el detalle, una descripción corta. */
  alt: string;
  /** De qué ancho se va a ver la foto (el "sizes" de next/image). */
  sizes: string;
  /** La foto principal del detalle se pide enseguida, sin esperar a que aparezca en pantalla. */
  prioritaria?: boolean;
  /** Medidas y bordes de la caja, por ejemplo "aspect-[16/10] rounded-3xl". La foto la cubre entera. */
  className?: string;
}

/** La foto de un servicio o, si no tiene (o no carga), el dibujo de su categoría. */
export function PortadaServicio({
  categoria,
  foto,
  alt,
  sizes,
  prioritaria = false,
  className,
}: PortadaServicioProps) {
  return (
    <div className={cn("relative overflow-hidden bg-muted", className)}>
      {foto && esFotoValida(foto) ? (
        // key: si cambia la dirección de la foto, se vuelve a intentar desde cero.
        <FotoServicio
          key={foto}
          src={foto}
          alt={alt}
          sizes={sizes}
          prioritaria={prioritaria}
          respaldo={<IlustracionCategoria categoria={categoria} />}
        />
      ) : (
        <IlustracionCategoria categoria={categoria} />
      )}
    </div>
  );
}

/** Decorativo (aria-hidden): la categoría ya está escrita en la tarjeta o en el detalle. */
function IlustracionCategoria({ categoria }: { categoria: CategoriaServicio }) {
  const [Primera, Segunda] = TESELAS[categoria] ?? [TeselaSol, TeselaRio];
  const Icono = CATEGORIAS[categoria]?.icono;

  return (
    <div aria-hidden className="absolute inset-0 grid grid-cols-2">
      <Primera className="aspect-auto h-full" />
      <Segunda className="aspect-auto h-full" />
      {Icono && (
        <span className="absolute top-1/2 left-1/2 grid size-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-nacar text-noche ring-4 ring-noche/15">
          <Icono className="size-10" />
        </span>
      )}
    </div>
  );
}
