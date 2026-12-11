import { ChevronDown } from "lucide-react";

import { MensajeError } from "@/components/acceso/mensaje-error";
import { LOCALIDADES } from "@/lib/localidades";
import { cn } from "@/lib/utils";

interface CampoLocalidadProps {
  error?: string;
  valorInicial?: string;
}

/**
 * Lista de localidades de Corrientes. Es una lista (y no texto libre) para que todos escriban igual
 * "Corrientes Capital": así el filtro de zona del catálogo junta todos los servicios de la misma localidad.
 * Es el <select> del navegador: en el celular abre la rueda o la lista grande del teléfono.
 */
export function CampoLocalidad({ error, valorInicial = "" }: CampoLocalidadProps) {
  const describedBy = [error ? "localidad-error" : null, "localidad-ayuda"].filter(Boolean).join(" ");

  return (
    <div data-campo="localidad" className={cn("flex flex-col gap-2", error && "border-l-4 border-destructive pl-4")}>
      <label htmlFor="localidad" className="text-xl leading-snug font-bold text-foreground">
        Localidad
      </label>
      <p id="localidad-ayuda" className="text-lg leading-normal text-muted-foreground">
        ¿Tu localidad no está en la lista? Elegí la más cercana y escribí el nombre en «Lugar».
      </p>
      {error && <MensajeError id="localidad-error">{error}</MensajeError>}
      <div className="relative sm:max-w-md">
        <select
          id="localidad"
          name="localidad"
          defaultValue={valorInicial}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          // La regla general del foco no incluye <select>: se lo ponemos acá.
          className="h-15 w-full cursor-pointer appearance-none rounded-xl border-2 border-input bg-card pr-14 pl-4 text-xl text-foreground transition-[border-color] duration-150 outline-none focus-visible:border-noche focus-visible:foco aria-invalid:border-destructive"
        >
          <option value="" disabled>
            Elegí una localidad
          </option>
          {LOCALIDADES.map((localidad) => (
            <option key={localidad.nombre} value={localidad.nombre}>
              {localidad.nombre}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-4 size-7 -translate-y-1/2 text-foreground"
        />
      </div>
    </div>
  );
}
