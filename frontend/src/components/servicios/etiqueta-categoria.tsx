import { CATEGORIAS } from "@/lib/categorias";
import { cn } from "@/lib/utils";
import type { CategoriaServicio } from "@/types/servicios";

/** La categoría de un servicio con su ícono: "🎵 Peña". Sirve para las tarjetas y el detalle. */
export function EtiquetaCategoria({ categoria, className }: { categoria: CategoriaServicio; className?: string }) {
  const clases = cn("inline-flex items-center gap-2 text-lg font-bold text-foreground", className);
  const datos = CATEGORIAS[categoria];
  // Por si la API algún día manda una categoría nueva: mostramos el texto tal cual, sin ícono.
  if (!datos) return <span className={clases}>{categoria}</span>;

  const { nombre, icono: Icono, colorIcono } = datos;
  return (
    <span className={clases}>
      <span aria-hidden className={cn("grid size-10 shrink-0 place-items-center rounded-lg text-noche", colorIcono)}>
        <Icono className="size-6" />
      </span>
      {nombre}
    </span>
  );
}
