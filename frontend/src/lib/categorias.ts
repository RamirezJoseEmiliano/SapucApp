import { BedDouble, Bus, MapIcon, Music, type LucideIcon } from "lucide-react";

import type { CategoriaServicio } from "@/types/servicios";

// Cómo se muestra cada categoría. La API manda "Pena" y "Guia" (sin ñ ni tilde, como el enum de C#);
// a la persona siempre le mostramos "Peña" y "Guía".
// Los íconos son los mismos que usa "Lo que se viene" en /inicio.

interface DatosCategoria {
  /** Para una tarjeta: "Peña". */
  nombre: string;
  /** Para el filtro: "Peñas". */
  plural: string;
  icono: LucideIcon;
}

export const CATEGORIAS: Record<CategoriaServicio, DatosCategoria> = {
  Pena: { nombre: "Peña", plural: "Peñas", icono: Music },
  Alojamiento: { nombre: "Alojamiento", plural: "Alojamientos", icono: BedDouble },
  Traslado: { nombre: "Traslado", plural: "Traslados", icono: Bus },
  Guia: { nombre: "Guía", plural: "Guías", icono: MapIcon },
};

/** En este orden aparecen en el filtro. */
export const ORDEN_CATEGORIAS: CategoriaServicio[] = ["Pena", "Alojamiento", "Traslado", "Guia"];

/** true si el texto es una de las 4 categorías, tal como las escribe la API ("Pena", "Guia"...). */
export function esCategoria(texto: string): texto is CategoriaServicio {
  return (ORDEN_CATEGORIAS as string[]).includes(texto);
}
