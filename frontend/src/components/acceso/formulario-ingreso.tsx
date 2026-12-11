"use client";

import Link from "next/link";
import { Suspense, useActionState } from "react";

import { ingresar } from "@/actions/auth";
import { useErroresFormulario } from "@/hooks/use-errores-formulario";
import { RUTA_OLVIDE_CONTRASENA } from "@/lib/rutas";
import { CAMPOS_INGRESO, validarCampoIngreso, type CampoIngreso } from "@/lib/validaciones";
import type { EstadoFormulario } from "@/types/formularios";

import { BotonEnviar } from "./boton-enviar";
import { CampoContrasena } from "./campo-contrasena";
import { CampoTexto } from "./campo-texto";
import { CampoVolver } from "./campo-volver";
import { ResumenErrores, type EnlaceError } from "./resumen-errores";

const ESTADO_INICIAL: EstadoFormulario<CampoIngreso> = {};

export function FormularioIngreso() {
  // useActionState conecta el formulario con la Server Action y nos da su última respuesta.
  const [estado, accion, enviando] = useActionState(ingresar, ESTADO_INICIAL);
  const { formRef, avisoRef, errores, aviso, avisoDelServidor, alCambiar, alSalir, alEnviar } =
    useErroresFormulario(estado, validarCampoIngreso, CAMPOS_INGRESO);

  const enlaces: EnlaceError[] = CAMPOS_INGRESO.flatMap((campo) => {
    const texto = errores[campo];
    return texto ? [{ campo, texto }] : [];
  });

  return (
    <form
      ref={formRef}
      action={accion}
      noValidate // los avisos los mostramos nosotros, más claros que los del navegador
      onChange={alCambiar}
      onBlur={alSalir}
      onSubmit={(evento) => {
        if (enviando) return evento.preventDefault(); // evita enviar dos veces
        alEnviar(evento, "Revisá los datos marcados y probá de nuevo.");
      }}
      className="flex flex-col gap-7"
    >
      {aviso && (
        <ResumenErrores
          ref={avisoRef}
          titulo="No pudimos hacerte ingresar"
          enlaces={enlaces}
          sugerencia={avisoDelServidor ? estado.sugerencia : undefined}
        >
          {aviso}
        </ResumenErrores>
      )}

      <CampoTexto
        nombre="email"
        etiqueta="Email"
        ayuda="Por ejemplo: rosa.benitez@gmail.com"
        type="email"
        inputMode="email"
        autoComplete="email"
        autoCapitalize="none"
        spellCheck={false}
        defaultValue={estado.valores?.email}
        error={errores.email}
      />

      <CampoContrasena etiqueta="Contraseña" autoComplete="current-password" error={errores.password} />

      {/* Pegado a la contraseña, que es donde la persona se da cuenta de que no se acuerda. */}
      <p className="-mt-4 text-lg">
        <Link
          href={RUTA_OLVIDE_CONTRASENA}
          className="inline-flex min-h-12 items-center font-bold underline decoration-fucsia decoration-2 underline-offset-4"
        >
          ¿Olvidaste tu contraseña?
        </Link>
      </p>

      {/* Si venía de una página privada, después de ingresar lo llevamos ahí. */}
      <Suspense fallback={null}>
        <CampoVolver />
      </Suspense>

      <BotonEnviar enviando={enviando} textoEnviando="Ingresando…">
        Ingresar
      </BotonEnviar>
    </form>
  );
}
