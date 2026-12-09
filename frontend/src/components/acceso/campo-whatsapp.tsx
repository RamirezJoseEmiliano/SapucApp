"use client";

import { CircleCheck } from "lucide-react";
import { useState } from "react";

import { Input } from "@/components/ui/input";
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
 * Las cajitas no son "controladas": el navegador guarda lo escrito y nosotros solo lo leemos para la vista previa.
 */
export function CampoWhatsapp({ error, valores = {} }: CampoWhatsappProps) {
  const [area, setArea] = useState(valores.area ?? "");
  const [numero, setNumero] = useState(valores.numero ?? "");
  const [exterior, setExterior] = useState(valores.exterior ?? "");

  const resultado = resolverWhatsapp({ area, numero, exterior });
  const largoArea = area.replace(/\D/g, "").replace(/^0+/, "").length;
  const vistaPrevia =
    resultado.valido && resultado.numero ? formatearWhatsapp(resultado.numero, largoArea) : null;

  const describedBy = [error ? "whatsapp-error" : null, "whatsapp-ayuda"].filter(Boolean).join(" ");
  // Mismo criterio que resolverWhatsapp: si las cajitas de Argentina están vacías, el error es del otro número.
  const usaArgentina = area.trim() !== "" || numero.trim() !== "";
  const errorEnExterior = Boolean(error) && !usaArgentina && exterior.trim() !== "";
  const errorEnArgentina = Boolean(error) && !errorEnExterior;

  return (
    <div data-campo="whatsapp" className="flex flex-col gap-4">
      <p id="whatsapp-ayuda" className="text-base leading-normal text-muted-foreground">
        Si tu número es <strong className="text-foreground">0379 15 411-2233</strong>, escribí{" "}
        <strong className="text-foreground">379</strong> y <strong className="text-foreground">4112233</strong>.
        El +54 9 lo agregamos nosotros.
      </p>

      {error && <MensajeError id="whatsapp-error">{error}</MensajeError>}

      <div className="grid grid-cols-[auto_minmax(0,6.5rem)_minmax(0,1fr)] items-end gap-2 sm:gap-3">
        <span
          aria-hidden
          className="grid h-14 place-items-center rounded-xl bg-muted px-3 text-lg font-bold text-foreground"
        >
          +54 9
        </span>
        <div className="flex min-w-0 flex-col gap-1">
          <label htmlFor="whatsappArea" className="text-base font-bold leading-tight text-foreground">
            Cód. de área
            <span className="block font-normal text-muted-foreground">sin el 0</span>
          </label>
          <Input
            id="whatsappArea"
            name="whatsappArea"
            inputMode="numeric"
            autoComplete="tel-area-code"
            maxLength={6}
            placeholder="379"
            defaultValue={valores.area}
            onChange={(e) => setArea(e.target.value)}
            aria-invalid={errorEnArgentina || undefined}
            aria-describedby={describedBy}
          />
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <label htmlFor="whatsappNumero" className="text-base font-bold leading-tight text-foreground">
            Número
            <span className="block font-normal text-muted-foreground">sin el 15</span>
          </label>
          <Input
            id="whatsappNumero"
            name="whatsappNumero"
            inputMode="numeric"
            autoComplete="tel-local"
            maxLength={12}
            placeholder="4112233"
            defaultValue={valores.numero}
            onChange={(e) => setNumero(e.target.value)}
            aria-invalid={errorEnArgentina || undefined}
            aria-describedby={describedBy}
          />
        </div>
      </div>

      {/* role="status": el lector de pantalla anuncia la vista previa cuando cambia. */}
      <div role="status" aria-live="polite">
        {vistaPrevia && (
          <p className="vista-previa flex items-center gap-2 rounded-xl px-4 py-3 text-base">
            <CircleCheck aria-hidden className="size-5 shrink-0" />
            <span>
              Así lo vamos a guardar: <strong className="whitespace-nowrap">{vistaPrevia}</strong>
            </span>
          </p>
        )}
      </div>

      <details className="desplegable group" open={Boolean(valores.exterior) || undefined}>
        <summary className="inline-flex min-h-12 cursor-pointer items-center gap-2 text-base font-bold text-foreground underline underline-offset-4">
          ¿Tu número no es de Argentina?
        </summary>
        <div className="mt-3 flex flex-col gap-2">
          <label htmlFor="whatsappExterior" className="text-base font-bold text-foreground">
            Número con el código de tu país
          </label>
          <p id="whatsapp-exterior-ayuda" className="text-base text-muted-foreground">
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
