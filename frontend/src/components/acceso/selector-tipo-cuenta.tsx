import { Check } from "lucide-react";
import type { ReactNode } from "react";

import type { RolRegistro } from "@/types/auth";

import { MensajeError } from "./mensaje-error";

interface Opcion {
  valor: RolRegistro;
  titulo: string;
  descripcion: string;
  etiqueta: string;
  icono: ReactNode;
}

interface SelectorTipoCuentaProps {
  opciones: Opcion[];
  /** La opción marcada al cargar (por ejemplo, la que había elegido antes de un error). */
  valorInicial?: string;
  error?: string;
}

/**
 * Dos tarjetas grandes para elegir el tipo de cuenta.
 * Son botones de opción (radio) nativos: se pueden elegir con el mouse, tocando o con las flechas,
 * y funcionan aunque la página todavía no haya terminado de cargar.
 */
export function SelectorTipoCuenta({ opciones, valorInicial, error }: SelectorTipoCuentaProps) {
  return (
    <div className="flex flex-col gap-4">
      {error && <MensajeError id="tipoCuenta-error">{error}</MensajeError>}
      {opciones.map((opcion) => (
        <label
          key={opcion.valor}
          className="tarjeta-opcion group relative flex cursor-pointer items-center gap-4 rounded-2xl border-2 border-input bg-card p-4 sm:p-5"
        >
          <input
            id={`tipoCuenta-${opcion.valor}`}
            type="radio"
            name="tipoCuenta"
            value={opcion.valor}
            defaultChecked={valorInicial === opcion.valor}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "tipoCuenta-error" : undefined}
            className="peer sr-only"
          />
          <span aria-hidden className="icono-opcion grid size-14 shrink-0 place-items-center rounded-xl">
            {opcion.icono}
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="text-lg font-bold leading-snug text-foreground">{opcion.titulo}</span>
            <span className="text-base leading-normal text-muted-foreground">{opcion.descripcion}</span>
            <span className="etiqueta-opcion text-base font-bold">{opcion.etiqueta}</span>
          </span>
          {/* Círculo que muestra si está elegida (el radio real está oculto pero sigue siendo accesible). */}
          <span
            aria-hidden
            className="marca-opcion grid size-8 shrink-0 place-items-center rounded-full border-2 border-input bg-card"
          >
            <Check className="size-5 opacity-0" strokeWidth={3} />
          </span>
        </label>
      ))}
    </div>
  );
}
