"use client";

import { MailCheck } from "lucide-react";
import Link from "next/link";
import { useActionState, useEffect, useId, useRef } from "react";

import { pedirCambioDeContrasena } from "@/actions/auth";
import { Button, buttonVariants } from "@/components/ui/button";
import { useErroresFormulario } from "@/hooks/use-errores-formulario";
import { RUTA_INGRESAR } from "@/lib/rutas";
import { cn } from "@/lib/utils";
import { CAMPOS_OLVIDE, LIMITES, validarCampoOlvide } from "@/lib/validaciones";
import type { EstadoOlvideContrasena } from "@/types/formularios";

import { BotonEnviar } from "./boton-enviar";
import { CampoTexto } from "./campo-texto";
import { ResumenErrores } from "./resumen-errores";

const ESTADO_INICIAL: EstadoOlvideContrasena = {};

// Las "24 horas" tienen que coincidir con AuthService.DuracionLinkContrasena de la API.
const PASOS = [
  "Abrí el mensaje de SapucApp en tu correo.",
  "Tocá el link del mensaje. Sirve por 24 horas.",
  "Elegí tu contraseña nueva. ¡Y listo!",
];

/**
 * «¿Olvidaste tu contraseña?»: pide el email y, cuando la API responde, explica qué hacer después.
 * Funciona también sin JavaScript: el formulario lo procesa la Server Action.
 */
export function FormularioOlvideContrasena() {
  const [estado, accion, enviando] = useActionState(pedirCambioDeContrasena, ESTADO_INICIAL);
  const { formRef, avisoRef, errores, aviso, alCambiar, alSalir, alEnviar } = useErroresFormulario(
    estado,
    validarCampoOlvide,
    CAMPOS_OLVIDE,
  );
  const idEmail = useId();
  const emailRef = useRef<HTMLInputElement>(null);

  // Volvió con «Corregir el email»: dejamos el cursor en el email para que lo arregle.
  useEffect(() => {
    if (estado.corregir) emailRef.current?.focus();
  }, [estado]);

  if (estado.enviadoA) {
    return <LinkEnviado email={estado.enviadoA} accion={accion} />;
  }

  return (
    <>
      <p className="mt-3 text-xl leading-normal text-pretty text-muted-foreground">
        No pasa nada. Escribí el email de tu cuenta y te mandamos un link para crear una contraseña nueva.
      </p>

      <form
        ref={formRef}
        action={accion}
        noValidate // los avisos los mostramos nosotros, más claros que los del navegador
        onChange={alCambiar}
        onBlur={alSalir}
        onSubmit={(evento) => {
          if (enviando) return evento.preventDefault(); // evita enviar dos veces
          alEnviar(evento, "Revisá el email y probá de nuevo.");
        }}
        className="mt-8 flex flex-col gap-7"
      >
        {aviso && (
          <ResumenErrores
            ref={avisoRef}
            titulo="No pudimos mandarte el link"
            enlaces={errores.email ? [{ campo: idEmail, texto: errores.email }] : []}
          >
            {aviso}
          </ResumenErrores>
        )}

        <CampoTexto
          ref={emailRef}
          id={idEmail}
          nombre="email"
          etiqueta="Email de tu cuenta"
          ayuda="El mismo con el que ingresás. Por ejemplo: rosa.benitez@gmail.com"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={LIMITES.email}
          defaultValue={estado.valores?.email}
          error={errores.email}
        />

        <BotonEnviar enviando={enviando} textoEnviando="Enviando…">
          Mandarme el link
        </BotonEnviar>
      </form>

      <p className="mt-10 text-center text-lg">
        ¿Te acordaste?{" "}
        <Link
          href={RUTA_INGRESAR}
          className="inline-flex min-h-12 items-center font-bold underline decoration-fucsia decoration-2 underline-offset-4"
        >
          Volvé a Ingresar
        </Link>
      </p>
    </>
  );
}

interface LinkEnviadoProps {
  email: string;
  /** La misma acción del formulario: «Corregir el email» la usa para volver a mostrarlo. */
  accion: (datos: FormData) => void;
}

/** Lo que se ve después de pedir el link: qué hacer ahora y cómo corregir el email si estaba mal. */
function LinkEnviado({ email, accion }: LinkEnviadoProps) {
  const idTitulo = useId();
  const tituloRef = useRef<HTMLHeadingElement>(null);

  // El formulario desapareció: llevamos el foco al título, así el lector de pantalla lee el aviso.
  useEffect(() => {
    tituloRef.current?.focus();
  }, []);

  return (
    <section aria-labelledby={idTitulo} className="aparece-suave mt-8">
      <div className="flex items-start gap-3 rounded-2xl border-2 border-exito/40 bg-exito-suave p-5">
        <MailCheck aria-hidden className="mt-1 size-7 shrink-0 text-exito" />
        <div className="min-w-0">
          <h2
            id={idTitulo}
            ref={tituloRef}
            tabIndex={-1}
            className="text-2xl leading-snug font-bold text-exito"
          >
            Revisá tu email
          </h2>
          {/* Dice "si" porque no sabemos si la cuenta existe: la API responde igual en los dos casos. */}
          <p className="mt-2 text-lg leading-normal text-foreground">
            Si <strong className="break-all">{email}</strong> es el email de una cuenta de SapucApp, te
            mandamos un mensaje con un link para crear tu contraseña nueva.
          </p>
        </div>
      </div>

      <ol className="mt-8 flex flex-col gap-4">
        {PASOS.map((paso, indice) => (
          <li key={paso} className="flex items-start gap-3 text-lg leading-normal">
            <span
              aria-hidden
              className="grid size-9 shrink-0 place-items-center rounded-full bg-sol text-lg font-bold text-noche"
            >
              {indice + 1}
            </span>
            <span className="pt-1">{paso}</span>
          </li>
        ))}
      </ol>

      <p className="mt-8 rounded-2xl bg-muted p-5 text-lg leading-normal">
        <strong>¿No te llegó?</strong> Esperá unos minutos y buscalo en la carpeta «Correo no deseado» o
        «Spam».
      </p>

      <Link href={RUTA_INGRESAR} className={cn(buttonVariants({ size: "xl" }), "mt-8 w-full")}>
        Volver a Ingresar
      </Link>

      {/* Si escribió mal el email, vuelve el formulario con lo que había escrito (anda también sin JavaScript). */}
      <form action={accion} className="mt-4">
        <input type="hidden" name="intencion" value="corregir" />
        <input type="hidden" name="email" value={email} />
        <Button type="submit" variant="outline" size="xl" className="w-full">
          Corregir el email
        </Button>
      </form>
    </section>
  );
}
