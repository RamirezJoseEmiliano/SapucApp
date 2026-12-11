"use client";

import { ChevronRight, CircleCheck, ExternalLink, Info, LocateFixed } from "lucide-react";
import { useRef, useState } from "react";

import { MensajeError } from "@/components/acceso/mensaje-error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import { leerCoordenadas, quedaEnCorrientes } from "@/lib/validaciones-servicio";

type AvisoGps = { tipo: "buscando" | "listo" | "problema"; texto: string };

const AVISOS_GPS = {
  buscando: "Buscando dónde estás… Si el teléfono te pregunta, tocá «Permitir».",
  listo: "Listo: cargamos el lugar donde estás ahora.",
  sinPermiso:
    "No nos diste permiso para ver dónde estás. Podés copiar la ubicación de Google Maps (te explicamos cómo abajo).",
  noSeSabe: "No pudimos saber dónde estás. Probá de nuevo al aire libre, o copiá la ubicación de Google Maps.",
  fueraDeCorrientes:
    "El lugar donde estás ahora no queda en Corrientes, así que no lo cargamos. Copiá la ubicación del servicio desde Google Maps.",
  sinGps: "Este navegador no puede ver tu ubicación. Copiá la ubicación de Google Maps (te explicamos cómo abajo).",
} as const;

interface CampoUbicacionProps {
  error?: string;
  valorInicial?: string;
}

/**
 * La ubicación exacta para el mapa (opcional). Se puede cargar de dos maneras:
 * - con el botón "Usar dónde estoy ahora" (el GPS del teléfono), si la persona está en el lugar;
 * - pegando las coordenadas que copia de Google Maps.
 * Si la deja vacía, la Server Action usa el centro de la localidad.
 */
