"use server";

import { refresh, revalidatePath } from "next/cache";
import { RedirectType, redirect } from "next/navigation";

import { leerIdServicio, urlServicio } from "@/lib/catalogo";
import { hoyEnArgentina } from "@/lib/fechas";
import { leerIdReserva } from "@/lib/reservas";
import {
  RUTA_INGRESAR,
  RUTA_MIS_RESERVAS,
  RUTA_MIS_SERVICIOS,
  RUTA_SERVICIOS,
  RUTA_SOLICITUDES,
} from "@/lib/rutas";
import { leerToken } from "@/lib/sesion";
import { hayErrores, leerTexto, validarFormulario } from "@/lib/validaciones";
import {
  CAMPOS_RESERVA,
  leerLugares,
  validarCampoReserva,
  type CampoReserva,
} from "@/lib/validaciones-reserva";
import {
  crearReserva,
  listarMisReservas,
  listarSolicitudesRecibidas,
  responderReserva,
} from "@/services/reservas";
import type { EstadoFormulario } from "@/types/formularios";

// Server Actions de las reservas:
// - reservar: el formulario «Reservá tu lugar» del detalle de un servicio (turistas).
// - responderSolicitud: los botones «Confirmar» y «Rechazar» de «Solicitudes recibidas» (prestadores).
// Como las demás: validan de nuevo (el navegador se puede saltear), llaman a la API con el token de la cookie
// y explican los problemas en castellano simple.

// ---------- Reservar (turista) ----------

const AVISOS_RESERVA = {
  revisarCampos: "Falta elegir algo o hay que corregirlo. Te lo marcamos abajo.",
  soloTuristas:
    "Las reservas se hacen con una cuenta de turista. Si querés reservar, cerrá sesión e ingresá con tu cuenta de turista.",
  yaPediste: "Ya pediste lugar en este servicio para ese día. Tu pedido está en «Mis reservas».",
  sinLugares:
    "Ese día ya no quedan tantos lugares: otra persona reservó antes. Te mostramos los lugares que quedan ahora.",
  sinLugaresCampo: "Ya no alcanzan los lugares de ese día. Pedí menos lugares o elegí otro día.",
  diaNoDisponible: "No pudimos pedir la reserva para ese día. Elegí un día de la lista y probá de nuevo.",
  diaNoDisponibleCampo: "Elegí otro día de la lista.",
  servicioNoDisponible: "Este servicio ya no recibe reservas: puede que el prestador lo haya pausado.",
  sinConexion:
    "No pudimos conectarnos con SapucApp. Revisá tu conexión a internet e intentá de nuevo en un ratito. Lo que elegiste sigue acá.",
  errorGeneral: "Algo salió mal de nuestro lado. Por favor, intentá de nuevo en unos minutos.",
} as const;

