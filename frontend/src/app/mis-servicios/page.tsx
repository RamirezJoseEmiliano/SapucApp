import type { Metadata } from "next";
import { Suspense } from "react";

import { EnlaceVolver } from "@/components/cuenta/avisos";
import { ListaMisServicios, ListaMisServiciosCargando } from "@/components/mis-servicios/lista-mis-servicios";
import { RUTA_INICIO } from "@/lib/rutas";

export const metadata: Metadata = { title: "Mis servicios" };

// El título y la bajada no dependen de nadie: aparecen al instante.
// La lista lee la sesión y la URL, así que va dentro de <Suspense> y llega enseguida después.
export default function PaginaMisServicios({ searchParams }: PageProps<"/mis-servicios">) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 pt-6 pb-14 sm:px-8 lg:pt-8">
      <EnlaceVolver href={RUTA_INICIO}>Volver a tu inicio</EnlaceVolver>
      <div>
        <h1 className="font-display text-[2.125rem] leading-[1.1] font-semibold tracking-[-0.01em] lg:text-[2.75rem]">
          Mis servicios
        </h1>
        <p className="mt-3 text-xl leading-normal text-pretty text-muted-foreground">
          Todo lo que publicaste y en qué estado está cada cosa.
        </p>
      </div>

      <Suspense fallback={<ListaMisServiciosCargando />}>
        <ListaMisServicios searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
