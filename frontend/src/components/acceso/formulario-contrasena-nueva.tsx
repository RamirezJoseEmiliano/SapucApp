"use client";

import { useActionState, useId } from "react";

import { guardarContrasenaNueva } from "@/actions/auth";
import { useErroresFormulario } from "@/hooks/use-errores-formulario";
import {
  CAMPOS_CONTRASENA_NUEVA,
  LIMITES,
  validarCampoContrasenaNueva,
  type CampoContrasenaNueva,
} from "@/lib/validaciones";
import type { EstadoContrasenaNueva } from "@/types/formularios";

import { AvisoLinkContrasena } from "./aviso-link-contrasena";
import { BotonEnviar } from "./boton-enviar";
import { CampoContrasena } from "./campo-contrasena";
import { ResumenErrores, type EnlaceError } from "./resumen-errores";

const ESTADO_INICIAL: EstadoContrasenaNueva = {};

interface FormularioContrasenaNuevaProps {
  /** Salen del link del mail (la página ya los revisó). Viajan a la Server Action en campos ocultos. */
  email: string;
  token: string;
}

/** Pide la contraseña nueva dos veces y la guarda. Si el link ya no sirve, ofrece pedir otro. */
export function FormularioContrasenaNueva({ email, token }: FormularioContrasenaNuevaProps) {
  const [estado, accion, enviando] = useActionState(guardarContrasenaNueva, ESTADO_INICIAL);
  const { formRef, avisoRef, errores, aviso, alCambiar, alSalir, alEnviar, revisar } =
    useErroresFormulario(estado, validarCampoContrasenaNueva, CAMPOS_CONTRASENA_NUEVA);
  const idPassword = useId();
  const idRepetir = useId();

  if (estado.linkVencido) return <AvisoLinkContrasena motivo="vencido" enfocar />;

  /** A qué cajita lleva cada enlace del resumen de errores. */
  const ids: Record<CampoContrasenaNueva, string> = { password: idPassword, repetir: idRepetir };
  const enlaces: EnlaceError[] = CAMPOS_CONTRASENA_NUEVA.flatMap((campo) => {
    const texto = errores[campo];
    return texto ? [{ campo: ids[campo], texto }] : [];
  });

  return (
    <>
      <p className="mt-3 text-xl leading-normal text-pretty text-muted-foreground">
        Es para la cuenta <strong className="break-all text-foreground">{email}</strong>. Escribila dos
        veces, así nos aseguramos de que quedó bien.
      </p>

      <form
        ref={formRef}
        action={accion}
        noValidate // los avisos los mostramos nosotros, más claros que los del navegador
        onChange={(evento) => {
          alCambiar(evento);
          // Si ya avisamos que no son iguales y corrige la de arriba, revisamos la de abajo al instante.
          const nombre = evento.target instanceof HTMLInputElement ? evento.target.name : "";
          if (nombre === "password" && errores.repetir) revisar("repetir");
        }}
        onBlur={alSalir}
        onSubmit={(evento) => {
          if (enviando) return evento.preventDefault(); // evita enviar dos veces
          alEnviar(evento, "Revisá las contraseñas marcadas y probá de nuevo.");
        }}
        className="mt-8 flex flex-col gap-7"
      >
        {aviso && (
          <ResumenErrores ref={avisoRef} titulo="No pudimos guardar tu contraseña" enlaces={enlaces}>
            {aviso}
          </ResumenErrores>
        )}

        {/* El email y el token del link viajan escondidos. El email, además, le dice al administrador
            de contraseñas del navegador de qué cuenta es la contraseña nueva. */}
        <input type="hidden" name="token" value={token} />
        <input type="email" name="email" value={email} autoComplete="username" readOnly hidden />

        <CampoContrasena
          id={idPassword}
          etiqueta="Contraseña nueva"
          autoComplete="new-password"
          minimo={LIMITES.passwordMinimo}
          error={errores.password}
        />
        <CampoContrasena
          id={idRepetir}
          nombre="repetir"
          etiqueta="Repetí la contraseña nueva"
          ayuda="Escribila otra vez, igual que arriba."
          autoComplete="new-password"
          error={errores.repetir}
        />

        <BotonEnviar enviando={enviando} textoEnviando="Guardando…">
          Guardar mi contraseña nueva
        </BotonEnviar>
      </form>
    </>
  );
}
