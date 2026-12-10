import { Suspense } from "react";

import { Buscador, BuscadorCargando } from "@/components/servicios/buscador";

// El catálogo está armado en dos partes:
// - Este layout: el título y el buscador. Al tocar «Buscar» solo cambian los filtros de la URL, y Next no vuelve
//   a armar el layout: el formulario queda quieto, con lo que la persona eligió.
// - page.tsx: la lista, que sí cambia con cada búsqueda (mientras llega, dice «Buscando servicios…»). En el
//   celular, Next además baja la pantalla hasta la lista, así se ve que algo pasó.
// "(catalogo)" va entre paréntesis para que no cuente en la dirección: la página sigue siendo /servicios,
// y el detalle (/servicios/[id]) queda fuera de este layout, sin el buscador.
export default function LayoutCatalogo({ children }: LayoutProps<"/servicios">) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 pt-6 pb-14 sm:px-8 lg:pt-10">
      <div>
        <h1 className="font-display text-[2.125rem] leading-[1.1] font-semibold tracking-[-0.01em] text-balance lg:text-[2.75rem]">
          Peñas, alojamientos, traslados y guías
        </h1>
        <p className="mt-3 max-w-[48rem] text-xl leading-normal text-pretty text-muted-foreground">
          Lo que ofrecen los prestadores de Corrientes. Elegí qué buscás, dónde y qué día, y tocá «Buscar».
        </p>
      </div>

      <Suspense fallback={<BuscadorCargando />}>
        <Buscador />
      </Suspense>

      {children}
    </main>
  );
}
