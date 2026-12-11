"use server";

import { revalidatePath } from "next/cache";
import { RedirectType, redirect } from "next/navigation";

import { leerIdServicio } from "@/lib/catalogo";
import { hoyEnArgentina } from "@/lib/fechas";
import {
  RUTA_INGRESAR,
  RUTA_INICIO,
  RUTA_MIS_SERVICIOS,
  RUTA_MODERACION,
  RUTA_PUBLICAR_SERVICIO,
  RUTA_SERVICIOS,
} from "@/lib/rutas";
import { leerToken } from "@/lib/sesion";
import { hayErrores, leerTexto, validarFormulario } from "@/lib/validaciones";
import {
  armarServicio,
  camposDelFormulario,
  validarCampoServicio,
} from "@/lib/validaciones-servicio";
import { crearServicio, moderarServicio } from "@/services/servicios";
import type { EstadoFormulario } from "@/types/formularios";

// Server Actions de los servicios:
// - publicarServicio: el formulario «Publicar un servicio» (prestadores).
// - moderarPublicacion: los botones «Aprobar» y «Rechazar» de «Publicaciones para revisar» (administrador).
// Como las demás: validan de nuevo (el navegador se puede saltear), llaman a la API con el token de la cookie
// y explican los problemas en castellano simple.

// ---------- Publicar (prestador) ----------
// Si sale bien, lleva a "Mis servicios". Si algo falla, devuelve lo escrito para no borrárselo.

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

// ---------- Moderar una publicación (administrador) ----------

const AVISOS_MODERACION = {
  yaNoExiste: "Esta publicación ya no está en SapucApp. Volvé a cargar la página para ver la lista al día.",
  soloAdministradores: "Solo la cuenta de administrador puede aprobar o rechazar publicaciones.",
  sinConexion:
    "No pudimos conectarnos con SapucApp. Revisá tu conexión a internet e intentá de nuevo en un ratito.",
  errorGeneral: "Algo salió mal de nuestro lado. Por favor, intentá de nuevo en unos minutos.",
} as const;

/**
 * «Aprobar» o «Rechazar» una publicación (PATCH /api/servicios/{id}/moderacion). Si sale bien, vuelve a la lista
 * con un aviso arriba (?moderado=ID): la publicación ya no está entre las pendientes. Si no, devuelve el aviso
 * para mostrarlo junto a los botones.
 */
export async function moderarPublicacion(
  _estadoAnterior: EstadoFormulario<never>,
  formData: FormData,
): Promise<EstadoFormulario<never>> {
  // El número del servicio viene en un campo oculto; la decisión, en el botón que se tocó.
  const id = leerIdServicio(leerTexto(formData, "servicio"));
  const decision = leerTexto(formData, "decision");
  if (id === null || (decision !== "aprobar" && decision !== "rechazar")) {
    return { mensaje: AVISOS_MODERACION.errorGeneral };
  }

  const token = await leerToken();
  if (!token) redirect(`${RUTA_INGRESAR}?${new URLSearchParams({ volver: RUTA_MODERACION })}`);

  const aprobar = decision === "aprobar";
  const resultado = await moderarServicio(token, id, aprobar);
  if (!resultado.ok) {
    const { status, mensaje } = resultado.error;
    // El token ya no sirve (por ejemplo, se reinició la base): a ingresar de nuevo, y después de vuelta acá.
    if (status === 401) {
      redirect(`${RUTA_INGRESAR}?${new URLSearchParams({ sesion: "vencida", volver: RUTA_MODERACION })}`);
    }
    if (status === 0) return { mensaje: AVISOS_MODERACION.sinConexion };
    if (status === 403) return { mensaje: AVISOS_MODERACION.soloAdministradores };
    // Acá no refrescamos la lista: la tarjeta desaparecería y, con ella, este aviso.
    if (status === 404) return { mensaje: AVISOS_MODERACION.yaNoExiste };
    console.error(`[SapucApp] PATCH /api/servicios/${id}/moderacion respondió ${status}: ${mensaje}`);
    return { mensaje: AVISOS_MODERACION.errorGeneral };
  }

  // Cambió la lista de pendientes y la cantidad que muestra el inicio del administrador.
  revalidatePath(RUTA_MODERACION);
  revalidatePath(RUTA_INICIO);
  // Si la aprobó, además ya aparece en el catálogo.
  if (aprobar) revalidatePath(RUTA_SERVICIOS);
  // replace: «Atrás» no vuelve a la lista de antes de decidir.
  redirect(`${RUTA_MODERACION}?moderado=${id}`, RedirectType.replace);
}
