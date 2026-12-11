import type { Metadata } from "next";
import { Suspense } from "react";

import { ResultadosMapa, ResultadosMapaCargando } from "@/components/mapa/resultados-mapa";
import { EncabezadoCatalogo } from "@/components/servicios/encabezado-catalogo";

export const metadata: Metadata = { title: "Mapa de servicios" };

// Los servicios del catálogo, en un mapa. Es pública como el catálogo (el proxy no pide sesión) y entiende los
// mismos filtros en la URL: /mapa?categoria=Pena&zona=Goya&fecha=2027-01-15 («Ver en el mapa» los pasa).
// El título se arma de antemano; los servicios dependen de la URL y de la API, así que van en <Suspense>.
export default function PaginaMapa({ searchParams }: PageProps<"/mapa">) {
  return (
    <div className="flex min-h-dvh flex-col">
      <EncabezadoCatalogo />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 pt-6 pb-14 sm:px-8 lg:pt-10">
        <div>
          <h1 className="font-display text-[2.125rem] leading-[1.1] font-semibold tracking-[-0.01em] text-balance lg:text-[2.75rem]">
            Mapa de servicios
          </h1>
          <p className="mt-3 max-w-[48rem] text-xl leading-normal text-pretty text-muted-foreground">
            Cada alfiler es un servicio. Tocalo para ver la foto, el precio y el enlace para reservar.
          </p>
        </div>

        <Suspense fallback={<ResultadosMapaCargando />}>
          <ResultadosMapa searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}
