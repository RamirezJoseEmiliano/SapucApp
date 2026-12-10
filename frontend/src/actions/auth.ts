"use server";

import { redirect } from "next/navigation";

import { RUTA_INGRESAR, RUTA_INICIO, RUTA_REGISTRO, destinoSeguro } from "@/lib/rutas";
import { borrarSesion, guardarSesion } from "@/lib/sesion";
import {
  CAMPOS_CONTRASENA_NUEVA,
  CAMPOS_INGRESO,
  CAMPOS_OLVIDE,
  CAMPOS_REGISTRO,
  MENSAJES,
  esTipoCuenta,
  hayErrores,
  leerLinkContrasena,
  leerTexto,
  leerWhatsapp,
  resolverWhatsapp,
  validarCampoContrasenaNueva,
  validarCampoIngreso,
  validarCampoOlvide,
  validarCampoRegistro,
  validarFormulario,
  type CampoIngreso,
  type CampoRegistro,
} from "@/lib/validaciones";
import type { ErrorApi } from "@/services/api";
import {
  iniciarSesion,
  pedirLinkContrasena,
  registrarUsuario,
  restablecerContrasena,
} from "@/services/auth";
import type {
  EstadoContrasenaNueva,
  EstadoFormulario,
  EstadoOlvideContrasena,
} from "@/types/formularios";

// Server Actions: corren en el servidor cuando se envía el formulario.
// Validan de nuevo (el navegador se puede saltear), llaman a la API y guardan el token en la cookie.

const AVISOS = {
  revisarCampos: "Hay datos para revisar. Te marcamos abajo qué corregir.",
  revisarDatos:
    "No pudimos crear la cuenta con esos datos. Revisalos e intentá de nuevo; si sigue pasando, probá con otro correo.",
  datosIncorrectos: "El email o la contraseña no coinciden con los de una cuenta de SapucApp.",
  passwordDeNuevo: "Volvé a escribir tu contraseña. Tocá «Mostrar» para ver si está bien escrita.",
  cuentaSuspendida:
    "Tu cuenta está suspendida por ahora. Escribile al equipo de SapucApp para que te ayude.",
  emailRegistrado: "Ya hay una cuenta con este email.",
  emailRegistradoCampo: "Este email ya tiene una cuenta. Ingresá con él o usá otro email.",
  contrasenaRechazada: "No pudimos guardar esa contraseña. Probá con otra y escribila dos veces.",
  contrasenaRechazadaCampo: "Esta contraseña no se puede usar. Probá con otra.",
  sinConexion:
    "No pudimos conectarnos con SapucApp. Revisá tu conexión a internet e intentá de nuevo en un ratito.",
  errorGeneral: "Algo salió mal de nuestro lado. Por favor, intentá de nuevo en unos minutos.",
} as const;

/**
 * Mensaje para los errores de la API que no tienen un caso especial.
 * Ojo: los errores 400 de la API pueden venir en inglés y con detalles técnicos
 * ("The JSON value could not be converted..."), así que nunca se los mostramos tal cual a la persona:
 * los dejamos en la consola del servidor para quien programa.
 */
function avisoGeneral(error: ErrorApi): string {
  if (error.status === 0) return AVISOS.sinConexion;
  console.error(`[SapucApp] La API respondió ${error.status}: ${error.mensaje}`, error.errores);
  if (error.status === 400) return AVISOS.revisarDatos;
  return AVISOS.errorGeneral;
}

export async function ingresar(
  _estadoAnterior: EstadoFormulario<CampoIngreso>,
  formData: FormData,
): Promise<EstadoFormulario<CampoIngreso>> {
  const email = leerTexto(formData, "email").trim();
  const password = leerTexto(formData, "password");
  const valores = { email }; // la contraseña nunca se devuelve

  const errores = validarFormulario(CAMPOS_INGRESO, validarCampoIngreso, formData);
  if (hayErrores(errores)) {
    return { mensaje: AVISOS.revisarCampos, errores, valores };
  }

  const resultado = await iniciarSesion({ email, password });
  if (!resultado.ok) {
    switch (resultado.error.status) {
      case 401:
        return {
          mensaje: AVISOS.datosIncorrectos,
          errores: { password: AVISOS.passwordDeNuevo },
          valores,
          sugerencia: { texto: "¿Nunca te registraste? Creá tu cuenta", href: RUTA_REGISTRO },
        };
      case 403:
        return { mensaje: AVISOS.cuentaSuspendida, valores };
      default:
        return { mensaje: avisoGeneral(resultado.error), valores };
    }
  }

  await guardarSesion(resultado.datos.token);
  // redirect corta la ejecución: lo que esté después no corre.
  redirect(destinoSeguro(leerTexto(formData, "volver")));
}

