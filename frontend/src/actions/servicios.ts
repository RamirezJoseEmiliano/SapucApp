"use server";

import { revalidatePath } from "next/cache";
import { RedirectType, redirect } from "next/navigation";

import { hoyEnArgentina } from "@/lib/fechas";
import { RUTA_INGRESAR, RUTA_MIS_SERVICIOS, RUTA_PUBLICAR_SERVICIO } from "@/lib/rutas";
import { leerToken } from "@/lib/sesion";
import { hayErrores, validarFormulario } from "@/lib/validaciones";
import {
  armarServicio,
  camposDelFormulario,
  validarCampoServicio,
} from "@/lib/validaciones-servicio";
import { crearServicio } from "@/services/servicios";
import type { EstadoFormulario } from "@/types/formularios";

// Server Action del formulario "Publicar un servicio".
// Valida de nuevo (el navegador se puede saltear), llama a POST /api/servicios con el token de la cookie
// y, si sale bien, lleva a "Mis servicios". Si algo falla, devuelve lo escrito para no borrárselo.

const AVISOS = {
  revisarCampos: "Faltan algunos datos o hay que corregirlos. Te los marcamos abajo.",
  revisarDatos:
    "No pudimos publicar el servicio con esos datos. Revisalos e intentá de nuevo. No se borró nada de lo que escribiste.",
  noEsPrestador:
    "Solo las cuentas de prestador pueden publicar servicios. Si querés ofrecer los tuyos, creá una cuenta de prestador.",
  sinConexion:
    "No pudimos conectarnos con SapucApp. Revisá tu conexión a internet e intentá de nuevo en un ratito. No se borró nada de lo que escribiste.",
  errorGeneral:
    "Algo salió mal de nuestro lado. Por favor, intentá de nuevo en unos minutos. No se borró nada de lo que escribiste.",
} as const;

export async function publicarServicio(
  _estadoAnterior: EstadoFormulario<string>,
  formData: FormData,
): Promise<EstadoFormulario<string>> {
  const valores = valoresEscritos(formData);

  // En una Server Action sí se puede leer el reloj: no se prerenderiza nada.
  const hoy = hoyEnArgentina();
  const errores = validarFormulario(
    camposDelFormulario(formData),
    (campo, datos) => validarCampoServicio(campo, datos, hoy),
    formData,
  );
  const servicio = hayErrores(errores) ? null : armarServicio(formData);
  if (!servicio) return { mensaje: AVISOS.revisarCampos, errores, valores };

  const token = await leerToken();
  if (!token) redirect(`${RUTA_INGRESAR}?volver=${encodeURIComponent(RUTA_PUBLICAR_SERVICIO)}`);

  const resultado = await crearServicio(token, servicio);
  if (!resultado.ok) {
    const { status, mensaje, errores: detalle } = resultado.error;
    // El token ya no sirve (por ejemplo, se reinició la base): a ingresar de nuevo.
    if (status === 401) redirect(`${RUTA_INGRESAR}?sesion=vencida`);
    if (status === 403) return { mensaje: AVISOS.noEsPrestador, valores };
    if (status === 0) return { mensaje: AVISOS.sinConexion, valores };

    // Los 400 de la API pueden venir en inglés y con detalles técnicos: no se los mostramos a la persona,
    // quedan en la consola del servidor para quien programa (igual que en el ingreso y el registro).
    console.error(`[SapucApp] POST /api/servicios respondió ${status}: ${mensaje}`, detalle);
    return { mensaje: status === 400 ? AVISOS.revisarDatos : AVISOS.errorGeneral, valores };
  }

  // "Mis servicios" cambió: que el navegador no muestre una copia vieja guardada.
  revalidatePath(RUTA_MIS_SERVICIOS);
  // replace: si después toca "atrás", no vuelve a un formulario que ya envió.
  redirect(`${RUTA_MIS_SERVICIOS}?publicado=${resultado.datos.id}`, RedirectType.replace);
}

/** Todo lo que escribió la persona (es texto: no hay archivos), para devolvérselo si algo sale mal. */
function valoresEscritos(formData: FormData): Record<string, string> {
  const valores: Record<string, string> = {};
  for (const [nombre, valor] of formData.entries()) {
    // Los campos internos de Next.js empiezan con "$": no son de la persona.
    if (typeof valor === "string" && !nombre.startsWith("$")) valores[nombre] = valor;
  }
  return valores;
}
