"use client";

import { CircleCheck, Info } from "lucide-react";
import { useSearchParams } from "next/navigation";

/**
 * Aviso arriba del login según cómo llegó la persona:
 * - ?salida=1         → cerró sesión (le confirmamos que salió bien).
 * - ?sesion=vencida   → su sesión ya no servía y la cerramos.
 * Lee la URL, así que se usa dentro de <Suspense>.
 */
export function AvisoAcceso() {
  const parametros = useSearchParams();

  if (parametros.get("salida") === "1") {
    return (
      <p role="status" className="aviso aviso-exito flex items-start gap-3 rounded-2xl p-4 text-lg">
        <CircleCheck aria-hidden className="mt-0.5 size-6 shrink-0" />
        <span>
          <strong>Cerraste sesión.</strong> ¡Hasta pronto!
        </span>
      </p>
    );
  }

  if (parametros.get("sesion") === "vencida") {
    return (
      <p role="status" className="aviso aviso-info flex items-start gap-3 rounded-2xl p-4 text-lg">
        <Info aria-hidden className="mt-0.5 size-6 shrink-0" />
        <span>
          <strong>Por seguridad cerramos tu sesión.</strong> Ingresá de nuevo para seguir.
        </span>
      </p>
    );
  }

  return null;
}