export async function reservar(
  _estadoAnterior: EstadoFormulario<CampoReserva>,
  formData: FormData,
): Promise<EstadoFormulario<CampoReserva>> {
  const dia = leerTexto(formData, "dia").trim();
  const lugares = leerTexto(formData, "lugares").trim();
  const valores = { dia, lugares };

  // El número del servicio lo pone la página en un campo oculto: si no sirve, alguien tocó el formulario.
  const servicioId = leerIdServicio(leerTexto(formData, "servicio"));
  if (servicioId === null) return { mensaje: AVISOS_RESERVA.errorGeneral, valores };

  // En una Server Action sí se puede leer el reloj: no se prerenderiza nada.
  const hoy = hoyEnArgentina();
  const errores = validarFormulario(
    CAMPOS_RESERVA,
    (campo, datos) => validarCampoReserva(campo, datos, hoy),
    formData,
  );
  const cantidadLugares = leerLugares(lugares);
  if (hayErrores(errores) || cantidadLugares === null) {
    return { mensaje: AVISOS_RESERVA.revisarCampos, errores, valores };
  }

  // Sin sesión: a ingresar, y después de vuelta a este servicio con el día y los lugares ya elegidos.
  const volver = direccionDelServicio(leerTexto(formData, "volver"), servicioId, valores);
  const token = await leerToken();
  if (!token) redirect(`${RUTA_INGRESAR}?${new URLSearchParams({ volver })}`);

  const resultado = await crearReserva(token, { servicioId, fecha: dia, cantidadLugares });
  if (!resultado.ok) {
    const { status, mensaje, errores: detalle } = resultado.error;
    // El token ya no sirve (por ejemplo, se reinició la base): a ingresar de nuevo, y después de vuelta acá.
    if (status === 401) redirect(`${RUTA_INGRESAR}?${new URLSearchParams({ sesion: "vencida", volver })}`);
    if (status === 403) return { mensaje: AVISOS_RESERVA.soloTuristas, valores };
    if (status === 0) return { mensaje: AVISOS_RESERVA.sinConexion, valores };
    if (status === 404) {
      return {
        mensaje: AVISOS_RESERVA.servicioNoDisponible,
        valores,
        sugerencia: { texto: "Ver otros servicios", href: RUTA_SERVICIOS },
      };
    }
    if (status === 409) {
      // Dos motivos posibles: ya había pedido ese día, o ya no alcanzan los lugares (se confirmó otra reserva).
      if (await yaPidioEseDia(token, servicioId, dia)) {
        return {
          mensaje: AVISOS_RESERVA.yaPediste,
          valores,
          sugerencia: { texto: "Ver mis reservas", href: RUTA_MIS_RESERVAS },
        };
      }
      // refresh() vuelve a armar esta página: el formulario muestra los lugares que quedan ahora.
      refresh();
      return { mensaje: AVISOS_RESERVA.sinLugares, errores: { lugares: AVISOS_RESERVA.sinLugaresCampo }, valores };
    }

    // Lo técnico queda en la consola del servidor (los 400 pueden venir en inglés): a la persona le hablamos en simple.
    console.error(`[SapucApp] POST /api/reservas respondió ${status}: ${mensaje}`, detalle);
    if (status === 400) {
      // Por ejemplo, el día pasó mientras completaba el formulario: mostramos las fechas de ahora.
      refresh();
      return {
        mensaje: AVISOS_RESERVA.diaNoDisponible,
        errores: { dia: AVISOS_RESERVA.diaNoDisponibleCampo },
        valores,
      };
    }
    return { mensaje: AVISOS_RESERVA.errorGeneral, valores };
  }

  // "Mis reservas" cambió: que el navegador no muestre una copia vieja guardada.
  revalidatePath(RUTA_MIS_RESERVAS);
  redirect(`${RUTA_MIS_RESERVAS}?reservada=${resultado.datos.id}`);
}

/** true si el turista ya tiene un pedido sin rechazar para ese servicio y ese día (la misma regla que la API). */
async function yaPidioEseDia(token: string, servicioId: number, dia: string): Promise<boolean> {
  const resultado = await listarMisReservas(token);
  return (
    resultado.ok &&
    resultado.datos.some(
      (reserva) => reserva.servicioId === servicioId && reserva.fecha === dia && reserva.estado !== "Rechazada",
    )
  );
}

const BASE = "http://sapucapp.local";

/**
 * La página de este servicio con lo que eligió (?dia=...&lugares=...), para volver ahí después de ingresar y
 * encontrar el formulario completo. Conserva los filtros del catálogo con los que había llegado.
 * Solo aceptamos la dirección de ESTE servicio: si el campo "volver" trae otra cosa, armamos una limpia.
 * (Igual, después de ingresar, destinoSeguro vuelve a revisar que sea una página de SapucApp.)
 */
function direccionDelServicio(
  volver: string,
  servicioId: number,
  eleccion: { dia: string; lugares: string },
): string {
  const propia = urlServicio(servicioId);
  let url: URL;
  try {
    url = new URL(volver || propia, BASE);
  } catch {
    url = new URL(propia, BASE);
  }
  if (url.origin !== BASE || url.pathname !== propia) url = new URL(propia, BASE);

  url.searchParams.set("dia", eleccion.dia);
  url.searchParams.set("lugares", eleccion.lugares);
  return url.pathname + url.search;
}

