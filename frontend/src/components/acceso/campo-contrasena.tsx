"use client";

import { Check, Circle, Eye, EyeOff } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import { cn } from "@/lib/utils";

import { CampoTexto } from "./campo-texto";

interface CampoContrasenaProps
  extends Omit<ComponentProps<typeof CampoTexto>, "type" | "extra" | "nombre" | "ayuda"> {
  autoComplete: "current-password" | "new-password";
  /** name del input. Por defecto "password"; se cambia si el formulario tiene dos (ej. "repetir"). */
  nombre?: string;
  /** Texto de ayuda fijo, arriba del requisito de largo y del aviso de mayúsculas. */
  ayuda?: ReactNode;
  /** Si se indica, muestra en vivo si ya alcanza el mínimo de caracteres (para el registro). */
  minimo?: number;
}

/**
 * Campo de contraseña con:
 * - botón "Mostrar" con texto (no solo un ojito), para ver lo que se escribió;
 * - aviso cuando están activadas las mayúsculas;
 * - en el registro, el requisito de largo que se tilda solo al cumplirse.
 */
export function CampoContrasena({
  autoComplete,
  nombre = "password",
  id,
  ayuda: ayudaFija,
  minimo,
  ...props
}: CampoContrasenaProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [visible, setVisible] = useState(false);
  const [mayusculas, setMayusculas] = useState(false);
  const [largo, setLargo] = useState(0);

  // Después de enviar, React vacía la contraseña (no la devolvemos por seguridad): reiniciamos el contador.
  useEffect(() => {
    const form = inputRef.current?.form;
    const reiniciar = () => setLargo(0);
    form?.addEventListener("reset", reiniciar);
    return () => form?.removeEventListener("reset", reiniciar);
  }, []);

  function revisarMayusculas(evento: KeyboardEvent<HTMLInputElement>) {
    setMayusculas(evento.getModifierState("CapsLock"));
  }

  const cumpleMinimo = minimo !== undefined && largo >= minimo;

  const ayuda =
    ayudaFija !== undefined || minimo !== undefined || mayusculas ? (
      <>
        {ayudaFija !== undefined && <span className="block">{ayudaFija}</span>}
        {minimo !== undefined && (
          <span
            className={cn(
              "flex items-start gap-2",
              cumpleMinimo && "font-bold text-exito",
            )}
          >
            {cumpleMinimo ? (
              <Check aria-hidden className="mt-0.5 size-6 shrink-0" strokeWidth={3} />
            ) : (
              <Circle aria-hidden className="mt-0.5 size-6 shrink-0" />
            )}
            {cumpleMinimo
              ? `Listo: tiene ${minimo} o más letras o números.`
              : `Al menos ${minimo} letras o números. Te conviene anotarla en un lugar seguro.`}
          </span>
        )}
        {mayusculas && (
          <span className="mt-1 block font-bold text-foreground">
            Ojo: tenés activadas las MAYÚSCULAS.
          </span>
        )}
      </>
    ) : undefined;

  return (
    <>
      <CampoTexto
        {...props}
        ref={inputRef}
        nombre={nombre}
        id={id}
        type={visible ? "text" : "password"}
        autoComplete={autoComplete}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        onKeyDown={revisarMayusculas}
        onKeyUp={revisarMayusculas}
        onChange={(evento) => setLargo(evento.currentTarget.value.length)}
        ayuda={ayuda}
        extra={
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-controls={id ?? nombre}
            className="m-1.5 inline-flex shrink-0 items-center gap-2 rounded-lg bg-secondary px-3.5 text-lg font-bold text-noche transition-[background-color,transform] duration-150 hover:bg-[#ffdcc0] active:scale-[0.97]"
          >
            {visible ? <EyeOff aria-hidden className="size-6" /> : <Eye aria-hidden className="size-6" />}
            {visible ? "Ocultar" : "Mostrar"}
            <span className="sr-only"> contraseña</span>
          </button>
        }
      />
      {/* Aviso para lectores de pantalla cuando cambia la visibilidad. */}
      <p className="sr-only" aria-live="polite">
        {visible ? "La contraseña está visible." : ""}
      </p>
    </>
  );
}
