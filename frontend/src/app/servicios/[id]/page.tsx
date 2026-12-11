import type { Metadata } from "next";
import { Suspense } from "react";

import { DetalleCargando, DetalleServicio } from "@/components/servicios/detalle-servicio";
import { leerIdServicio } from "@/lib/catalogo";
import { obtenerServicio } from "@/services/servicios";

// El título de la pestaña es el nombre del servicio («Peña La Chamamecera · SapucApp»).
// El detalle pide el mismo servicio, pero obtenerServicio guarda la respuesta durante la visita:
// la API se llama una sola vez.
export async function generateMetadata({ params }: PageProps<"/servicios/[id]">): Promise<Metadata> {
  const id = leerIdServicio((await params).id);
  if (id === null) return { title: "Servicio no encontrado" };

  const resultado = await obtenerServicio(id);
  if (resultado.ok) return { title: resultado.datos.titulo };
  return { title: resultado.error.status === 404 ? "Servicio no encontrado" : "Servicio" };
}

// Lo que depende de la dirección (qué servicio es) y de la API va en <Suspense>: mientras llega,
// se ve «Cargando el servicio…» y el enlace para volver ya funciona.
export default function PaginaServicio({ params, searchParams }: PageProps<"/servicios/[id]">) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 pt-6 pb-14 sm:px-8 lg:pt-8">
      <Suspense fallback={<DetalleCargando />}>
        <DetalleServicio params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
