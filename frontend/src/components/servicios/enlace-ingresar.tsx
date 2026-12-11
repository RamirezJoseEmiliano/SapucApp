"use client";

import { LogIn } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

import { RUTA_INGRESAR } from "@/lib/rutas";

/**
 * «Ingresar» con ?volver= la página actual: después de ingresar, la persona vuelve al mismo servicio
 * o a la misma búsqueda. (La Server Action del login revisa que sea una dirección de SapucApp.)
 * Lee la URL, así que se usa dentro de <Suspense>.
 */
export function EnlaceIngresar({ className }: { className?: string }) {
  const ruta = usePathname();
  const consulta = useSearchParams().toString();
  const volver = consulta ? `${ruta}?${consulta}` : ruta;

  return (
    <Link href={`${RUTA_INGRESAR}?${new URLSearchParams({ volver })}`} className={className}>
      <LogIn aria-hidden className="max-sm:hidden" />
      Ingresar
    </Link>
  );
}
