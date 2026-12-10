import { Check } from "lucide-react";

import { MensajeError } from "@/components/acceso/mensaje-error";
import { CATEGORIAS, ORDEN_CATEGORIAS } from "@/lib/categorias";
import { cn } from "@/lib/utils";
import type { CategoriaServicio } from "@/types/servicios";

/** Qué es cada categoría, en palabras de todos los días (para que nadie dude cuál elegir). */
const DESCRIPCION: Record<CategoriaServicio, string> = {
  Pena: "Una noche de chamamé: música en vivo, baile y comida.",
  Alojamiento: "Un lugar para dormir: casa, cabaña, habitación o camping.",
  Traslado: "Llevar turistas de un lugar a otro: combi, remís o lancha.",
  Guia: "Un recorrido guiado: a pie, en bici, a caballo o en lancha.",
};

/** El id de la primera tarjeta: ahí lleva el enlace "Elegí qué tipo de servicio ofrecés" del resumen. */
export const ID_PRIMERA_CATEGORIA = `categoria-${ORDEN_CATEGORIAS[0]}`;

interface SelectorCategoriaProps {
  /** La categoría marcada al cargar (por ejemplo, la que había elegido antes de un error). */
  valorInicial?: string;
  error?: string;
}

/**
 * Cuatro tarjetas grandes para elegir la categoría (dos por fila en pantallas anchas).
 * Igual que el tipo de cuenta del registro: por dentro son radios nativos (se eligen tocando, con el mouse
 * o con las flechas) y la tarjeta cambia de color con "has-[:checked]", sin JavaScript.
 */
export function SelectorCategoria({ valorInicial, error }: SelectorCategoriaProps) {
  return (
    <div data-campo="categoria" className={cn("flex flex-col gap-4", error && "border-l-4 border-destructive pl-4")}>
      {error && <MensajeError id="categoria-error">{error}</MensajeError>}
      <div className="grid gap-4 sm:grid-cols-2">
        {ORDEN_CATEGORIAS.map((categoria) => {
          const { nombre, icono: Icono, colorIcono } = CATEGORIAS[categoria];
          return (
            <label
              key={categoria}
              className={cn(
                "group/opcion flex cursor-pointer items-center gap-4 rounded-2xl border-2 bg-card p-4 transition-[border-color,background-color] duration-150",
                error ? "border-destructive" : "border-input",
                "hover:bg-nacar has-[:checked]:border-noche has-[:checked]:bg-durazno has-[:focus-visible]:foco",
              )}
            >
              <input
                id={`categoria-${categoria}`}
                type="radio"
                name="categoria"
                value={categoria}
                defaultChecked={valorInicial === categoria}
                // Como en el registro: data-invalido le dice al formulario a dónde llevar el cursor.
                data-invalido={error ? true : undefined}
                aria-describedby={error ? "categoria-error" : undefined}
                className="sr-only"
              />
              <span
                aria-hidden
                className={cn("grid size-14 shrink-0 place-items-center rounded-xl text-noche", colorIcono)}
              >
                <Icono className="size-7" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="text-xl leading-snug font-bold text-foreground">{nombre}</span>
                <span className="text-lg leading-normal text-muted-foreground">{DESCRIPCION[categoria]}</span>
              </span>
              <span
                aria-hidden
                className="grid size-9 shrink-0 place-items-center rounded-full border-2 border-input bg-card transition-[background-color,border-color] duration-150 group-has-[:checked]/opcion:border-noche group-has-[:checked]/opcion:bg-noche"
              >
                <Check
                  className="size-5 text-crema opacity-0 transition-opacity duration-150 group-has-[:checked]/opcion:opacity-100"
                  strokeWidth={3}
                />
              </span>
            </label>
          );
        })}
      </div>
    </div>
  );
}
