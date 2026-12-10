import type { Metadata } from "next";
import { Suspense } from "react";

import { Resultados, ResultadosCargando } from "@/components/servicios/resultados";

export const metadata: Metadata = { title: "Servicios" };

// La lista depende de los filtros de la URL y de la API, así que va en <Suspense>:
// mientras llega (también después de cada «Buscar») se ve «Buscando servicios…».
// El título y el buscador están en (catalogo)/layout.tsx.
export default function PaginaServicios({ searchParams }: PageProps<"/servicios">) {
  return (
    <Suspense fallback={<ResultadosCargando />}>
      <Resultados searchParams={searchParams} />
    </Suspense>
  );
}
