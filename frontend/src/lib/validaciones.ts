// Validaciones de los formularios de ingreso, registro y contraseña olvidada.
// Se usan en el navegador (para avisar al instante) y en el servidor (porque el navegador se puede saltear).
// Las reglas son las mismas que valida la API (AuthDtos.cs) y la base de datos.

import type { RolRegistro } from "@/types/auth";

export type CampoIngreso = "email" | "password";
export type CampoRegistro = "tipoCuenta" | "nombre" | "email" | "password" | "whatsapp";
export type CampoOlvide = "email";
/** La contraseña nueva y su repetición (los dos name del formulario). */
export type CampoContrasenaNueva = "password" | "repetir";

/** Un mensaje por campo con problemas. Si el campo está bien, no aparece. */
export type Errores<Campo extends string> = Partial<Record<Campo, string>>;

export const LIMITES = {
  nombre: 100, // la columna Usuario.Nombre de la base admite 100 (el DTO dice 120, pero la base manda)
  email: 200,
  passwordMinimo: 6,
} as const;

export const MENSAJES = {
  emailVacio: "Escribí tu email.",
  emailInvalido: "Revisá el email: tiene que tener una @ y un punto, como nombre@gmail.com.",
  emailLargo: `El email es demasiado largo (máximo ${LIMITES.email} caracteres).`,
  emailCaracteres:
    "Los emails no llevan tildes, eñes ni espacios. Revisalo: por ejemplo, munoz@gmail.com.",
  passwordVacia: "Escribí tu contraseña.",
  passwordCorta: `La contraseña tiene que tener al menos ${LIMITES.passwordMinimo} letras o números.`,
  passwordNuevaVacia: "Escribí tu contraseña nueva.",
  repetirVacia: "Escribí otra vez la contraseña nueva, igual que arriba.",
  repetirDistinta: "Las dos contraseñas no son iguales. Tocá «Mostrar» en cada una para compararlas.",
  nombreVacio: "Escribí tu nombre y apellido.",
  nombreLargo: `El nombre es demasiado largo: usá hasta ${LIMITES.nombre} letras.`,
  tipoCuentaVacio: "Elegí cómo vas a usar SapucApp: para conocer Corrientes o para ofrecer tus servicios.",
  whatsappIncompleto: "Completá el código de área y el número, o dejá los dos vacíos.",
  whatsappInvalido:
    "Revisá el número: el código de área va sin el 0 y el número sin el 15. Por ejemplo: 379 y 4112233.",
  whatsappExterior: "Escribí el número con el código de tu país. Por ejemplo: +55 11 91234 5678.",
} as const;

/** Lee un campo de un formulario como texto ("" si no vino). */
export function leerTexto(datos: FormData, nombre: string): string {
  const valor = datos.get(nombre);
  return typeof valor === "string" ? valor : "";
}

// ---------- Email y contraseña ----------

const PATRON_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// La API usa el email como nombre de usuario de Identity, que solo acepta estos caracteres.
// Así avisamos en castellano antes de que la API rechace, por ejemplo, "muñoz@gmail.com".
const CARACTERES_PERMITIDOS = /^[A-Za-z0-9._@+-]+$/;

export function validarEmail(email: string): string | undefined {
  const valor = email.trim();
  if (valor === "") return MENSAJES.emailVacio;
  if (valor.length > LIMITES.email) return MENSAJES.emailLargo;
  if (!PATRON_EMAIL.test(valor)) return MENSAJES.emailInvalido;
  if (!CARACTERES_PERMITIDOS.test(valor)) return MENSAJES.emailCaracteres;
  return undefined;
}

// ---------- Ingreso ----------

export function validarCampoIngreso(campo: CampoIngreso, datos: FormData): string | undefined {
  if (campo === "email") return validarEmail(leerTexto(datos, "email"));
  return leerTexto(datos, "password") === "" ? MENSAJES.passwordVacia : undefined;
}

export const CAMPOS_INGRESO = ["email", "password"] as const satisfies readonly CampoIngreso[];

// ---------- Registro ----------

