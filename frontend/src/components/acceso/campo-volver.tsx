"use client";

import { useSearchParams } from "next/navigation";

/**
 * Campo oculto con la página a la que quería ir la persona antes de que le pidiéramos ingresar
 * (el proxy la agrega a la URL como ?volver=/...). La Server Action la valida antes de usarla.
 * Lee la URL, así que se usa dentro de <Suspense>.
 */
export function CampoVolver() {
  const volver = useSearchParams().get("volver");
  if (!volver) return null;
  return <input type="hidden" name="volver" value={volver} />;
}
