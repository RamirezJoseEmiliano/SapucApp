"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";

interface FotoServicioProps {
  src: string;
  alt: string;
  sizes: string;
  prioritaria: boolean;
  /** Lo que se ve si la foto no carga: el dibujo de la categoría, igual que en los servicios sin fotos. */
  respaldo: ReactNode;
}

/**
 * La foto de un servicio. Las fotos son direcciones que escribe el prestador: si una está mal o su sitio
 * no responde, en vez del ícono de "imagen rota" del navegador mostramos el respaldo.
 * Es de cliente porque se entera del error con onError, un evento del navegador.
 */
export function FotoServicio({ src, alt, sizes, prioritaria, respaldo }: FotoServicioProps) {
  const [rota, setRota] = useState(false);
  if (rota) return respaldo;

  return (
    // unoptimized: las fotos pueden venir de cualquier sitio (las carga cada prestador), así que se muestran
    // tal cual. El optimizador de Next pediría anotar cada sitio permitido en next.config.ts.
    <Image
      src={src}
      alt={alt}
      fill
      unoptimized
      sizes={sizes}
      loading={prioritaria ? "eager" : undefined}
      fetchPriority={prioritaria ? "high" : undefined}
      // El sitio de la foto no se entera de qué página de SapucApp la está mostrando.
      referrerPolicy="no-referrer"
      // Si falló antes de que cargara el JavaScript, next/image la vuelve a pedir para que onError se entere.
      onError={() => setRota(true)}
      className="object-cover"
    />
  );
}