export function CampoUbicacion({ error, valorInicial = "" }: CampoUbicacionProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [texto, setTexto] = useState(valorInicial);
  const [avisoGps, setAvisoGps] = useState<AvisoGps | null>(null);

  const coordenadas = leerCoordenadas(texto);
  const enCorrientes = coordenadas !== null && quedaEnCorrientes(coordenadas);
  const describedBy = [error ? "ubicacion-error" : null, "ubicacion-ayuda"].filter(Boolean).join(" ");

  function usarDondeEstoy() {
    if (!("geolocation" in navigator)) {
      setAvisoGps({ tipo: "problema", texto: AVISOS_GPS.sinGps });
      return;
    }
    setAvisoGps({ tipo: "buscando", texto: AVISOS_GPS.buscando });
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const aqui = { latitud: coords.latitude, longitud: coords.longitude };
        if (!quedaEnCorrientes(aqui)) {
          setAvisoGps({ tipo: "problema", texto: AVISOS_GPS.fueraDeCorrientes });
          return;
        }
        // 5 decimales: alcanza para ubicar una casa (un metro, más o menos).
        escribirEnCampo(inputRef.current, `${aqui.latitud.toFixed(5)}, ${aqui.longitud.toFixed(5)}`);
        setAvisoGps({ tipo: "listo", texto: AVISOS_GPS.listo });
      },
      (problema) => {
        const sinPermiso = problema.code === problema.PERMISSION_DENIED;
        setAvisoGps({ tipo: "problema", texto: sinPermiso ? AVISOS_GPS.sinPermiso : AVISOS_GPS.noSeSabe });
      },
      { enableHighAccuracy: true, timeout: 20_000, maximumAge: 60_000 },
    );
  }

  return (
    <div data-campo="ubicacion" className={cn("flex flex-col gap-4", error && "border-l-4 border-destructive pl-4")}>
      <div className="flex flex-col gap-2">
        <label htmlFor="ubicacion" className="text-xl leading-snug font-bold text-foreground">
          Ubicación exacta en el mapa <span className="font-normal text-muted-foreground">(opcional)</span>
        </label>
        <p id="ubicacion-ayuda" className="text-lg leading-normal text-muted-foreground">
          Son dos números, como <span className="whitespace-nowrap">-27.4692, -58.8306</span>. Si lo dejás
          vacío, en el mapa marcamos el centro de la localidad.
        </p>
      </div>

      <div className="flex flex-col items-start gap-2">
        <Button type="button" variant="outline" size="lg" onClick={usarDondeEstoy}>
          <LocateFixed aria-hidden />
          Usar dónde estoy ahora
        </Button>
        <p className="text-lg text-muted-foreground">Sirve si ahora estás en el lugar del servicio.</p>
      </div>

      {/* role="status": el lector de pantalla anuncia lo que pasó con el GPS. */}
      <div role="status">
        {avisoGps && (
          <p
            className={cn(
              "aparece-suave flex items-start gap-2 rounded-xl px-4 py-3 text-lg",
              avisoGps.tipo === "listo" && "bg-exito-suave text-exito",
              avisoGps.tipo === "buscando" && "bg-muted text-foreground",
              avisoGps.tipo === "problema" && "border-2 border-sol bg-nacar text-foreground",
            )}
          >
            {avisoGps.tipo === "listo" && <CircleCheck aria-hidden className="mt-0.5 size-6 shrink-0" />}
            {avisoGps.tipo === "buscando" && <Spinner aria-hidden className="mt-0.5 size-6 shrink-0" />}
            {avisoGps.tipo === "problema" && <Info aria-hidden className="mt-0.5 size-6 shrink-0" />}
            <span>{avisoGps.texto}</span>
          </p>
        )}
      </div>

      {error && <MensajeError id="ubicacion-error">{error}</MensajeError>}
      <Input
        ref={inputRef}
        id="ubicacion"
        name="ubicacion"
        inputMode="text"
        autoComplete="off"
        spellCheck={false}
        maxLength={60}
        defaultValue={valorInicial}
        onChange={(evento) => setTexto(evento.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className="sm:max-w-md"
      />

      {/* Para confirmar que es el lugar correcto, antes de publicar. */}
      {enCorrientes && coordenadas && (
        <a
          href={`https://www.google.com/maps?q=${coordenadas.latitud},${coordenadas.longitud}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-12 items-center gap-2 self-start text-lg font-bold underline decoration-fucsia decoration-2 underline-offset-4"
        >
          Ver este lugar en Google Maps
          <ExternalLink aria-hidden className="size-5" />
          <span className="sr-only">(se abre en otra pestaña)</span>
        </a>
      )}

      <details className="group/ayuda-mapa">
        <summary className="inline-flex min-h-12 list-none items-center gap-2 text-lg font-bold text-foreground underline underline-offset-4 [&::-webkit-details-marker]:hidden">
          <ChevronRight
            aria-hidden
            className="size-6 shrink-0 transition-transform duration-200 group-open/ayuda-mapa:rotate-90"
          />
          ¿Cómo copio la ubicación de Google Maps?
        </summary>
        <ol className="mt-3 flex list-decimal flex-col gap-2 rounded-xl bg-muted py-4 pr-4 pl-10 text-lg leading-normal text-foreground">
          <li>Abrí Google Maps y buscá el lugar de tu servicio.</li>
          <li>
            En el celular, dejá el dedo apretado sobre el lugar exacto hasta que aparezca un alfiler rojo. En la
            computadora, hacé clic con el botón derecho sobre el lugar.
          </li>
          <li>Vas a ver dos números, como -27.4692, -58.8306. Copialos.</li>
          <li>Volvé acá y pegalos en la caja de arriba.</li>
        </ol>
      </details>
    </div>
  );
}

/**
 * Escribe en una cajita como si lo hubiera escrito la persona, para que el formulario se entere
 * (y, por ejemplo, saque el aviso de error si ya está bien). React no se entera si solo cambiamos
 * input.value: hay que usar el "setter" original del navegador y avisar con un evento "input".
 */
function escribirEnCampo(input: HTMLInputElement | null, valor: string) {
  if (!input) return;
  const setterOriginal = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
  setterOriginal?.call(input, valor);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}
