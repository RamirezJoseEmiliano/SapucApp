import { urlServicio } from "@/lib/catalogo";
import { LIMITES_CORRIENTES } from "@/lib/localidades";
import type { CategoriaServicio, FiltrosCatalogo, ServicioDto } from "@/types/servicios";

// El mapa de /mapa: qué necesita de cada servicio y cómo se juntan los alfileres que quedan muy cerca.
// Al navegador le mandamos solo lo que muestra el mapa (no la descripción ni las fechas): así la página pesa menos.

/** Un servicio en el mapa: dónde está y lo que muestra su cartel (el popup). */
export interface ServicioEnMapa {
  id: number;
  titulo: string;
  categoria: CategoriaServicio;
  precio: number;
  /** La primera foto. Si no tiene (o no carga), se ve el dibujo de la categoría, como en el catálogo. */
  foto?: string;
  /** El detalle del servicio, con los filtros de la búsqueda (igual que las tarjetas del catálogo). */
  href: string;
  latitud: number;
  longitud: number;
}

/**
 * Un alfiler del mapa. Casi siempre tiene un solo servicio, pero puede tener varios: los que en la pantalla
 * quedarían uno encima del otro (porque están muy cerca o porque el prestador no cargó la ubicación exacta y
 * guardamos el centro de la localidad). Así ninguno queda escondido debajo de otro.
 */
export interface GrupoEnMapa {
  /** Los números de sus servicios ("2-4"): identifican al alfiler (sirve de key en React). */
  clave: string;
  /** Dónde se dibuja: en el lugar del primer servicio del grupo. */
  latitud: number;
  longitud: number;
  servicios: ServicioEnMapa[];
}

/**
 * El alto del mapa (y el de su lugar mientras carga, para que la página no salte).
 * En el celular deja un 30% de la pantalla libre: con el dedo sobre el mapa se mueve el mapa, así que hace falta
 * lugar afuera para poder bajar la página. "svh" es el alto de la pantalla con la barra del navegador a la vista:
 * no cambia cuando esa barra aparece o se esconde (con "dvh", el mapa cambiaría de alto mientras bajás).
 */
export const ALTO_MAPA = "h-[70svh] min-h-[26rem] max-h-[44rem] lg:h-[38rem]";

/** Si no hay ningún alfiler para mostrar, el mapa muestra toda la provincia: [[sur, oeste], [norte, este]]. */
export const LIMITES_PROVINCIA: [[number, number], [number, number]] = [
  [LIMITES_CORRIENTES.latitudMinima, LIMITES_CORRIENTES.longitudMinima],
  [LIMITES_CORRIENTES.latitudMaxima, LIMITES_CORRIENTES.longitudMaxima],
];

/** 0, 0 es el medio del océano: quiere decir que no se cargó la ubicación (igual que en el detalle del servicio). */
export function tieneUbicacion({ latitud, longitud }: { latitud: number; longitud: number }): boolean {
  return (
    Number.isFinite(latitud) &&
    Number.isFinite(longitud) &&
    Math.abs(latitud) <= 90 &&
    Math.abs(longitud) <= 180 &&
    !(latitud === 0 && longitud === 0)
  );
}

/**
 * Los servicios del catálogo que se pueden marcar en el mapa. Los que no tienen ubicación no se pueden marcar:
 * los contamos aparte para avisar que están en la lista.
 */
export function serviciosDelMapa(
  servicios: ServicioDto[],
  filtros: FiltrosCatalogo,
): { enMapa: ServicioEnMapa[]; sinUbicacion: number } {
  const enMapa = servicios.filter(tieneUbicacion).map(
    (servicio): ServicioEnMapa => ({
      id: servicio.id,
      titulo: servicio.titulo,
      categoria: servicio.categoria,
      precio: servicio.precio,
      foto: servicio.fotos[0],
      href: urlServicio(servicio.id, filtros),
      latitud: servicio.latitud,
      longitud: servicio.longitud,
    }),
  );
  return { enMapa, sinUbicacion: servicios.length - enMapa.length };
}

/**
 * Junta en un mismo alfiler los servicios que en la pantalla quedarían a menos de `distancia` píxeles (uno
 * tapando al otro). `enPantalla` dice en qué píxel cae cada servicio con el zoom de ese momento: al acercar el
 * mapa se separan y al alejarlo se vuelven a juntar.
 * Recorre los servicios en orden: cada uno se suma al primer alfiler que tenga cerca o, si no hay, arma uno nuevo.
 */
export function agruparServicios(
  servicios: ServicioEnMapa[],
  enPantalla: (servicio: ServicioEnMapa) => { x: number; y: number },
  distancia: number,
): GrupoEnMapa[] {
  const alfileres: { punto: { x: number; y: number }; servicios: ServicioEnMapa[] }[] = [];

  for (const servicio of servicios) {
    const punto = enPantalla(servicio);
    const cercano = alfileres.find(
      (alfiler) => Math.hypot(alfiler.punto.x - punto.x, alfiler.punto.y - punto.y) < distancia,
    );
    if (cercano) cercano.servicios.push(servicio);
    else alfileres.push({ punto, servicios: [servicio] });
  }

  return alfileres.map(({ servicios: delGrupo }) => ({
    clave: delGrupo.map((servicio) => servicio.id).join("-"),
    latitud: delGrupo[0].latitud,
    longitud: delGrupo[0].longitud,
    servicios: delGrupo,
  }));
}
