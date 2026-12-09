"use client";

import { Info, Luggage, Store } from "lucide-react";
import { useActionState } from "react";

import { registrarse } from "@/actions/auth";
import { useErroresFormulario } from "@/hooks/use-errores-formulario";
import {
  CAMPOS_REGISTRO,
  LIMITES,
  validarCampoRegistro,
  type CampoRegistro,
} from "@/lib/validaciones";
import type { EstadoFormulario } from "@/types/formularios";

import { BotonEnviar } from "./boton-enviar";
import { CampoContrasena } from "./campo-contrasena";
import { CampoTexto } from "./campo-texto";
import { CampoWhatsapp } from "./campo-whatsapp";
import { Paso } from "./paso";
import { ResumenErrores, type EnlaceError } from "./resumen-errores";
import { SelectorTipoCuenta } from "./selector-tipo-cuenta";

const ESTADO_INICIAL: EstadoFormulario<CampoRegistro> = {};

/** A qué cajita lleva cada enlace del resumen de errores. */
const PRIMER_INPUT: Record<CampoRegistro, string> = {
  tipoCuenta: "tipoCuenta-Turista",
  nombre: "nombre",
  email: "email",
  password: "password",
  whatsapp: "whatsappArea",
};

export function FormularioRegistro() {
  const [estado, accion, enviando] = useActionState(registrarse, ESTADO_INICIAL);
  const { formRef, avisoRef, errores, aviso, avisoDelServidor, alCambiar, alSalir, alEnviar } =
    useErroresFormulario(estado, validarCampoRegistro, CAMPOS_REGISTRO);
  const valores = estado.valores ?? {};

  const enlaces: EnlaceError[] = CAMPOS_REGISTRO.flatMap((campo) => {
    const texto = errores[campo];
    return texto ? [{ campo: PRIMER_INPUT[campo], texto }] : [];
  });

  return (
    <form
      ref={formRef}
      action={accion}
      noValidate
      onChange={alCambiar}
      onBlur={alSalir}
      onSubmit={(evento) => {
        if (enviando) return evento.preventDefault();
        alEnviar(evento, "Faltan algunos datos o hay que corregirlos. Te los marcamos abajo.");
      }}
      className="group/registro flex flex-col gap-10"
    >
      {aviso && (
        <ResumenErrores
          ref={avisoRef}
          titulo="No pudimos crear tu cuenta"
          enlaces={enlaces}
          sugerencia={avisoDelServidor ? estado.sugerencia : undefined}
        >
          {aviso}
        </ResumenErrores>
      )}

      <Paso
        numero={1}
        titulo="¿Cómo vas a usar SapucApp?"
        comoGrupo
        describedBy={errores.tipoCuenta ? "tipoCuenta-error" : undefined}
      >
        <SelectorTipoCuenta
          valorInicial={valores.tipoCuenta}
          error={errores.tipoCuenta}
          opciones={[
            {
              valor: "Turista",
              titulo: "Quiero conocer Corrientes",
              descripcion: "Para buscar y reservar peñas, alojamientos, traslados y guías.",
              etiqueta: "Cuenta de turista",
              icono: <Luggage className="size-7" />,
              colorIcono: "bg-sol",
            },
            {
              valor: "Prestador",
              titulo: "Quiero ofrecer mis servicios",
              descripcion: "Para publicar tu peña, alojamiento, traslado o recorrido guiado.",
              etiqueta: "Cuenta de prestador",
              icono: <Store className="size-7" />,
              colorIcono: "bg-coral",
            },
          ]}
        />
      </Paso>

      <div aria-hidden className="separador-fuelle" />

      <Paso numero={2} titulo="Tus datos">
        <CampoTexto
          nombre="nombre"
          etiqueta="Nombre y apellido"
          ayuda="Así te van a ver en SapucApp. Por ejemplo: Ramón Benítez."
          autoComplete="name"
          autoCapitalize="words"
          maxLength={LIMITES.nombre}
          defaultValue={valores.nombre}
          error={errores.nombre}
        />
        <CampoTexto
          nombre="email"
          etiqueta="Email"
          ayuda="Lo vas a usar para ingresar. Por ejemplo: ramon.benitez@gmail.com"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={LIMITES.email}
          defaultValue={valores.email}
          error={errores.email}
        />
        <CampoContrasena
          etiqueta="Creá una contraseña"
          autoComplete="new-password"
          minimo={LIMITES.passwordMinimo}
          error={errores.password}
        />
      </Paso>

      <div aria-hidden className="separador-fuelle" />

      <Paso numero={3} titulo="Tu WhatsApp" nota="(opcional)" comoGrupo describedBy="whatsapp-para-que">
        <p id="whatsapp-para-que" className="-mt-2 text-lg leading-normal text-foreground">
          Sirve para que puedan escribirte por tus reservas.
        </p>
        {/* Solo aparece si eligió "Quiero ofrecer mis servicios" (CSS con :has, sin JavaScript). */}
        <p className="hidden items-start gap-3 rounded-xl border-2 border-sol bg-nacar p-4 text-lg leading-normal text-foreground group-has-[#tipoCuenta-Prestador:checked]/registro:flex">
          <Info aria-hidden className="mt-0.5 size-6 shrink-0" />
          <span>
            <strong>Te lo recomendamos:</strong> así los turistas te pueden escribir cuando confirmás
            su reserva.
          </span>
        </p>
        <CampoWhatsapp
          error={errores.whatsapp}
          valores={{
            area: valores.whatsappArea,
            numero: valores.whatsappNumero,
            exterior: valores.whatsappExterior,
          }}
        />
      </Paso>

      <BotonEnviar enviando={enviando} textoEnviando="Creando tu cuenta…">
        Crear mi cuenta
      </BotonEnviar>
    </form>
  );
}
