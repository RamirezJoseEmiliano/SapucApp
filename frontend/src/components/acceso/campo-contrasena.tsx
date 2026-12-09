"use client";

import { Check, Circle, Eye, EyeOff } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentProps,
  type KeyboardEvent,
} from "react";

import { CampoTexto } from "./campo-texto";

interface CampoContrasenaProps
  extends Omit<ComponentProps<typeof CampoTexto>, "type" | "extra" | "nombre" | "ayuda"> {
  autoComplete: "current-password" | "new-password";
  /** Si se indica, muestra en vivo si ya alcanza el mínimo de caracteres (para el registro). */
  minimo?: number;
}

/**
 * Campo de contraseña con:
 * - botón "Mostrar" con texto (no solo un ojito), para ver lo que se escribió;
 * - aviso cuando están activadas las mayúsculas;
 * - en el registro, el requisito de largo que se tilda solo al cumplirse.
 */
export function CampoContrasena({ autoComplete, minimo, ...props }: CampoContrasenaProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [visible, setVisible] = useState(false);
  const [mayusculas, setMayusculas] = useState(false);
  const [largo, setLargo] = useState(0);

  // Después de enviar, React limpia la contraseña (no la devolvemos por seguridad): reiniciamos el contador.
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
    minimo !== undefined || mayusculas ? (
      <>
        {minimo !== undefined && (
          <span
            aria-live="polite"
            data-cumple={cumpleMinimo || undefined}
            className="requisito flex items-center gap-2"
          >
            {cumpleMinimo ? (
              <Check aria-hidden className="size-5 shrink-0" strokeWidth={3} />
            ) : (
              <Circle aria-hidden className="size-5 shrink-0" />
            )}
            {cumpleMinimo
              ? `Listo: tiene ${minimo} o más letras o números.`
              : `Al menos ${minimo} letras o números. Te conviene anotarla en un lugar seguro.`}
          </span>
        )}
        {mayusculas && (
          <span role="status" className="mt-1 block font-bold text-foreground">
            Ojo: tenés activadas las MAYÚSCULAS.
          </span>
        )}
      </>
    ) : undefined;

  return (
    <CampoTexto
      {...props}
      ref={inputRef}
      nombre="password"
      type={visible ? "text" : "password"}
      autoComplete={autoComplete}
      autoCapitalize="none"
      autoCorrect="off"
      spellCheck={false}
      onKeyDown={revisarMayusculas}
      onKeyUp={revisarMayusculas}
      onChange={(evento: ChangeEvent<HTMLInputElement>) => setLargo(evento.target.value.length)}
      ayuda={ayuda}
      extra={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-pressed={visible}
          aria-controls="password"
          className="boton-mostrar inline-flex h-14 shrink-0 items-center gap-2 rounded-xl border-2 border-input bg-card px-4 text-lg font-bold text-foreground"
        >
          {visible ? <EyeOff aria-hidden className="size-5" /> : <Eye aria-hidden className="size-5" />}
          {visible ? "Ocultar" : "Mostrar"}
        </button>
      }
    />
  );
}