// ---------- Responder una solicitud (prestador) ----------

const AVISOS_RESPUESTA = {
  sinLugaresParaConfirmar:
    "No alcanzan los lugares libres de ese día para confirmar este pedido. Si no podés recibirlo, rechazalo: así puede elegir otro día.",
  yaNoEsta: "Este pedido ya no está en tu lista.",
  soloPrestadores: "Solo la cuenta de prestador dueña del servicio puede responder este pedido.",
  sinConexion:
    "No pudimos conectarnos con SapucApp. Revisá tu conexión a internet e intentá de nuevo en un ratito.",
  errorGeneral: "Algo salió mal de nuestro lado. Por favor, intentá de nuevo en unos minutos.",
} as const;

/**
 * «Confirmar» o «Rechazar» un pedido. Si sale bien, vuelve a «Solicitudes recibidas» con un aviso arriba
 * (?respondida=ID). Si no, devuelve el aviso para mostrarlo junto a los botones.
 */
export async function responderSolicitud(
  _estadoAnterior: EstadoFormulario<never>,
  formData: FormData,
): Promise<EstadoFormulario<never>> {
  // El número de la reserva viene en un campo oculto; la respuesta, en el botón que se tocó.
  const id = leerIdReserva(leerTexto(formData, "reserva"));
  const respuesta = leerTexto(formData, "respuesta");
  if (id === null || (respuesta !== "confirmar" && respuesta !== "rechazar")) {
    return { mensaje: AVISOS_RESPUESTA.errorGeneral };
  }

  const token = await leerToken();
  if (!token) redirect(`${RUTA_INGRESAR}?${new URLSearchParams({ volver: RUTA_SOLICITUDES })}`);

  const resultado = await responderReserva(token, id, respuesta === "confirmar");
  if (!resultado.ok) {
    const { status, mensaje } = resultado.error;
    if (status === 401) {
      redirect(`${RUTA_INGRESAR}?${new URLSearchParams({ sesion: "vencida", volver: RUTA_SOLICITUDES })}`);
    }
    if (status === 0) return { mensaje: AVISOS_RESPUESTA.sinConexion };
    if (status === 403) return { mensaje: AVISOS_RESPUESTA.soloPrestadores };
    if (status === 404 || status === 409) {
      // Puede que ya estuviera respondido (por ejemplo, desde otra pestaña) o que no alcancen los lugares para
      // confirmarlo. Miramos cómo está ahora para explicarlo bien.
      const pedidos = await listarSolicitudesRecibidas(token);
      const actual = pedidos.ok ? pedidos.datos.find((reserva) => reserva.id === id) : undefined;
      // Ya estaba respondido: la lista, como está ahora, con el aviso de cómo quedó.
      if (actual && actual.estado !== "Pendiente") {
        redirect(`${RUTA_SOLICITUDES}?respondida=${id}`, RedirectType.replace);
      }
      // Volvemos a armar la lista con los datos de ahora (por ejemplo, los lugares que quedan ese día).
      refresh();
      if (!pedidos.ok) return { mensaje: AVISOS_RESPUESTA.errorGeneral };
      if (!actual) return { mensaje: AVISOS_RESPUESTA.yaNoEsta };
      if (respuesta === "confirmar") return { mensaje: AVISOS_RESPUESTA.sinLugaresParaConfirmar };
    }
    console.error(`[SapucApp] PATCH /api/reservas/${id}/estado respondió ${status}: ${mensaje}`);
    return { mensaje: AVISOS_RESPUESTA.errorGeneral };
  }

  // Cambió la lista de pedidos y, si confirmó, los lugares libres de ese día (se ven en «Mis servicios»).
  revalidatePath(RUTA_SOLICITUDES);
  revalidatePath(RUTA_MIS_SERVICIOS);
  // replace: «Atrás» no vuelve a la lista de antes de responder.
  redirect(`${RUTA_SOLICITUDES}?respondida=${id}`, RedirectType.replace);
}
