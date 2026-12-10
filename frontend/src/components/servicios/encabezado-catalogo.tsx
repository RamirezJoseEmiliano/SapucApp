import { CircleUserRound } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import { Logo } from "@/components/marca/logo";
import { EnlaceIngresar } from "@/components/servicios/enlace-ingresar";
import { buttonVariants } from "@/components/ui/button";
import { RUTA_INICIO, RUTA_SERVICIOS } from "@/lib/rutas";
import { leerToken } from "@/lib/sesion";
import { tokenVencido } from "@/lib/token";
import { cn } from "@/lib/utils";

const CLASES_BOTON = cn(buttonVariants({ variant: "outline", size: "lg" }), "max-sm:px-3");

/**
 * Encabezado del catálogo, que es público (se puede mirar sin cuenta): el logo lleva al comienzo del catálogo
 * y a la derecha va «Ingresar» o, si ya hay sesión, «Mi cuenta».
 */
export function EncabezadoCatalogo() {
  return (
    <header className="border-b-2 border-border">
      {/* flex-wrap: en pantallas muy angostas el botón baja a otra línea en vez de salirse de la pantalla. */}
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-4 sm:px-8">
        <Link href={RUTA_SERVICIOS} aria-label="SapucApp: ver todos los servicios" className="rounded-xl">
          <Logo tono="claro" compacto />
        </Link>
        {/* Mira la cookie de la sesión, así que va en <Suspense>. Mientras tanto, un lugar del mismo tamaño. */}
        <Suspense fallback={<span aria-hidden className="block h-12 w-32" />}>
          <BotonCuenta />
        </Suspense>
      </div>
    </header>
  );
}

/**
 * Solo mira si hay una cookie de sesión sin vencer (igual que el proxy), sin preguntarle a la API:
 * alcanza para elegir el botón. Si el token ya no sirve, /inicio se encarga de mandar al login.
 */
async function BotonCuenta() {
  const token = await leerToken();

  if (token && !tokenVencido(token)) {
    return (
      <Link href={RUTA_INICIO} className={CLASES_BOTON}>
        <CircleUserRound aria-hidden className="max-sm:hidden" />
        Mi cuenta
      </Link>
    );
  }

  return <EnlaceIngresar className={CLASES_BOTON} />;
}
