"use client";

import { Check, X } from "lucide-react";
import { useActionState, useEffect, useId, useRef, useState, type MouseEvent } from "react";
import { flushSync } from "react-dom";

import { moderarPublicacion } from "@/actions/servicios";
import { ResumenErrores } from "@/components/acceso/resumen-errores";
import { buttonVariants } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import type { EstadoFormulario } from "@/types/formularios";

const ESTADO_INICIAL: EstadoFormulario<never> = {};

type Decision = "aprobar" | "rechazar";

// Los mismos botones que «Confirmar» y «Rechazar» de «Solicitudes recibidas».
const PRINCIPAL = cn(buttonVariants({ size: "xl" }), "max-sm:w-full");
const SECUNDARIO = cn(buttonVariants({ variant: "outline", size: "xl" }), "max-sm:w-full");
// Rojo lleno para el «Sí, rechazar»: el texto blanco encima da 8.5:1.
const PELIGRO = cn(
  buttonVariants({ size: "xl" }),
  "bg-destructive text-white hover:bg-[color-mix(in_oklch,var(--destructive),black_15%)] max-sm:w-full",
);

interface BotonesModeracionProps {
  servicioId: number;
  /** Primer nombre del prestador, para explicar qué ve si se rechaza («Carlos la va a ver…»). */
  prestador: string;
}

/**
 * «Aprobar» y «Rechazar» una publicación (PATCH /api/servicios/{id}/moderacion, con la Server Action
 * moderarPublicacion). Antes de rechazar pregunta si está seguro: la publicación sale de la lista y desde acá no se
 * puede volver atrás. Sin JavaScript, «Rechazar» envía directo (así el formulario funciona igual). Si sale bien,
 * la página vuelve con el aviso de cómo quedó; si no, el aviso aparece acá, arriba de los botones.
 */
export function BotonesModeracion({ servicioId, prestador }: BotonesModeracionProps) {
  const [estado, accion, enviando] = useActionState(moderarPublicacion, ESTADO_INICIAL);
  const [preguntando, setPreguntando] = useState(false);
  // Qué botón tocó, para decir «Aprobando…» o «Rechazando…» mientras espera.
  const [decision, setDecision] = useState<Decision | null>(null);
  const avisoRef = useRef<HTMLDivElement>(null);
  const preguntaRef = useRef<HTMLDivElement>(null);
  const rechazarRef = useRef<HTMLButtonElement>(null);
  const idPregunta = useId();

  // Si el servidor no pudo guardar la decisión, llevamos el cursor al aviso (el lector de pantalla lo lee).
  useEffect(() => {
    if (estado.mensaje) avisoRef.current?.focus();
  }, [estado]);

  function preguntar(evento: MouseEvent<HTMLButtonElement>) {
    evento.preventDefault(); // con JavaScript, primero preguntamos
    if (enviando) return;
    // flushSync dibuja la pregunta en el momento, para poder llevar el cursor ahí.
    flushSync(() => setPreguntando(true));
    preguntaRef.current?.focus();
  }

  function noRechazar() {
    if (enviando) return;
    flushSync(() => setPreguntando(false));
    rechazarRef.current?.focus();
  }

  const esperando = (cual: Decision) => enviando && decision === cual;

  return (
    <form
      action={accion}
      onSubmit={(evento) => {
        if (enviando) evento.preventDefault(); // evita decidir dos veces
      }}
      className="flex flex-col gap-4"
    >
      <input type="hidden" name="servicio" value={servicioId} />

      {estado.mensaje && !enviando && (
        <ResumenErrores ref={avisoRef} titulo="No pudimos guardar tu decisión">
          {estado.mensaje}
        </ResumenErrores>
      )}

      {preguntando ? (
        <div
          ref={preguntaRef}
          tabIndex={-1}
          role="group"
          aria-labelledby={idPregunta}
          className="flex flex-col gap-4 rounded-2xl border-2 border-destructive bg-error-suave p-4 outline-none focus-visible:foco sm:p-5"
        >
          <div className="flex flex-col gap-1">
            <p id={idPregunta} className="text-xl leading-snug font-bold">
              ¿Rechazás esta publicación?
            </p>
            <p className="text-lg leading-normal">
              No va a aparecer en el catálogo, y {prestador} la va a ver como «No aprobado» en «Mis servicios».
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {/* aria-disabled en vez de disabled mientras espera: así el cursor del teclado no se pierde. */}
            <button
              type="submit"
              name="decision"
              value="rechazar"
              onClick={() => setDecision("rechazar")}
              aria-disabled={enviando}
              className={PELIGRO}
            >
              {esperando("rechazar") ? (
                <>
                  <Spinner aria-hidden className="size-6" />
                  Rechazando…
                </>
              ) : (
                <>
                  <X aria-hidden />
                  Sí, rechazar
                </>
              )}
            </button>
            <button type="button" onClick={noRechazar} aria-disabled={enviando} className={SECUNDARIO}>
              No, volver
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <button
            type="submit"
            name="decision"
            value="aprobar"
            onClick={() => setDecision("aprobar")}
            aria-disabled={enviando}
            className={PRINCIPAL}
          >
            {esperando("aprobar") ? (
              <>
                <Spinner aria-hidden className="size-6" />
                Aprobando…
              </>
            ) : (
              <>
                <Check aria-hidden />
                Aprobar
              </>
            )}
          </button>
          <button
            ref={rechazarRef}
            type="submit"
            name="decision"
            value="rechazar"
            onClick={preguntar}
            aria-disabled={enviando}
            className={SECUNDARIO}
          >
            <X aria-hidden />
            Rechazar
          </button>
        </div>
      )}
    </form>
  );
}
