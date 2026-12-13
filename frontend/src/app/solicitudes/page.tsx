import type { Metadata } from "next";
import { Suspense } from "react";

import { EnlaceVolver } from "@/components/cuenta/avisos";
import { EncabezadoCuenta } from "@/components/cuenta/encabezado-cuenta";
import { ListaCargando } from "@/components/reservas/lista-cargando";
import { ListaSolicitudes } from "@/components/reservas/lista-solicitudes";
import { RUTA_INICIO } from "@/lib/rutas";

export const metadata: Metadata = { title: "Solicitudes recibidas" };

// El logo del encabezado, el título y la bajada no dependen de nadie: aparecen al instante.
// La lista lee la sesión y la URL, y el menú del encabezado lee la sesión: van dentro de <Suspense> y llegan
// enseguida después.
// El proxy ya manda al login a quien entra sin sesión (ver RUTAS_PROTEGIDAS en src/lib/rutas.ts).
export default function PaginaSolicitudes({ searchParams }: PageProps<"/solicitudes">) {
  return (
    <div className="flex min-h-dvh flex-col">
      <EncabezadoCuenta />

      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 pt-6 pb-14 sm:px-8 lg:pt-8">
        <EnlaceVolver href={RUTA_INICIO}>Volver a tu inicio</EnlaceVolver>
        <div>
          <h1 className="font-display text-[2.125rem] leading-[1.1] font-semibold tracking-[-0.01em] lg:text-[2.75rem]">
            Solicitudes recibidas
          </h1>
          <p className="mt-3 text-xl leading-normal text-pretty text-muted-foreground">
            Los pedidos de reserva de tus servicios. Respondé cada uno para que la persona sepa si tiene lugar.
          </p>
        </div>

        <Suspense fallback={<ListaCargando texto="Cargando los pedidos…" />}>
          <ListaSolicitudes searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}
