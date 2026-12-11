import { Check } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";
import type { RolRegistro } from "@/types/auth";

import { MensajeError } from "./mensaje-error";

interface Opcion {
  valor: RolRegistro;
  titulo: string;
  descripcion: string;
  etiqueta: string;
  icono: ReactNode;
  /** Color de fondo del cuadradito del ícono (clase de Tailwind). */
  colorIcono: string;
}

interface SelectorTipoCuentaProps {
  opciones: Opcion[];
  /** La opción marcada al cargar (por ejemplo, la que había elegido antes de un error). */
  valorInicial?: string;
  error?: string;
}

/**
 * Dos tarjetas grandes para elegir el tipo de cuenta.
 * Por dentro son botones de opción (radio) nativos: se eligen con el mouse, tocando o con las flechas,
 * y funcionan aunque la página todavía no haya terminado de cargar.
 * La tarjeta completa reacciona al estado del radio con "has-[:checked]" (solo CSS, sin JavaScript).
 */
export function SelectorTipoCuenta({ opciones, valorInicial, error }: SelectorTipoCuentaProps) {
  return (
    <div data-campo="tipoCuenta" className={cn("flex flex-col gap-4", error && "border-l-4 border-destructive pl-4")}>
      {error && <MensajeError id="tipoCuenta-error">{error}</MensajeError>}
      {opciones.map((opcion) => (
        <label
          key={opcion.valor}
          className={cn(
            "group/opcion flex cursor-pointer items-center gap-4 rounded-2xl border-2 bg-card p-4 transition-[border-color,background-color] duration-150 sm:p-5",
            error ? "border-destructive" : "border-input",
            "hover:bg-nacar has-[:checked]:border-noche has-[:checked]:bg-durazno has-[:focus-visible]:foco",
          )}
        >
          <input
            id={`tipoCuenta-${opcion.valor}`}
            type="radio"
            name="tipoCuenta"
            value={opcion.valor}
            defaultChecked={valorInicial === opcion.valor}
            // aria-invalid no vale en un radio: el error se lee igual por aria-describedby.
            // data-invalido le sirve al formulario para saber a dónde llevar el cursor.
            data-invalido={error ? true : undefined}
            aria-describedby={error ? "tipoCuenta-error" : undefined}
            className="sr-only"
          />
          <span
            aria-hidden
            className={cn("grid size-14 shrink-0 place-items-center rounded-xl text-noche", opcion.colorIcono)}
          >
            {opcion.icono}
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="text-xl leading-snug font-bold text-foreground">{opcion.titulo}</span>
            <span className="text-lg leading-normal text-muted-foreground">{opcion.descripcion}</span>
            <span className="text-lg font-bold text-vino">{opcion.etiqueta}</span>
          </span>
          {/* Círculo que muestra si está elegida (el radio real está oculto pero sigue siendo accesible). */}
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
      ))}
    </div>
  );
}