export async function registrarse(
  _estadoAnterior: EstadoFormulario<CampoRegistro>,
  formData: FormData,
): Promise<EstadoFormulario<CampoRegistro>> {
  const tipoCuenta = leerTexto(formData, "tipoCuenta");
  const nombre = leerTexto(formData, "nombre").trim();
  const email = leerTexto(formData, "email").trim();
  const password = leerTexto(formData, "password");
  const entradaWhatsapp = leerWhatsapp(formData);

  // Devolvemos todo lo que escribió MENOS la contraseña, para no borrárselo.
  const valores = {
    tipoCuenta,
    nombre,
    email,
    whatsappArea: entradaWhatsapp.area,
    whatsappNumero: entradaWhatsapp.numero,
    whatsappExterior: entradaWhatsapp.exterior,
  };

  const errores = validarFormulario(CAMPOS_REGISTRO, validarCampoRegistro, formData);
  const whatsapp = resolverWhatsapp(entradaWhatsapp);
  if (hayErrores(errores) || !whatsapp.valido || !esTipoCuenta(tipoCuenta)) {
    return { mensaje: AVISOS.revisarCampos, errores, valores };
  }

  const resultado = await registrarUsuario({
    nombre,
    email,
    password,
    rol: tipoCuenta,
    telefonoWhatsapp: whatsapp.numero,
  });
  if (!resultado.ok) {
    if (resultado.error.status === 409) {
      return {
        mensaje: AVISOS.emailRegistrado,
        errores: { email: AVISOS.emailRegistradoCampo },
        valores,
        sugerencia: { texto: "Ingresá con ese email", href: RUTA_INGRESAR },
      };
    }
    return { mensaje: avisoGeneral(resultado.error), valores };
  }

  // La API ya devuelve el token: la persona queda adentro sin tener que ingresar de nuevo.
  await guardarSesion(resultado.datos.token);
  redirect(`${RUTA_INICIO}?bienvenida=1`);
}

export async function salir() {
  await borrarSesion();
  redirect(`${RUTA_INGRESAR}?salida=1`);
}

/**
 * «¿Olvidaste tu contraseña?»: le pide a la API que mande el link por mail.
 * La API responde lo mismo exista o no la cuenta, así que acá tampoco sabemos si el mail salió:
 * por eso el aviso «Revisá tu email» habla con un «si».
 */
export async function pedirCambioDeContrasena(
  _estadoAnterior: EstadoOlvideContrasena,
  formData: FormData,
): Promise<EstadoOlvideContrasena> {
  const email = leerTexto(formData, "email").trim();
  const valores = { email };

  // Tocó «Corregir el email» en el aviso: volvemos al formulario con lo que había escrito.
  if (leerTexto(formData, "intencion") === "corregir") return { valores, corregir: true };

  const errores = validarFormulario(CAMPOS_OLVIDE, validarCampoOlvide, formData);
  if (hayErrores(errores)) {
    return { mensaje: AVISOS.revisarCampos, errores, valores };
  }

  const resultado = await pedirLinkContrasena({ email });
  if (!resultado.ok) {
    if (resultado.error.status === 400) {
      // La API no aceptó un email que acá pasó la validación: lo anotamos y pedimos revisarlo.
      console.error(`[SapucApp] La API rechazó el email: ${resultado.error.mensaje}`, resultado.error.errores);
      return { mensaje: AVISOS.revisarCampos, errores: { email: MENSAJES.emailInvalido }, valores };
    }
    return { mensaje: avisoGeneral(resultado.error), valores };
  }

  return { enviadoA: email };
}

/**
 * Guarda la contraseña nueva con el email y el token del link (llegan en campos ocultos).
 * Si sale bien, cierra la sesión que hubiera en esta computadora y lleva a /ingresar con un aviso.
 */
export async function guardarContrasenaNueva(
  _estadoAnterior: EstadoContrasenaNueva,
  formData: FormData,
): Promise<EstadoContrasenaNueva> {
  const link = leerLinkContrasena(leerTexto(formData, "email"), leerTexto(formData, "token"));
  if (!link) return { linkVencido: true };

  const errores = validarFormulario(CAMPOS_CONTRASENA_NUEVA, validarCampoContrasenaNueva, formData);
  if (hayErrores(errores)) {
    return { mensaje: AVISOS.revisarCampos, errores };
  }

  const resultado = await restablecerContrasena({
    ...link,
    nuevaPassword: leerTexto(formData, "password"),
  });
  if (!resultado.ok) {
    switch (resultado.error.status) {
      case 410: // el link venció, ya se usó o está cortado
        return { linkVencido: true };
      case 400:
        console.error(
          `[SapucApp] La API no aceptó la contraseña nueva: ${resultado.error.mensaje}`,
          resultado.error.errores,
        );
        return {
          mensaje: AVISOS.contrasenaRechazada,
          errores: { password: AVISOS.contrasenaRechazadaCampo },
        };
      default:
        return { mensaje: avisoGeneral(resultado.error) };
    }
  }

  // Si había una sesión abierta en esta computadora, la cerramos: ahora se entra con la contraseña nueva.
  // (Además, con sesión el proxy mandaría /ingresar a /inicio y no se vería el aviso.)
  await borrarSesion();
  redirect(`${RUTA_INGRESAR}?contrasena=cambiada`);
}
