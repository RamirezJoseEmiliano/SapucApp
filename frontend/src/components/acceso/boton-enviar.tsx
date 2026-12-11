import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

interface BotonEnviarProps {
  enviando: boolean;
  children: ReactNode;
  /** Texto mientras espera, por ejemplo "Ingresando…". */
  textoEnviando: string;
}

/**
 * Botón principal del formulario. Mientras espera la respuesta:
 * - cambia el texto (así se sabe que algo está pasando),
 * - queda "aria-disabled" en vez de "disabled" para no perder el foco del teclado,
 * - y el formulario ignora otros clics (ver onSubmit en cada formulario).
 */
export function BotonEnviar({ enviando, children, textoEnviando }: BotonEnviarProps) {
  return (
    <Button
      type="submit"
      size="xl"
      aria-disabled={enviando}
      // En celulares chicos, un texto largo («Ingresar para reservar») baja a otro renglón en vez de ensanchar la
      // tarjeta y salirse del margen. Con menos relleno a los costados, a 360px todavía entra en uno.
      className="w-full max-sm:h-auto max-sm:min-h-15 max-sm:px-4 max-sm:py-2.5 max-sm:text-center max-sm:whitespace-normal"
    >
      {enviando ? (
        <>
          <Spinner aria-hidden className="size-6" />
          {textoEnviando}
        </>
      ) : (
        <>
          {children}
          <ArrowRight aria-hidden className="size-6" />
        </>
      )}
    </Button>
  );
}
