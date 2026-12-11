import { LogOut } from "lucide-react";
import Link from "next/link";

import { salir } from "@/actions/auth";
import { Logo } from "@/components/marca/logo";
import { buttonVariants } from "@/components/ui/button";
import { RUTA_INICIO } from "@/lib/rutas";
import { cn } from "@/lib/utils";

/**
 * Encabezado de las páginas con sesión (/inicio, /mis-servicios...): el logo lleva al inicio
 * y a la derecha está "Cerrar sesión". No lee la sesión, así que aparece al instante.
 */
export function EncabezadoCuenta() {
  return (
    <header className="border-b-2 border-border">
      {/* flex-wrap: en pantallas muy angostas el botón baja a otra línea en vez de salirse de la pantalla. */}
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-4 sm:px-8">
        <Link href={RUTA_INICIO} aria-label="SapucApp: ir a tu inicio" className="rounded-xl">
          <Logo tono="claro" compacto />
        </Link>
        {/* Un <form> con la Server Action: funciona aunque el JavaScript no haya cargado. */}
        <form action={salir}>
          <button
            type="submit"
            className={cn(buttonVariants({ variant: "outline", size: "lg" }), "max-sm:px-3")}
          >
            <LogOut aria-hidden className="max-sm:hidden" />
            Cerrar sesión
          </button>
        </form>
      </div>
    </header>
  );
}
