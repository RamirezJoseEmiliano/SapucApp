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
  /** Color del cuadradito del ícono (clase de Tailwind). El ícono va en noche: contraste de 5:1 o más. */
  colorIcono: string;
}

export const CATEGORIAS: Record<CategoriaServicio, DatosCategoria> = {
  Pena: { nombre: "Peña", plural: "Peñas", icono: Music, colorIcono: "bg-coral" },
  Alojamiento: { nombre: "Alojamiento", plural: "Alojamientos", icono: BedDouble, colorIcono: "bg-lavanda" },
  Traslado: { nombre: "Traslado", plural: "Traslados", icono: Bus, colorIcono: "bg-naranja" },
  Guia: { nombre: "Guía", plural: "Guías", icono: MapIcon, colorIcono: "bg-sol" },
};

/** En este orden aparecen en el filtro. */
export const ORDEN_CATEGORIAS: CategoriaServicio[] = ["Pena", "Alojamiento", "Traslado", "Guia"];

/** true si el texto es una de las 4 categorías, tal como las escribe la API ("Pena", "Guia"...). */
export function esCategoria(texto: string): texto is CategoriaServicio {
  return (ORDEN_CATEGORIAS as string[]).includes(texto);
}
