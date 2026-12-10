"use client";

import { LinkOff, TimerOff } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef } from "react";

import { buttonVariants } from "@/components/ui/button";
import { RUTA_INGRESAR, RUTA_OLVIDE_CONTRASENA } from "@/lib/rutas";
import { cn } from "@/lib/utils";

// Las "24 horas" tienen que coincidir con AuthService.DuracionLinkContrasena de la API.
const TEXTOS = {
  incompleto: {
    Icono: LinkOff,
    titulo: "Este link está incompleto",
    texto:
      "Puede que se haya cortado al copiarlo. Volvé al mensaje que te mandamos y tocá el link, o pedí uno nuevo.",
  },
  vencido: {
    Icono: TimerOff,
    titulo: "Este link ya no sirve",
    texto:
      "Los links para crear una contraseña nueva sirven por 24 horas y una sola vez. Pedí uno nuevo: te lo mandamos enseguida.",
  },
} as const;

interface AvisoLinkContrasenaProps {
  motivo: keyof typeof TEXTOS;
  /** true si aparece en lugar del formulario después de enviarlo: el foco va al título para que se lea. */
  enfocar?: boolean;
}

/** Cuando el link del mail no sirve: explica por qué puede ser y ofrece pedir uno nuevo. */
export function AvisoLinkContrasena({ motivo, enfocar = false }: AvisoLinkContrasenaProps) {
  const idTitulo = useId();
  const tituloRef = useRef<HTMLHeadingElement>(null);
  const { Icono, titulo, texto } = TEXTOS[motivo];

  useEffect(() => {
    if (enfocar) tituloRef.current?.focus();
  }, [enfocar]);

  return (
    <section aria-labelledby={idTitulo} className="aparece-suave mt-8">
      <div className="flex items-start gap-3 rounded-2xl border-2 border-sol bg-nacar p-5">
        <Icono aria-hidden className="mt-1 size-7 shrink-0" />
        <div className="min-w-0">
          <h2 id={idTitulo} ref={tituloRef} tabIndex={-1} className="text-2xl leading-snug font-bold">
            {titulo}
          </h2>
          <p className="mt-2 text-lg leading-normal">{texto}</p>
        </div>
      </div>

      <Link href={RUTA_OLVIDE_CONTRASENA} className={cn(buttonVariants({ size: "xl" }), "mt-8 w-full")}>
        Pedir un link nuevo
      </Link>
      <Link
        href={RUTA_INGRESAR}
        className={cn(buttonVariants({ variant: "outline", size: "xl" }), "mt-4 w-full")}
      >
        Volver a Ingresar
      </Link>
    </section>
  );
}
