"use client";

import { Plus, Trash2 } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";

import { Button } from "@/components/ui/button";

// Lo que comparten las filas de fechas y de fotos: agregar, quitar y a dónde va el cursor.

export interface Fila {
  /** Número que no cambia aunque se quiten otras filas (y nunca se repite). Va en el name de las cajitas. */
  id: number;
  /** Lo que aparece escrito al agregar la fila (por ejemplo, los lugares de la fecha anterior). */
  valorInicial?: string;
}

/**
 * Las filas de una lista que la persona puede agrandar o achicar.
 * `primerCampo(id)` es el id de la primera cajita de cada fila: ahí ponemos el cursor al agregar o quitar.
 */
export function useFilas(primerCampo: (id: number) => string) {
  const [filas, setFilas] = useState<Fila[]>([{ id: 1 }]);
  // Contador que solo crece: si se quita la fila 2 y se agrega otra, la nueva es la 3.
  // Así nunca hereda lo que el servidor había devuelto para una fila que ya no está.
  const siguienteId = useRef(2);

  function agregar(valorInicial?: string) {
    const id = siguienteId.current++;
    // flushSync dibuja la fila nueva en el momento, para poder poner el cursor en ella.
    flushSync(() => setFilas((anteriores) => [...anteriores, { id, valorInicial }]));
    document.getElementById(primerCampo(id))?.focus();
  }

  function quitar(id: number) {
    const posicion = filas.findIndex((fila) => fila.id === id);
    // El cursor va a la fila que ocupa su lugar (o a la anterior, si era la última).
    const vecina = filas[posicion + 1] ?? filas[posicion - 1];
    flushSync(() => setFilas((anteriores) => anteriores.filter((fila) => fila.id !== id)));
    if (vecina) document.getElementById(primerCampo(vecina.id))?.focus();
  }

  return { filas, agregar, quitar };
}

interface TarjetaFilaProps {
  /** Para el lector de pantalla y a la vista: "Fecha 2", "Foto 1". */
  titulo: string;
  idTitulo: string;
  /** Si es null, no se muestra el botón (siempre tiene que quedar una fila). */
  alQuitar: (() => void) | null;
  children: ReactNode;
}

/**
 * Una fila: una tarjeta con su título, el botón "Quitar" y las cajitas.
 * role="group" con el título hace que el lector de pantalla diga "Fecha 2" al entrar a sus cajitas.
 */
export function TarjetaFila({ titulo, idTitulo, alQuitar, children }: TarjetaFilaProps) {
  return (
    <li>
      <div role="group" aria-labelledby={idTitulo} className="rounded-2xl border-2 border-border bg-card p-4 sm:p-5">
        <div className="flex min-h-12 flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <p id={idTitulo} className="text-xl font-bold text-foreground">
            {titulo}
          </p>
          {alQuitar && (
            <Button
              type="button"
              variant="ghost"
              size="lg"
              onClick={alQuitar}
              // "Quitar la fecha 2": el nombre empieza con lo que dice el botón (así lo encuentra el control por voz).
              aria-label={`Quitar la ${titulo.toLowerCase()}`}
              className="-mr-2 text-vino underline underline-offset-4"
            >
              <Trash2 aria-hidden />
              Quitar
            </Button>
          )}
        </div>
        <div className="mt-3">{children}</div>
      </div>
    </li>
  );
}

interface BotonAgregarProps {
  onClick: () => void;
  /** Cuando ya no se pueden agregar más, en vez del botón se muestra este aviso. */
  avisoMaximo: string | null;
  children: ReactNode;
}

export function BotonAgregar({ onClick, avisoMaximo, children }: BotonAgregarProps) {
  if (avisoMaximo) {
    return <p className="rounded-xl bg-muted p-4 text-lg text-foreground">{avisoMaximo}</p>;
  }
  return (
    <Button type="button" variant="outline" size="lg" onClick={() => onClick()} className="self-start">
      <Plus aria-hidden />
      {children}
    </Button>
  );
}
