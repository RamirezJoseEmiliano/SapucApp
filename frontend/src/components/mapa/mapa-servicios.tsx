"use client";

import dynamic from "next/dynamic";

import { ALTO_MAPA, type ServicioEnMapa } from "@/lib/mapa";
import { cn } from "@/lib/utils";

// Leaflet usa cosas que solo existen en el navegador (la ventana, el tamaño de la pantalla), así que el mapa no se
// arma en el servidor (ssr: false) y se descarga aparte: el resto de la página no lo espera ni lo carga si no hace
// falta. Mientras llega, en su lugar hay un recuadro del mismo tamaño, para que la página no salte.
// (dynamic con ssr: false solo se puede usar en un componente de cliente: por eso este archivo es "use client".)
const MapaLeaflet = dynamic(() => import("@/components/mapa/mapa-leaflet").then((modulo) => modulo.MapaLeaflet), {
  ssr: false,
  loading: () => <MapaCargando />,
});

export function MapaServicios({ servicios }: { servicios: ServicioEnMapa[] }) {
  return <MapaLeaflet servicios={servicios} />;
}

/** El lugar del mapa mientras se descarga. */
export function MapaCargando() {
  return (
    <div className={cn("grid place-items-center rounded-3xl border-2 border-border bg-muted p-6", ALTO_MAPA)}>
      <p className="flex items-center gap-3 text-xl">
        <span
          aria-hidden
          className="size-6 animate-spin rounded-full border-3 border-input/40 border-t-noche motion-reduce:animate-none"
        />
        Cargando el mapa…
      </p>
    </div>
  );
}
