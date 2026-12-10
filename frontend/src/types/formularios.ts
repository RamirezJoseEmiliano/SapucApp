// Lo que devuelven las Server Actions de los formularios (lo lee useActionState).

import type { CampoContrasenaNueva, CampoOlvide } from "@/lib/validaciones";

export interface EstadoFormulario<Campo extends string> {
  /** Mensaje general que se muestra arriba del formulario. */
  mensaje?: string;
  /** Mensaje de cada campo con problemas, para mostrarlo junto al campo. */
  errores?: Partial<Record<Campo, string>>;
  /**
   * Lo que la persona escribió (nunca la contraseña), para no borrárselo si algo sale mal.
   * La clave es el name del input (por ejemplo "whatsappArea").
   */
  valores?: Record<string, string>;
  /** Un camino alternativo para ofrecer junto al aviso (ej. "¿Nunca te registraste? Creá tu cuenta"). */
  sugerencia?: { texto: string; href: string };
}

/** Formulario «¿Olvidaste tu contraseña?». */
export interface EstadoOlvideContrasena extends EstadoFormulario<CampoOlvide> {
  /** Se pidió el link: a qué email (para mostrarlo en el aviso «Revisá tu email»). */
  enviadoA?: string;
  /** Tocó «Corregir el email»: vuelve el formulario con lo que había escrito. */
  corregir?: boolean;
}

/** Formulario de la contraseña nueva (la página a la que lleva el link del mail). */
export interface EstadoContrasenaNueva extends EstadoFormulario<CampoContrasenaNueva> {
  /** La API dijo que el link ya no sirve (vencido, ya usado o cortado): hay que pedir otro. */
  linkVencido?: boolean;
}
