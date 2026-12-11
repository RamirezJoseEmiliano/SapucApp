import Link from "next/link";
import { Suspense } from "react";

import { BotonSalir } from "@/components/cuenta/boton-salir";
import { MenuCargando, MenuCuenta } from "@/components/cuenta/menu-cuenta";
import { Logo } from "@/components/marca/logo";
import { RUTA_INICIO } from "@/lib/rutas";
import { obtenerUsuarioActual } from "@/lib/usuario-actual";

/**
 * Encabezado de las páginas con sesión (/inicio, /mis-servicios...): el logo lleva al inicio y al lado va
 * el menú de la cuenta (los links según el tipo de cuenta, el nombre y «Cerrar sesión»).
 * El logo aparece al instante; el menú lee la sesión, así que va dentro de <Suspense> (mientras tanto,
 * MenuCargando: el menú de la página anterior, o el lugar que va a ocupar).
 */
export function EncabezadoCuenta() {
  return (
    <header className="relative border-b-2 border-border">
      {/* flex-wrap: desde 768px los links van en una segunda fila; en pantallas muy angostas, el botón baja
          a otra línea en vez de salirse de la pantalla. "relative" (arriba): el panel del celular se abre debajo. */}
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-4 sm:px-8">
        <Link href={RUTA_INICIO} aria-label="SapucApp: ir a tu inicio" className="rounded-xl">
          <Logo tono="claro" compacto />
        </Link>
        <Suspense fallback={<MenuCargando />}>
          <MenuDelUsuario />
        </Suspense>
      </div>
    </header>
  );
}

/** El tipo de cuenta y el nombre salen de obtenerUsuarioActual(), como en el inicio. */
async function MenuDelUsuario() {
  const usuario = await obtenerUsuarioActual();
  // La API no respondió: no sabemos qué links mostrar, pero «Cerrar sesión» siempre tiene que estar.
  if (!usuario) return <BotonSalir />;
  return <MenuCuenta rol={usuario.rol} nombre={usuario.nombre} />;
}
