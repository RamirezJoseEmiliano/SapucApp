"use client";

import { ChevronRight, CircleCheck } from "lucide-react";
import { useState } from "react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { formatearWhatsapp, resolverWhatsapp } from "@/lib/validaciones";

import { MensajeError } from "./mensaje-error";

interface CampoWhatsappProps {
  error?: string;
  /** Lo que había escrito antes (si el servidor devolvió un error). */
  valores?: { area?: string; numero?: string; exterior?: string };
}

/**
 * WhatsApp en dos cajitas (código de área y número) con el +54 9 ya puesto,
 * y una vista previa de cómo va a quedar guardado. Para números de otro país hay un desplegable.
 * Las cajitas no son "controladas": el navegador guarda lo escrito y nosotros lo copiamos solo para la vista previa.
 */
export function CampoWhatsapp({ error, valores = {} }: CampoWhatsappProps) {
  const [area, setArea] = useState(valores.area ?? "");
  const [numero, setNumero] = useState(valores.numero ?? "");
  const [exterior, setExterior] = useState(valores.exterior ?? "");

  const resultado = resolverWhatsapp({ area, numero, exterior });
  const largoArea = area.replace(/\D/g, "").replace(/^0+/, "").length;
  const vistaPrevia =
    resultado.valido && resultado.numero ? formatearWhatsapp(resultado.numero, largoArea) : null;

  // Mismo criterio que resolverWhatsapp: si las cajitas de Argentina están vacías, el error es del otro número.
  const usaArgentina = area.trim() !== "" || numero.trim() !== "";
  const errorEnExterior = Boolean(error) && !usaArgentina && exterior.trim() !== "";
  const errorEnArgentina = Boolean(error) && !errorEnExterior;
  const describedBy = [error ? "whatsapp-error" : null, "whatsapp-ejemplo"].filter(Boolean).join(" ");

  return (
    <div
      data-campo="whatsapp"
      className={cn("flex flex-col gap-5", error && "border-l-4 border-destructive pl-4")}
    >
      <p id="whatsapp-ejemplo" className="rounded-xl bg-muted p-4 text-lg leading-normal text-foreground">
        <strong>Ejemplo:</strong> si tu número es <strong className="whitespace-nowrap">0379 15 411-2233</strong>,
        escribí <strong>379</strong> y <strong>4112233</strong>. El +54 9 lo agregamos nosotros.
      </p>

      {error && <MensajeError id="whatsapp-error">{error}</MensajeError>}

      <div className="grid grid-cols-[auto_minmax(0,6.5rem)_minmax(0,1fr)] items-end gap-2 sm:gap-3">
        <span
          aria-hidden
          className="grid h-15 place-items-center rounded-xl bg-muted px-3 text-xl font-bold text-foreground"
        >
          +54 9
        </span>
        <div className="flex min-w-0 flex-col gap-1">
          <label htmlFor="whatsappArea" className="text-lg leading-tight font-bold text-foreground">
            Código de área
            <span className="block font-normal text-muted-foreground">sin el 0</span>
          </label>
          <Input
            id="whatsappArea"
            name="whatsappArea"
            inputMode="numeric"
            autoComplete="tel-area-code"
            maxLength={6}
            defaultValue={valores.area}
            onChange={(e) => setArea(e.target.value)}
            aria-invalid={errorEnArgentina || undefined}
            aria-describedby={describedBy}
          />
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <label htmlFor="whatsappNumero" className="text-lg leading-tight font-bold text-foreground">
            Número
            <span className="block font-normal text-muted-foreground">sin el 15</span>
          </label>
          <Input
            id="whatsappNumero"
            name="whatsappNumero"
            inputMode="numeric"
            autoComplete="tel-local"
            maxLength={12}
            defaultValue={valores.numero}
            onChange={(e) => setNumero(e.target.value)}
            aria-invalid={errorEnArgentina || undefined}
            aria-describedby={describedBy}
          />
        </div>
      </div>

      {/* role="status": el lector de pantalla anuncia la vista previa cuando cambia. */}
      <div role="status">
        {vistaPrevia && (
          <p className="aparece-suave flex items-center gap-2 rounded-xl bg-exito-suave px-4 py-3 text-lg text-exito">
            <CircleCheck aria-hidden className="size-6 shrink-0" />
            <span>
              Así lo vamos a guardar: <strong className="whitespace-nowrap">{vistaPrevia}</strong>
            </span>
          </p>
        )}
      </div>

      <details className="group/exterior" open={Boolean(valores.exterior) || undefined}>
        <summary className="inline-flex min-h-12 list-none items-center gap-2 text-lg font-bold text-foreground underline underline-offset-4 [&::-webkit-details-marker]:hidden">
          <ChevronRight
            aria-hidden
            className="size-6 shrink-0 transition-transform duration-200 group-open/exterior:rotate-90"
          />
          ¿Tu número no es de Argentina?
        </summary>
        <div className="mt-3 flex flex-col gap-2">
          <label htmlFor="whatsappExterior" className="text-xl font-bold text-foreground">
            Número con el código de tu país
          </label>
          <p id="whatsapp-exterior-ayuda" className="text-lg text-muted-foreground">
            Por ejemplo: +55 11 91234 5678
          </p>
          <Input
            id="whatsappExterior"
            name="whatsappExterior"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            maxLength={30}
            defaultValue={valores.exterior}
            onChange={(e) => setExterior(e.target.value)}
            aria-invalid={errorEnExterior || undefined}
            aria-describedby={["whatsapp-exterior-ayuda", errorEnExterior ? "whatsapp-error" : null]
              .filter(Boolean)
              .join(" ")}
          />
        </div>
      </details>
    </div>
  );
}
