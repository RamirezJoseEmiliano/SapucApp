// Datos de ejemplo de servicios, mientras no existan GET /api/servicios y GET /api/servicios/{id}
// (son tareas de Hernán y Ramiro). Tienen la misma forma que lo que va a mandar la API.
// - Los ids 1 a 6 son los servicios de docs/seed.sql (mismos títulos, precios, zonas y prestadores).
//   El 5 está pendiente de aprobación y el 6 está pausado: como en la API, no aparecen en el catálogo.
// - Del 7 en adelante son inventados, para tener de todo: varias zonas, fechas agotadas, pocos lugares...
// - Ninguno trae fotos: las tarjetas muestran el dibujo de su categoría.
// Cuando la API esté lista, este archivo se borra (ver src/services/servicios.ts).

import type { DisponibilidadDto, FiltrosCatalogo, ServicioDto } from "@/types/servicios";

/** Lo que tienen en común los servicios que se ven en el catálogo. */
const PUBLICADO = {
  fechaCupos: null,
  cuposDisponibles: null,
  estadoModeracion: "Aprobado",
  estadoPublicacion: "Activa",
} satisfies Partial<ServicioDto>;

/** Un día con lugares: si no se dice cuántos quedan libres, están todos libres. */
function dia(fecha: string, cupoTotal: number, cuposDisponibles = cupoTotal): DisponibilidadDto {
  return { fecha, cupoTotal, cuposDisponibles };
}

