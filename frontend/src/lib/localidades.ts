// Localidades de Corrientes que ofrecemos al publicar un servicio.
// - La zona se guarda como "Localidad - Lugar" ("Corrientes Capital - Costanera"): así el filtro de zonas
//   del catálogo agrupa todo lo de una misma localidad (ver localidadDe en src/lib/catalogo.ts).
// - Las coordenadas son el centro APROXIMADO de cada localidad (con 2 decimales, ~1 km). Se usan cuando el
//   prestador no carga la ubicación exacta, para que el servicio no aparezca en el medio del mar en el mapa.

export interface Localidad {
  nombre: string;
  latitud: number;
  longitud: number;
}

/** De la A a la Z, como se muestran en la lista. */
export const LOCALIDADES: Localidad[] = [
  { nombre: "Bella Vista", latitud: -28.51, longitud: -59.04 },
  { nombre: "Colonia Carlos Pellegrini", latitud: -28.54, longitud: -57.17 },
  { nombre: "Corrientes Capital", latitud: -27.47, longitud: -58.83 },
  { nombre: "Curuzú Cuatiá", latitud: -29.79, longitud: -58.05 },
  { nombre: "Empedrado", latitud: -27.95, longitud: -58.8 },
  { nombre: "Esquina", latitud: -30.01, longitud: -59.53 },
  { nombre: "Gobernador Virasoro", latitud: -28.05, longitud: -56.02 },
  { nombre: "Goya", latitud: -29.14, longitud: -59.26 },
  { nombre: "Itatí", latitud: -27.27, longitud: -58.24 },
  { nombre: "Ituzaingó", latitud: -27.59, longitud: -56.69 },
  { nombre: "Mercedes", latitud: -29.18, longitud: -58.08 },
  { nombre: "Monte Caseros", latitud: -30.25, longitud: -57.64 },
  { nombre: "Paso de la Patria", latitud: -27.32, longitud: -58.58 },
  { nombre: "Paso de los Libres", latitud: -29.71, longitud: -57.09 },
  { nombre: "Saladas", latitud: -28.25, longitud: -58.62 },
  { nombre: "San Cosme", latitud: -27.37, longitud: -58.51 },
  { nombre: "Santo Tomé", latitud: -28.55, longitud: -56.04 },
  { nombre: "Yapeyú", latitud: -29.47, longitud: -56.82 },
];

export function buscarLocalidad(nombre: string): Localidad | undefined {
  return LOCALIDADES.find((localidad) => localidad.nombre === nombre);
}

/**
 * Un rectángulo que cubre toda la provincia (con un poco de margen).
 * Sirve para darnos cuenta si alguien pegó coordenadas de otro lado o se olvidó el signo menos.
 */
export const LIMITES_CORRIENTES = {
  latitudMinima: -31,
  latitudMaxima: -26.9,
  longitudMinima: -60,
  longitudMaxima: -55.5,
} as const;
