import type { Metadata } from "next";
import { Suspense } from "react";

import { EncabezadoCuenta } from "@/components/cuenta/encabezado-cuenta";
import { Accesos, AccesosCargando } from "@/components/inicio/accesos";
import { DatoCultural } from "@/components/inicio/dato-cultural";
import { Saludo, SaludoCargando } from "@/components/inicio/saludo";

export const metadata: Metadata = { title: "Inicio" };

// Con Cache Components, todo lo que no depende del usuario (como el logo del encabezado) se prerenderiza y aparece
// al instante; lo que lee la sesión (el menú del encabezado, el saludo, los accesos y el dato cultural, que es solo
// para turistas) va dentro de <Suspense> y llega enseguida después.
export default function PaginaInicio({ searchParams }: PageProps<"/inicio">) {
  return (
    <div className="flex min-h-dvh flex-col">
      <EncabezadoCuenta />

      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-8 lg:py-10">
        {/* Título principal fijo (para lectores de pantalla): está aunque los datos todavía estén cargando. */}
        <h1 className="sr-only">Tu inicio en SapucApp</h1>

        <Suspense fallback={<SaludoCargando />}>
          <Saludo searchParams={searchParams} />
        </Suspense>

        {/* En computadora, la tarjeta de accesos va en la columna principal. Si hay una segunda tarjeta (el dato
            cultural, solo para turistas), se suma a la derecha con 24rem; si no, la de accesos ocupa todo el ancho. */}
        <div className="grid gap-6 lg:grid-flow-col lg:grid-cols-[minmax(0,1fr)] lg:auto-cols-[minmax(0,24rem)]">
          <Suspense fallback={<AccesosCargando />}>
            <Accesos />
          </Suspense>

          {/* Solo para turistas. Mientras carga no mostramos nada: a prestadores y administradores no les
              aparece un cartel que después se va. */}
          <Suspense fallback={null}>
            <DatoCultural />
          </Suspense>
        </div>
      </main>
    </div>
  );
}
