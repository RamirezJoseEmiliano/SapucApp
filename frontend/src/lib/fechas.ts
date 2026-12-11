// Fechas de los servicios. La API las manda como "AAAA-MM-DD" (DateOnly de C#): son días del calendario,
// sin hora. Las tratamos siempre en UTC para que "2027-01-15" nunca se muestre como el 14
// por culpa de la zona horaria del servidor o de la computadora.

const PATRON_FECHA = /^\d{4}-\d{2}-\d{2}$/;

function aFechaUtc(fecha: string): Date {
  const [anio, mes, dia] = fecha.split("-").map(Number);
  return new Date(Date.UTC(anio, mes - 1, dia));
}

/** true si es una fecha que existe, escrita "AAAA-MM-DD" ("2027-02-30" no existe). */
export function esFechaValida(texto: string): boolean {
  if (!PATRON_FECHA.test(texto)) return false;
  const [anio, mes, dia] = texto.split("-").map(Number);
  const fecha = aFechaUtc(texto);
  return (
    fecha.getUTCFullYear() === anio && fecha.getUTCMonth() === mes - 1 && fecha.getUTCDate() === dia
  );
}

const FORMATO = new Intl.DateTimeFormat("es-AR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

const FORMATO_CON_ANIO = new Intl.DateTimeFormat("es-AR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/**
 * "2027-01-15" → "viernes 15 de enero" (o "viernes 15 de enero de 2027" con conAnio).
 * Con palabras y no "15/01": se lee mejor y no hay dudas de si es día/mes o mes/día.
 * Intl escribe "viernes, 15 de enero": le sacamos la coma, como se escribe acá.
 */
export function formatearFecha(fecha: string, { conAnio = false } = {}): string {
  const formato = conAnio ? FORMATO_CON_ANIO : FORMATO;
  return formato.format(aFechaUtc(fecha)).replace(",", "");
}

/**
 * Como formatearFecha, pero el año se agrega solo si no es el de hoy:
 * "sábado 19 de diciembre" (este año) · "sábado 9 de enero de 2027" (el que viene).
 */
export function formatearDia(fecha: string, hoy: string): string {
  return formatearFecha(fecha, { conAnio: fecha.slice(0, 4) !== hoy.slice(0, 4) });
}

const FORMATO_MES = new Intl.DateTimeFormat("es-AR", { month: "long", year: "numeric", timeZone: "UTC" });

/** "2027-01-15" → "Enero de 2027". Sirve para agrupar las fechas por mes. */
export function formatearMes(fecha: string): string {
  return conMayuscula(FORMATO_MES.format(aFechaUtc(fecha)));
}

/** "sábado 9 de enero" → "Sábado 9 de enero", para cuando la fecha empieza una línea o una opción. */
export function conMayuscula(texto: string): string {
  return texto.charAt(0).toLocaleUpperCase("es-AR") + texto.slice(1);
}

/**
 * La fecha de hoy en la Argentina, como "AAAA-MM-DD" (el servidor puede estar en otra zona horaria).
 * El formato "en-CA" de Intl escribe justo así: año-mes-día.
 * Ojo: lee el reloj, así que solo se puede usar en partes de la página que se arman en cada visita.
 */
export function hoyEnArgentina(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Argentina/Buenos_Aires",
  }).format(new Date());
}