const SERVICIOS_DE_EJEMPLO: ServicioDto[] = [
  {
    ...PUBLICADO,
    id: 1,
    titulo: "Cabaña frente a los Esteros del Iberá",
    descripcion:
      "Cabaña equipada para 4 personas con desayuno regional incluido.\nEstá a 200 metros de la laguna: desde la galería se ven los carpinchos al atardecer. Tiene aire acondicionado, cocina completa y lugar para estacionar.",
    categoria: "Alojamiento",
    precio: 45000,
    fotos: [],
    zona: "Colonia Carlos Pellegrini",
    latitud: -28.5361,
    longitud: -57.1725,
    disponibilidades: [
      dia("2026-12-18", 4),
      dia("2026-12-19", 4, 0),
      dia("2027-01-09", 4, 2),
      dia("2027-01-10", 4),
      dia("2027-01-16", 4),
    ],
    nombrePrestador: "Carlos Gómez",
  },
  {
    ...PUBLICADO,
    id: 2,
    titulo: "Peña Chamamecera La Bailanta",
    descripcion:
      "Noche de música litoraleña en vivo, sapucay, baile tradicional y comidas típicas correntinas (mbaypú y chipá mbocá).\nAbre a las 21. Hay mesas para grupos grandes y lugar de sobra para bailar.",
    categoria: "Pena",
    precio: 15000,
    fotos: [],
    zona: "Corrientes Capital - Costanera",
    latitud: -27.469213,
    longitud: -58.830635,
    disponibilidades: [
      dia("2026-12-11", 40, 12),
      dia("2026-12-12", 40, 0),
      dia("2026-12-18", 40, 25),
      dia("2026-12-19", 40, 3),
      dia("2027-01-15", 40),
      dia("2027-01-16", 40),
    ],
    nombrePrestador: "Ramón Benítez - Chamamé y Peñas",
  },
  {
    ...PUBLICADO,
    id: 3,
    titulo: "Excursión Guiada en Lancha - Portal Laguna Iberá",
    descripcion:
      "Recorrido de 3 horas con guía baqueano habilitado para avistaje de yacarés, carpinchos y ciervos de los pantanos.\nIncluye chaleco salvavidas y binoculares. Sale del muelle a las 8 y a las 16.",
    categoria: "Guia",
    precio: 32000,
    fotos: [],
    zona: "Colonia Carlos Pellegrini - Iberá",
    latitud: -28.5458,
    longitud: -57.1942,
    disponibilidades: [
      dia("2026-12-12", 12, 5),
      dia("2026-12-13", 12),
      dia("2027-01-09", 12),
      dia("2027-01-10", 12),
    ],
    nombrePrestador: "Carlos Gómez",
  },
  {
    ...PUBLICADO,
    id: 4,
    titulo: "Traslado Privado Aeropuerto Piragine Niveyro - Centro",
    descripcion:
      "Servicio puerta a puerta en vehículo climatizado desde el aeropuerto de Corrientes hacia hoteles céntricos.\nTe esperamos con un cartel con tu nombre. Viajan hasta 4 personas con su equipaje.",
    categoria: "Traslado",
    precio: 12000,
    fotos: [],
    zona: "Corrientes Capital - Aeropuerto",
    latitud: -27.4455,
    longitud: -58.7619,
    disponibilidades: [
      dia("2026-12-11", 8),
      dia("2026-12-12", 8, 6),
      dia("2026-12-18", 8),
      dia("2027-01-09", 8),
    ],
    nombrePrestador: "Ramón Benítez - Chamamé y Peñas",
  },
  {
    ...PUBLICADO,
    id: 5,
    titulo: "City Tour Histórico Casco Céntrico y Museos",
    descripcion:
      "Caminata guiada de 2 horas por Plaza 25 de Mayo, Iglesia de la Cruz de los Milagros y Museo de Artesanías.",
    categoria: "Guia",
    precio: 8500,
    fotos: [],
    zona: "Corrientes Capital - Centro",
    latitud: -27.4675,
    longitud: -58.8347,
    disponibilidades: [],
    nombrePrestador: "Ramón Benítez - Chamamé y Peñas",
    estadoModeracion: "Pendiente", // todavía no lo aprobó un administrador
  },
  {
    ...PUBLICADO,
    id: 6,
    titulo: "Paseo en Catamarán Atardecer en el Puente Belgrano",
    descripcion:
      "Navegación recreativa por el río Paraná al atardecer con degustación de bebidas regionales.",
    categoria: "Traslado",
    precio: 22000,
    fotos: [],
    zona: "Corrientes Capital - Puerto",
    latitud: -27.4751,
    longitud: -58.8462,
    disponibilidades: [],
    nombrePrestador: "Carlos Gómez",
    estadoPublicacion: "Pausada", // el prestador lo pausó
  },
  {
    ...PUBLICADO,
    id: 7,
    titulo: "Peña El Chamamecero",
    descripcion:
      "Noche de chamamé en vivo con cena regional y pista de baile.\nTocan conjuntos de la zona todos los fines de semana. La cena incluye empanadas, mbaypú y postre.",
    categoria: "Pena",
    precio: 18000,
    fotos: [],
    zona: "Corrientes Capital - Centro",
    latitud: -27.4692,
    longitud: -58.8306,
    disponibilidades: [
      dia("2026-12-12", 60, 18),
      dia("2026-12-19", 60),
      dia("2027-01-15", 10, 4),
      dia("2027-01-16", 6, 0),
    ],
    nombrePrestador: "Silvia Maidana",
  },
  {
    ...PUBLICADO,
    id: 8,
    titulo: "Peña Rancho de Don Aquino",
    descripcion:
      "Chamamé tradicional con músicos de Goya, empanadas de mandioca y baile hasta la medianoche.\nEs una peña familiar: vienen chicos y abuelos.",
    categoria: "Pena",
    precio: 14000,
    fotos: [],
    zona: "Goya - Centro",
    latitud: -29.14,
    longitud: -59.265,
    disponibilidades: [dia("2026-12-12", 50), dia("2026-12-19", 50, 22), dia("2027-01-09", 50)],
    nombrePrestador: "Néstor Aquino",
  },
  {
    ...PUBLICADO,
    id: 9,
    titulo: "Peña Sapucay del Iberá",
    descripcion:
      "Guitarreada y chamamé en una casona de campo, con chipá caliente y mate cocido.\nSe hace en el patio, bajo los árboles.",
    categoria: "Pena",
    precio: 12000,
    fotos: [],
    zona: "Mercedes",
    latitud: -29.1833,
    longitud: -58.075,
    disponibilidades: [dia("2026-12-11", 30), dia("2026-12-18", 30, 9), dia("2027-01-08", 30)],
    nombrePrestador: "Mirta Ojeda",
  },
  {
    ...PUBLICADO,
    id: 10,
    titulo: "Hostería frente al Paraná",
    descripcion:
      "Habitaciones con vista al río, desayuno con chipá y pileta.\nEstá a 40 minutos de la ciudad de Corrientes y a una cuadra de la playa.",
    categoria: "Alojamiento",
    precio: 38000,
    fotos: [],
    zona: "Paso de la Patria - Costanera",
    latitud: -27.3167,
    longitud: -58.5833,
    disponibilidades: [
      dia("2026-12-11", 10, 4),
      dia("2026-12-12", 10, 0),
      dia("2026-12-13", 10, 6),
      dia("2026-12-18", 10),
      dia("2026-12-19", 10),
    ],
    nombrePrestador: "Julio Acosta",
  },
  {
    ...PUBLICADO,
    id: 11,
    titulo: "Casa de huéspedes en el centro histórico",
    descripcion:
      "Habitaciones dobles con baño privado, a dos cuadras de la peatonal Junín.\nIdeal para ir caminando a las peñas y a la costanera.",
    categoria: "Alojamiento",
    precio: 29000,
    fotos: [],
    zona: "Corrientes Capital - Centro",
    latitud: -27.466,
    longitud: -58.833,
    disponibilidades: [
      dia("2026-12-11", 6),
      dia("2026-12-12", 6, 1),
      dia("2026-12-18", 6),
      dia("2027-01-15", 6, 2),
      dia("2027-01-16", 6, 0),
    ],
    nombrePrestador: "Graciela Romero",
  },
  {
    ...PUBLICADO,
    id: 12,
    titulo: "Posada de campo Santa Rosa",
    descripcion:
      "Estancia con galería, caballos y comidas caseras.\nDesde la posada salen los traslados hacia los Esteros del Iberá.",
    categoria: "Alojamiento",
    precio: 41000,
    fotos: [],
    zona: "Mercedes - Zona rural",
    latitud: -29.21,
    longitud: -58.03,
    disponibilidades: [dia("2026-12-18", 8), dia("2026-12-19", 8), dia("2027-01-08", 8, 3)],
    nombrePrestador: "Hugo Cabral",
  },
  {
    ...PUBLICADO,
    id: 13,
    titulo: "Traslado Mercedes - Colonia Carlos Pellegrini",
    descripcion:
      "Camioneta 4x4 hasta los Esteros del Iberá por la ruta provincial 40: son 120 kilómetros, gran parte de ripio.\nSale de la terminal de ómnibus a las 11 y te deja en la puerta de tu alojamiento.",
    categoria: "Traslado",
    precio: 38000,
    fotos: [],
    zona: "Mercedes - Terminal",
    latitud: -29.187,
    longitud: -58.079,
    disponibilidades: [
      dia("2026-12-11", 6),
      dia("2026-12-13", 6, 2),
      dia("2026-12-18", 6),
      dia("2027-01-08", 6),
    ],
    nombrePrestador: "Hugo Cabral",
  },
  {
    ...PUBLICADO,
    id: 14,
    titulo: "Combi a las noches de chamamé del anfiteatro",
    descripcion:
      "Ida y vuelta desde la plaza 25 de Mayo hasta el anfiteatro Mario del Tránsito Cocomarola.\nSale a las 20.30 y vuelve después del último conjunto.",
    categoria: "Traslado",
    precio: 6000,
    fotos: [],
    zona: "Corrientes Capital - Centro",
    latitud: -27.4675,
    longitud: -58.8347,
    disponibilidades: [dia("2027-01-15", 15), dia("2027-01-16", 15, 7), dia("2027-01-17", 15, 0)],
    nombrePrestador: "Ramón Benítez - Chamamé y Peñas",
  },
  {
    ...PUBLICADO,
    id: 15,
    titulo: "Pesca del dorado con guía",
    descripcion:
      "Salida de pesca embarcada con guía, lancha equipada y carnada incluida. La pesca es con devolución.\nSale a las 6 de la mañana y vuelve al mediodía.",
    categoria: "Guia",
    precio: 55000,
    fotos: [],
    zona: "Paso de la Patria",
    latitud: -27.3167,
    longitud: -58.5833,
    disponibilidades: [dia("2026-12-12", 3), dia("2026-12-13", 3, 0), dia("2026-12-19", 3)],
    nombrePrestador: "Julio Acosta",
  },
  {
    ...PUBLICADO,
    id: 16,
    titulo: "Caminata por el casco histórico de Goya",
    descripcion:
      "Recorrido a pie de 2 horas por la plaza principal, la catedral y el puerto.\nVamos a paso tranquilo, con paradas a la sombra.",
    categoria: "Guia",
    precio: 9000,
    fotos: [],
    zona: "Goya - Centro",
    latitud: -29.142,
    longitud: -59.263,
    disponibilidades: [dia("2026-12-12", 20), dia("2026-12-19", 20)],
    nombrePrestador: "Néstor Aquino",
  },
  {
    ...PUBLICADO,
    id: 17,
    titulo: "Avistaje de aves al amanecer",
    descripcion:
      "Caminata suave por los senderos del Iberá con un guía que conoce más de 300 especies de aves.\nPrestamos binoculares.",
    categoria: "Guia",
    precio: 27000,
    fotos: [],
    zona: "Colonia Carlos Pellegrini - Iberá",
    latitud: -28.54,
    longitud: -57.18,
    disponibilidades: [dia("2026-12-12", 8, 0), dia("2026-12-13", 8, 0)],
    nombrePrestador: "Carlos Gómez",
  },
];