/** Valida UN campo del registro (sirve para avisar apenas la persona sale del campo). */
export function validarCampoRegistro(campo: CampoRegistro, datos: FormData): string | undefined {
  switch (campo) {
    case "tipoCuenta":
      return esTipoCuenta(leerTexto(datos, "tipoCuenta")) ? undefined : MENSAJES.tipoCuentaVacio;
    case "nombre": {
      const nombre = leerTexto(datos, "nombre").trim();
      if (nombre === "") return MENSAJES.nombreVacio;
      if (nombre.length > LIMITES.nombre) return MENSAJES.nombreLargo;
      return undefined;
    }
    case "email":
      return validarEmail(leerTexto(datos, "email"));
    case "password": {
      const password = leerTexto(datos, "password");
      if (password === "") return MENSAJES.passwordVacia;
      if (password.length < LIMITES.passwordMinimo) return MENSAJES.passwordCorta;
      return undefined;
    }
    case "whatsapp": {
      const resultado = resolverWhatsapp(leerWhatsapp(datos));
      return resultado.valido ? undefined : resultado.mensaje;
    }
  }
}

/** En el orden en que aparecen en pantalla (así el foco va al primero que haya que corregir). */
export const CAMPOS_REGISTRO = [
  "tipoCuenta",
  "nombre",
  "email",
  "password",
  "whatsapp",
] as const satisfies readonly CampoRegistro[];

export function validarFormulario<Campo extends string>(
  campos: readonly Campo[],
  validar: (campo: Campo, datos: FormData) => string | undefined,
  datos: FormData,
): Errores<Campo> {
  const errores: Errores<Campo> = {};
  for (const campo of campos) {
    const error = validar(campo, datos);
    if (error) errores[campo] = error;
  }
  return errores;
}

// ---------- Contraseña olvidada ----------

export function validarCampoOlvide(_campo: CampoOlvide, datos: FormData): string | undefined {
  return validarEmail(leerTexto(datos, "email"));
}

export const CAMPOS_OLVIDE = ["email"] as const satisfies readonly CampoOlvide[];

/** La contraseña nueva tiene las mismas reglas que en el registro, y la repetición tiene que ser igual. */
export function validarCampoContrasenaNueva(
  campo: CampoContrasenaNueva,
  datos: FormData,
): string | undefined {
  const password = leerTexto(datos, "password");
  if (campo === "password") {
    if (password === "") return MENSAJES.passwordNuevaVacia;
    if (password.length < LIMITES.passwordMinimo) return MENSAJES.passwordCorta;
    return undefined;
  }

  const repetir = leerTexto(datos, "repetir");
  if (repetir === "") return MENSAJES.repetirVacia;
  if (repetir !== password) return MENSAJES.repetirDistinta;
  return undefined;
}

export const CAMPOS_CONTRASENA_NUEVA = [
  "password",
  "repetir",
] as const satisfies readonly CampoContrasenaNueva[];

// El token del link viene en Base64Url (solo letras, números, "-" y "_"). La API acepta hasta 2000.
const PATRON_TOKEN = /^[A-Za-z0-9_-]{1,2000}$/;

/**
 * Revisa el email y el token que trae el link del mail (?email=...&token=...).
 * Devuelve null si falta alguno o está roto, por ejemplo si el link se cortó al copiarlo.
 */
export function leerLinkContrasena(
  email: unknown,
  token: unknown,
): { email: string; token: string } | null {
  if (typeof email !== "string" || typeof token !== "string") return null;
  const emailLimpio = email.trim();
  if (validarEmail(emailLimpio) !== undefined || !PATRON_TOKEN.test(token)) return null;
  return { email: emailLimpio, token };
}

export function esTipoCuenta(valor: string): valor is RolRegistro {
  return valor === "Turista" || valor === "Prestador";
}

export function hayErrores(errores: Errores<string>): boolean {
  return Object.values(errores).some(Boolean);
}

// ---------- WhatsApp ----------
// En pantalla son tres cajitas: código de área + número (Argentina) o un número de otro país.
// La API necesita un solo texto con solo dígitos, en formato internacional (ej. 5493794112233),
// porque las reservas arman links de wa.me con ese número.

export interface EntradaWhatsapp {
  area: string;
  numero: string;
  exterior: string;
}

export function leerWhatsapp(datos: FormData): EntradaWhatsapp {
  return {
    area: leerTexto(datos, "whatsappArea"),
    numero: leerTexto(datos, "whatsappNumero"),
    exterior: leerTexto(datos, "whatsappExterior"),
  };
}

type ResultadoWhatsapp = { valido: true; numero: string | null } | { valido: false; mensaje: string };

