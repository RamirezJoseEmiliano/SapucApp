import { MessageCircle } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { esLinkWhatsapp, primerNombre } from "@/lib/reservas";
import { cn } from "@/lib/utils";

interface BotonWhatsappProps {
  /** El link que arma la API (solo viene si la reserva está confirmada y la otra persona cargó su teléfono). */
  url: string | null;
  /** A quién le escribe: el prestador (si mira el turista) o el turista (si mira el prestador). */
  nombre: string;
}

/**
 * «Escribirle a Laura por WhatsApp»: abre WhatsApp con un mensaje ya escrito sobre la reserva.
 * Si la otra persona no cargó su WhatsApp, lo decimos en vez de mostrar un botón que no anda.
 */
export function BotonWhatsapp({ url, nombre }: BotonWhatsappProps) {
  const persona = primerNombre(nombre);

  if (!esLinkWhatsapp(url)) {
    return (
      <p className="rounded-xl bg-muted p-4 text-lg leading-normal text-foreground">
        {persona} no cargó su WhatsApp en SapucApp.
      </p>
    );
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          buttonVariants({ size: "xl" }),
          // Verde de WhatsApp oscurecido: el texto crema encima da 7.7:1. Con nombres largos, el texto baja de línea.
          "h-auto min-h-15 bg-exito py-2.5 text-center whitespace-normal text-crema hover:bg-[color-mix(in_oklch,var(--color-exito),black_15%)] max-sm:w-full",
        )}
      >
        <MessageCircle aria-hidden />
        Escribirle a {persona} por WhatsApp
      </a>
      <p className="text-lg text-muted-foreground">Se abre WhatsApp con un mensaje ya escrito.</p>
    </div>
  );
}
