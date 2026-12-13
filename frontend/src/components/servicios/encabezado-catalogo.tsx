import { CircleUserRound } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import { MenuCargando, MenuCuenta } from "@/components/cuenta/menu-cuenta";
import { Logo } from "@/components/marca/logo";
import { EnlaceIngresar } from "@/components/servicios/enlace-ingresar";
import { buttonVariants } from "@/components/ui/button";
import { RUTA_INICIO, RUTA_SERVICIOS } from "@/lib/rutas";
import { leerToken } from "@/lib/sesion";
import { tokenVencido } from "@/lib/token";
import { obtenerUsuarioSiHay } from "@/lib/usuario-actual";
import { cn } from "@/lib/utils";

const CLASES_BOTON = cn(buttonVariants({ variant: "outline", size: "lg" }), "max-sm:px-3");

/**
 * Encabezado del catálogo, que es público (se puede mirar sin cuenta): el logo lleva al comienzo del catálogo.
 * Sin sesión, a la derecha va «Ingresar»; con sesión, el mismo menú de la cuenta que en las demás páginas
 * (así, por ejemplo, el turista ve marcado «Buscar servicios»).
 */
export function EncabezadoCatalogo() {
  return (
    <header className="relative border-b-2 border-border">
      {/* flex-wrap: en pantallas muy angostas el botón baja a otra línea en vez de salirse de la pantalla.
          "relative": con sesión, el panel del menú del celular se abre debajo del encabezado. */}
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-4 sm:px-8">
        <Link href={RUTA_SERVICIOS} aria-label="SapucApp: ver todos los servicios" className="rounded-xl">
          <Logo tono="claro" compacto />
        </Link>
        {/* Mira la cookie de la sesión, así que va en <Suspense>. Mientras tanto: si venís de una página con el
            menú, el mismo menú (así no salta); si no, un lugar del tamaño del botón. */}
        <Suspense fallback={<MenuCargando unaFila />}>
          <CuentaCatalogo />
        </Suspense>
      </div>
    </header>
  );
}

/**
 * Primero solo mira si hay una cookie de sesión sin vencer (igual que el proxy): sin sesión va «Ingresar»,
 * sin preguntarle nada a la API. Con sesión, el menú, que sí necesita el nombre y el tipo de cuenta.
 */
async function CuentaCatalogo() {
  const token = await leerToken();
  if (!token || tokenVencido(token)) return <EnlaceIngresar className={CLASES_BOTON} />;

  return (
    <Suspense fallback={<MenuCargando />}>
      <MenuCatalogo />
    </Suspense>
  );
}

/**
 * Es una página pública: por eso obtenerUsuarioSiHay(), que nunca manda al login.
 * Si la API no respondió (o el token ya no sirve), queda «Mi cuenta», como antes: /inicio se encarga del resto.
 */
async function MenuCatalogo() {
  const usuario = await obtenerUsuarioSiHay();
  if (usuario) return <MenuCuenta rol={usuario.rol} nombre={usuario.nombre} />;

  return (
    <Link href={RUTA_INICIO} className={CLASES_BOTON}>
      <CircleUserRound aria-hidden className="max-sm:hidden" />
      Mi cuenta
    </Link>
  );
}
