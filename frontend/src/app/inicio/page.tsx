import type { Metadata } from "next";
import { Suspense } from "react";

import { EncabezadoCuenta } from "@/components/cuenta/encabezado-cuenta";
import { Proximamente, ProximamenteCargando } from "@/components/inicio/proximamente";
import { Saludo, SaludoCargando } from "@/components/inicio/saludo";

export const metadata: Metadata = { title: "Inicio" };

// Con Cache Components, todo lo que no depende del usuario (encabezado, dato cultural) se prerenderiza
// y aparece al instante; lo que lee la sesión va dentro de <Suspense> y llega enseguida después.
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

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]">
          <Suspense fallback={<ProximamenteCargando />}>
            <Proximamente />
          </Suspense>

          <section aria-labelledby="sabias-que" className="rounded-3xl bg-sol p-6 text-noche sm:p-8">
            <h2 id="sabias-que" className="font-display text-3xl font-semibold">
              ¿Sabías que…?
            </h2>
            <p className="mt-3 text-lg leading-relaxed">
              Desde 2020, el chamamé es <strong>Patrimonio Cultural Inmaterial de la Humanidad</strong>{" "}
              (UNESCO). Y su grito, el sapucay, puede ser de alegría, de pena o de coraje.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
