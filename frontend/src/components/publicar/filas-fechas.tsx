"use client";

import { useState, type ComponentProps } from "react";

import { MensajeError } from "@/components/acceso/mensaje-error";
import { Input } from "@/components/ui/input";
import { esFechaValida, formatearFecha } from "@/lib/fechas";
import { cn } from "@/lib/utils";
import { LIMITES_SERVICIO, nombreCupo, nombreDia } from "@/lib/validaciones-servicio";

import { BotonAgregar, TarjetaFila, type Fila } from "./filas";

interface FilasFechasProps {
  filas: Fila[];
  alAgregar: (valorInicial?: string) => void;
  alQuitar: (id: number) => void;
  /** "AAAA-MM-DD": el calendario no deja elegir días anteriores. */
  hoy: string;
  errores: Partial<Record<string, string>>;
  valores: Record<string, string>;
}

/** Los días en que hay lugar, cada uno con su cantidad de lugares. */
export function FilasFechas({ filas, alAgregar, alQuitar, hoy, errores, valores }: FilasFechasProps) {
  function agregarFecha() {
    // La fecha nueva arranca con los mismos lugares que la última (casi siempre son iguales).
    const ultima = filas[filas.length - 1];
    const cupo = ultima ? document.getElementById(nombreCupo(ultima.id)) : null;
    alAgregar(cupo instanceof HTMLInputElement ? cupo.value : undefined);
  }

  return (
    <div className="flex flex-col gap-5">
      <ol className="flex flex-col gap-4">
        {filas.map((fila, indice) => (
          <FilaFecha
            key={fila.id}
            fila={fila}
            posicion={indice + 1}
            hoy={hoy}
            alQuitar={filas.length > 1 ? () => alQuitar(fila.id) : null}
            errores={errores}
            valores={valores}
          />
        ))}
      </ol>
      <BotonAgregar
        onClick={agregarFecha}
        avisoMaximo={
          filas.length >= LIMITES_SERVICIO.fechas
            ? `Ya cargaste ${LIMITES_SERVICIO.fechas} fechas: es el máximo para una publicación.`
            : null
        }
      >
        Agregar otra fecha
      </BotonAgregar>
    </div>
  );
}

interface FilaFechaProps {
  fila: Fila;
  posicion: number;
  hoy: string;
  alQuitar: (() => void) | null;
  errores: Partial<Record<string, string>>;
  valores: Record<string, string>;
}

function FilaFecha({ fila, posicion, hoy, alQuitar, errores, valores }: FilaFechaProps) {
  const dia = nombreDia(fila.id);
  const cupo = nombreCupo(fila.id);
  const diaInicial = valores[dia] ?? "";
  // El día elegido, escrito con palabras debajo del calendario ("viernes 15 de enero de 2027"):
  // así se confirma de un vistazo que es el día correcto.
  const [diaElegido, setDiaElegido] = useState(diaInicial);

  return (
    <TarjetaFila titulo={`Fecha ${posicion}`} idTitulo={`fecha-${fila.id}-titulo`} alQuitar={alQuitar}>
      {/*
        Una grilla con 4 filas compartidas (etiqueta, error, cajita y texto de abajo): así las dos cajitas
        quedan a la misma altura aunque solo una tenga un aviso de error. En el celular van una debajo de la otra.
        Las dos columnas miden lo mismo: así un aviso de error entra en pocas líneas en cualquiera de las dos.
      */}
      <div className="grid gap-x-5 sm:grid-cols-2">
        <CajitaFila
          nombre={dia}
          etiqueta="Día"
          error={errores[dia]}
          debajo={esFechaValida(diaElegido) ? formatearFecha(diaElegido, { conAnio: true }) : undefined}
          type="date"
          min={hoy}
          defaultValue={diaInicial}
          onChange={(evento) => setDiaElegido(evento.target.value)}
          // El ícono del calendario, más grande y fácil de tocar.
          className="[&::-webkit-calendar-picker-indicator]:size-7 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-date-and-time-value]:text-left"
        />
        <CajitaFila
          nombre={cupo}
          etiqueta="Lugares"
          error={errores[cupo]}
          claseCaja="max-sm:mt-5"
          inputMode="numeric"
          autoComplete="off"
          maxLength={6}
          defaultValue={valores[cupo] ?? fila.valorInicial}
        />
      </div>
    </TarjetaFila>
  );
}

interface CajitaFilaProps extends Omit<ComponentProps<"input">, "id" | "name"> {
  nombre: string;
  etiqueta: string;
  error?: string;
  /** Un texto debajo de la cajita (por ejemplo, la fecha con palabras). */
  debajo?: string;
  /** Clases para la caja que envuelve todo (la etiqueta, el error y el campo). */
  claseCaja?: string;
}

/**
 * Una cajita dentro de una fila: etiqueta corta, el error (si hay), el campo y un texto debajo.
 * Ocupa 4 filas de la grilla de la fila ("subgrid"): siempre están las 4, aunque el error o el texto de
 * abajo estén vacíos, para que cada cosa quede a la misma altura que la de la otra columna.
 */
function CajitaFila({ nombre, etiqueta, error, debajo, claseCaja, className, ...inputProps }: CajitaFilaProps) {
  const idError = `${nombre}-error`;
  const idDebajo = `${nombre}-texto`;
  const describedBy = [error ? idError : null, debajo ? idDebajo : null].filter(Boolean).join(" ") || undefined;

  return (
    <div
      data-campo={nombre}
      className={cn("row-span-4 grid grid-rows-subgrid", error && "border-l-4 border-destructive pl-4", claseCaja)}
    >
      <label htmlFor={nombre} className="self-end text-xl leading-snug font-bold text-foreground">
        {etiqueta}
      </label>
      <div>{error && <div className="mt-2"><MensajeError id={idError}>{error}</MensajeError></div>}</div>
      <Input
        id={nombre}
        name={nombre}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn("mt-2", className)}
        {...inputProps}
      />
      <div>
        {debajo && (
          <p id={idDebajo} className="mt-2 text-lg font-bold text-vino first-letter:uppercase">
            {debajo}
          </p>
        )}
      </div>
    </div>
  );
}
