import { io } from "next/cache";

import { FormularioBuscador } from "@/components/servicios/formulario-buscador";
import { opcionesDeFiltros } from "@/lib/catalogo";
import { hoyEnArgentina } from "@/lib/fechas";
import { listarServicios } from "@/services/servicios";

/**
 * El buscador del catálogo. Las zonas y los días que ofrece salen del catálogo completo (sin filtros):
 * es el mismo pedido que hace la lista cuando no hay filtros, así que la API se consulta una sola vez.
 * Llama a la API, así que se usa dentro de <Suspense>.
 */
export async function Buscador() {
  // Vamos a leer la fecha de hoy: io() le avisa a Next que esta parte se arma en cada visita.
  await io();
  const hoy = hoyEnArgentina();

  const resultado = await listarServicios({});
  // Si la API no responde, igual se puede elegir qué buscar; el aviso del problema lo muestra la lista.
  const { zonas, fechas } = resultado.ok ? opcionesDeFiltros(resultado.datos, hoy) : { zonas: [], fechas: [] };

  return <FormularioBuscador zonas={zonas} fechas={fechas} hoy={hoy} />;
}

/**
 * Mientras llegan las zonas y los días: una caja del mismo alto que el formulario, para que nada salte.
 * Altos medidos en el navegador, sin filtros: unos 908 px en el celular, 617 en la tablet y 466 en la computadora.
 */
export function BuscadorCargando() {
  return (
    <div
      aria-hidden
      className="min-h-[56.75rem] rounded-3xl border-2 border-border bg-card md:min-h-[38.5rem] lg:min-h-[29rem]"
    />
  );
}
