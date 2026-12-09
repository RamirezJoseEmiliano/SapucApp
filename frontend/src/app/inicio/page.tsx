import { LogOut } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";

import { salir } from "@/actions/auth";
import { Proximamente, ProximamenteCargando } from "@/components/inicio/proximamente";
import { Saludo, SaludoCargando } from "@/components/inicio/saludo";
import { Logo } from "@/components/marca/logo";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Inicio" };

// Con Cache Components, todo lo que no depende del usuario (encabezado, dato cultural) se prerenderiza
// y aparece al instante; lo que lee la sesión va dentro de <Suspense> y llega enseguida después.
export default function PaginaInicio({ searchParams }: PageProps<"/inicio">) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b-2 border-border">
        {/* flex-wrap: en pantallas muy angostas el botón baja a otra línea en vez de salirse de la pantalla. */}
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-4 sm:px-8">
          <Logo tono="claro" compacto />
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
