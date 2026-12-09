// Lo que devuelven las Server Actions de los formularios (lo lee useActionState).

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
