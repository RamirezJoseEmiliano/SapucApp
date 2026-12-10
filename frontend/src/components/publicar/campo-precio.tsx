"use client";

import { CircleCheck } from "lucide-react";
import { useState } from "react";

import { CampoTexto } from "@/components/acceso/campo-texto";
import { formatearPrecio } from "@/lib/precios";
import { LIMITES_SERVICIO, leerPrecio } from "@/lib/validaciones-servicio";

interface CampoPrecioProps {
  error?: string;
  valorInicial?: string;
}

/**
 * El precio, con una vista previa de cómo lo van a ver los turistas.
 * Sirve para confirmar que entendimos bien: "15.000" son quince mil pesos, no quince.
 */
export function CampoPrecio({ error, valorInicial = "" }: CampoPrecioProps) {
  const [texto, setTexto] = useState(valorInicial);
  const precio = leerPrecio(texto);
  const vistaPrevia =
    precio !== null && precio > 0 && precio <= LIMITES_SERVICIO.precioMaximo ? formatearPrecio(precio) : null;

  return (
    <div className="flex flex-col gap-3">
      <CampoTexto
        nombre="precio"
        etiqueta="Precio por persona"
        ayuda="Cuánto paga cada persona, en pesos. Por ejemplo: 15000"
        inputMode="decimal"
        autoComplete="off"
        maxLength={20}
        defaultValue={valorInicial}
        onChange={(evento) => setTexto(evento.target.value)}
        error={error}
        className="sm:max-w-64"
      />
      {/* role="status": el lector de pantalla anuncia la vista previa cuando cambia. */}
      <div role="status">
        {vistaPrevia && (
          <p className="aparece-suave flex items-center gap-2 rounded-xl bg-exito-suave px-4 py-3 text-lg text-exito">
            <CircleCheck aria-hidden className="size-6 shrink-0" />
            <span>
              Los turistas van a ver: <strong className="whitespace-nowrap">{vistaPrevia} por persona</strong>
            </span>
          </p>
        )}
      </div>
    </div>
  );
}