// ---------- Lo que hace la API (ServicioService.cs), simulado con los datos de arriba ----------

/** El catálogo solo muestra lo aprobado por un administrador y publicado por su prestador. */
function esPublico(servicio: ServicioDto) {
  return servicio.estadoModeracion === "Aprobado" && servicio.estadoPublicacion === "Activa";
}

/** Como la base de datos: "corrientes" encuentra "Corrientes Capital - Centro" (no importan mayúsculas). */
function contiene(texto: string, buscado: string) {
  return texto.toLocaleLowerCase("es").includes(buscado.trim().toLocaleLowerCase("es"));
}

/** Simula GET /api/servicios?categoria=...&zona=...&fecha=... */
export function catalogoDeEjemplo(filtros: FiltrosCatalogo): ServicioDto[] {
  const { categoria, zona, fecha } = filtros;

  return SERVICIOS_DE_EJEMPLO.filter(esPublico)
    .filter((servicio) => !categoria || servicio.categoria === categoria)
    .filter((servicio) => !zona || contiene(servicio.zona, zona))
    .filter((servicio) => !fecha || servicio.disponibilidades.some((d) => d.fecha === fecha))
    .sort((a, b) => a.titulo.localeCompare(b.titulo, "es"))
    .map((servicio) => {
      // Con ?fecha=, la API agrega los lugares libres de ese día en fechaCupos y cuposDisponibles.
      const delDia = fecha ? servicio.disponibilidades.find((d) => d.fecha === fecha) : undefined;
      return {
        ...servicio,
        fechaCupos: delDia?.fecha ?? null,
        cuposDisponibles: delDia?.cuposDisponibles ?? null,
      };
    });
}

/** Simula GET /api/servicios/{id}. Si no existe o no es público, la API responde 404: acá, undefined. */
export function detalleDeEjemplo(id: number): ServicioDto | undefined {
  const servicio = SERVICIOS_DE_EJEMPLO.find((s) => s.id === id);
  return servicio && esPublico(servicio) ? servicio : undefined;
}