/**
 * Junta lo que escribió la persona y lo deja listo para la API.
 * Es tolerante con las costumbres: acepta el 0 del código de área, el 15 del celular, el 54 o el 549 adelante.
 * Todo vacío está bien: el WhatsApp es opcional.
 */
export function resolverWhatsapp({ area, numero, exterior }: EntradaWhatsapp): ResultadoWhatsapp {
  const digitosArea = area.replace(/\D/g, "").replace(/^0+/, ""); // el 0 del código de área
  let digitosNumero = numero.replace(/\D/g, "");

  // Las cajitas de Argentina mandan. El número de otro país se usa solo si están vacías
  // (así no pesa algo que escribió en el desplegable y después cerró).
  if (digitosArea === "" && digitosNumero === "") {
    if (exterior.trim() === "") return { valido: true, numero: null };
    const resultado = normalizarWhatsapp(exterior.trim().startsWith("+") ? exterior : "+" + exterior);
    return resultado.valido ? resultado : { valido: false, mensaje: MENSAJES.whatsappExterior };
  }

  // El 15 del celular siempre va al principio del número: si sobra, lo sacamos.
  if (digitosArea.length + digitosNumero.length === 12 && digitosNumero.startsWith("15")) {
    digitosNumero = digitosNumero.slice(2);
  }

  const resultado = normalizarWhatsapp(digitosArea + digitosNumero);
  if (resultado.valido) return resultado;

  const faltaUnaParte = digitosArea === "" || digitosNumero === "";
  return {
    valido: false,
    mensaje: faltaUnaParte ? MENSAJES.whatsappIncompleto : MENSAJES.whatsappInvalido,
  };
}

/**
 * Pasa un número escrito de cualquier forma al formato de wa.me (solo dígitos, con código de país).
 * Ejemplos que terminan en "5493794112233": "3794112233" · "03794112233" · "0379154112233" · "+54 9 379 4112233".
 */
export function normalizarWhatsapp(
  entrada: string,
): { valido: true; numero: string | null } | { valido: false } {
  const texto = entrada.trim();
  if (texto === "") return { valido: true, numero: null };

  let digitos = texto.replace(/\D/g, "");

  // Número de otro país escrito con "+" (ej. +55 11 91234 5678): se guarda tal cual, solo dígitos.
  if (texto.startsWith("+") && !digitos.startsWith("54")) {
    if (digitos.startsWith("00")) digitos = digitos.slice(2);
    const largoOk = digitos.length >= 8 && digitos.length <= 15;
    return largoOk ? { valido: true, numero: digitos } : { valido: false };
  }

  // Argentina: sacamos lo que se suele escribir por costumbre (54, 549, el 0 y el 15).
  if (digitos.startsWith("549")) digitos = digitos.slice(3);
  else if (digitos.startsWith("54")) digitos = digitos.slice(2);
  if (digitos.startsWith("0")) digitos = digitos.slice(1);
  digitos = quitarQuince(digitos);

  // En Argentina, código de área + número siempre suman 10 dígitos (ej. 379 + 4112233).
  if (digitos.length !== 10) return { valido: false };
  return { valido: true, numero: "549" + digitos };
}

// Con el 15 quedan 12 dígitos (ej. 379 15 4112233). El 15 va justo después del código de área,
// que tiene entre 2 y 4 dígitos. Si hay una sola posición posible lo sacamos; si hay dudas, no tocamos nada.
function quitarQuince(digitos: string): string {
  if (digitos.length !== 12) return digitos;
  const posiciones = [2, 3, 4].filter((i) => digitos.slice(i, i + 2) === "15");
  if (posiciones.length !== 1) return digitos;
  const i = posiciones[0];
  return digitos.slice(0, i) + digitos.slice(i + 2);
}

/**
 * Cómo se va a ver el número guardado, para mostrárselo a la persona antes de enviar.
 * "5493794112233" con área "379" → "+54 9 379 411-2233".
 */
export function formatearWhatsapp(numero: string, largoArea?: number): string {
  if (numero.startsWith("549") && numero.length === 13 && largoArea && largoArea >= 2 && largoArea <= 4) {
    const area = numero.slice(3, 3 + largoArea);
    const resto = numero.slice(3 + largoArea);
    return `+54 9 ${area} ${resto.slice(0, -4)}-${resto.slice(-4)}`;
  }
  if (numero.startsWith("549") && numero.length === 13) return `+54 9 ${numero.slice(3)}`;
  return `+${numero}`;
}
