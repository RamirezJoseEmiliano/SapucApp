// Tipos que copian los DTOs de servicios de la API (SapucApp.Services/DTOs/ServicioDtos.cs)
// y el contrato acordado en EJEMPLOS_JSON.md (rama docs/contratos-api).
// La API manda el JSON en camelCase y los enums como texto ("Pena", "Aprobado"...).

/** Las 4 categorías. Ojo: "Pena" y "Guia" van sin ñ ni tilde porque así se llaman en el enum de C#. */
export type CategoriaServicio = "Alojamiento" | "Pena" | "Traslado" | "Guia";

/** Si un administrador ya aprobó la publicación. El catálogo solo muestra las "Aprobado". */
export type EstadoModeracion = "Pendiente" | "Aprobado" | "Rechazado";

/** Si el prestador la tiene publicada. El catálogo solo muestra las "Activa". */
export type EstadoPublicacion = "Activa" | "Pausada" | "Suspendida";

/** Un día en que se puede ir, con los lugares que tiene y los que quedan libres. */
export interface DisponibilidadDto {
  /** Formato "AAAA-MM-DD", por ejemplo "2027-01-15". */
  fecha: string;
  cupoTotal: number;
  /** Lugares libres: el cupo menos las reservas ya confirmadas. Si es 0, está agotado. */
  cuposDisponibles: number;
}

/** GET /api/servicios (lista) y GET /api/servicios/{id} (detalle) devuelven este objeto. */
export interface ServicioDto {
  id: number;
  titulo: string;
  descripcion: string;
  categoria: CategoriaServicio;
  precio: number;
  /** URLs de las fotos, en orden. Puede venir vacía. */
  fotos: string[];
  /** Texto libre que escribe el prestador, por ejemplo "Corrientes Capital - Costanera". */
  zona: string;
  latitud: number;
  longitud: number;
  /** Ordenadas por fecha. */
  disponibilidades: DisponibilidadDto[];
  /** Solo vienen en el catálogo cuando se filtra por fecha: los lugares libres de ESE día. Si no, null. */
  fechaCupos: string | null;
  cuposDisponibles: number | null;
  estadoModeracion: EstadoModeracion;
  estadoPublicacion: EstadoPublicacion;
  nombrePrestador: string;
}

/** Filtros del catálogo. Todos son opcionales y se pueden combinar (igual que en la API). */
export interface FiltrosCatalogo {
  categoria?: CategoriaServicio;
  /** La API busca servicios cuya zona CONTIENE este texto. */
  zona?: string;
  /** "AAAA-MM-DD": solo servicios con disponibilidad cargada ese día (aunque esté agotada). */
  fecha?: string;
}
