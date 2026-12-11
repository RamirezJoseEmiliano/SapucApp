"use client";

import { Check, ChevronDown, LayoutGrid, Search, X, type LucideIcon } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";

import { buttonVariants } from "@/components/ui/button";
import { CATEGORIAS, ORDEN_CATEGORIAS } from "@/lib/categorias";
import { consultaDeFiltros, hayFiltros, leerFiltros } from "@/lib/catalogo";
import { conMayuscula, formatearFecha, formatearMes } from "@/lib/fechas";
import { RUTA_SERVICIOS } from "@/lib/rutas";
import { cn } from "@/lib/utils";

interface FormularioBuscadorProps {
  /** Localidades con servicios publicados, de la A a la Z. */
  zonas: string[];
  /** Días con fechas cargadas, de hoy en adelante y en orden ("AAAA-MM-DD"). */
  fechas: string[];
  /** "AAAA-MM-DD" de hoy en la Argentina. */
  hoy: string;
}

/**
 * Qué, dónde y qué día. Es un formulario común que pone los filtros en la URL
 * (/servicios?categoria=Pena&zona=Goya&fecha=2027-01-15):
 * - funciona aunque el JavaScript no haya cargado (el navegador lo manda solo);
 * - con JavaScript, <Form> de Next cambia la lista sin recargar toda la página.
 * No cambia nada hasta tocar «Buscar»: nadie se sorprende con la página moviéndose mientras elige.
 * Es de cliente solo para leer la URL (useSearchParams) y marcar lo que se está buscando.
 */
export function FormularioBuscador({ zonas, fechas, hoy }: FormularioBuscadorProps) {
  const parametros = useSearchParams();
  const filtros = leerFiltros({
    categoria: parametros.get("categoria") ?? undefined,
    zona: parametros.get("zona") ?? undefined,
    fecha: parametros.get("fecha") ?? undefined,
  });

  // Un día que ya pasó no se busca (la lista lo avisa): el campo queda en «Cualquier día».
  const fechaElegida = filtros.fecha && filtros.fecha >= hoy ? filtros.fecha : "";
  // Si la URL trae una zona o un día que no está en las listas (de un enlace viejo, por ejemplo), lo sumamos:
  // así el formulario muestra siempre lo mismo que se está buscando.
  const opcionesZona = filtros.zona && !zonas.includes(filtros.zona) ? [filtros.zona, ...zonas] : zonas;
  const opcionesFecha =
    fechaElegida && !fechas.includes(fechaElegida) ? [...fechas, fechaElegida].sort() : fechas;

  return (
    <Form
      action={RUTA_SERVICIOS}
      role="search"
      aria-label="Buscar servicios"
      className="flex flex-col gap-8 rounded-3xl border-2 border-border bg-card p-5 sm:p-8"
    >
      {/*
        key: si la URL cambia por otro lado («Ver todos los servicios», el botón «Atrás» del navegador),
        los campos se vuelven a armar con lo que dice la URL. Los botones quedan afuera: así, al tocar
        «Buscar», el foco del teclado sigue en el botón.
      */}
      <div key={consultaDeFiltros(filtros)} className="flex flex-col gap-8">
        <fieldset>
          <legend className="text-xl leading-snug font-bold">¿Qué buscás?</legend>
          <div className="mt-3 grid gap-3 md:grid-cols-2 lg:grid-cols-5">
            <OpcionCategoria
              valor=""
              texto="Todo"
              icono={LayoutGrid}
              colorIcono="bg-noche text-sol"
              marcada={!filtros.categoria}
              className="md:col-span-2 lg:col-span-1"
            />
            {ORDEN_CATEGORIAS.map((categoria) => (
              <OpcionCategoria
                key={categoria}
                valor={categoria}
                texto={CATEGORIAS[categoria].plural}
                icono={CATEGORIAS[categoria].icono}
                colorIcono={cn(CATEGORIAS[categoria].colorIcono, "text-noche")}
                marcada={filtros.categoria === categoria}
              />
            ))}
          </div>
        </fieldset>

        <div className="grid gap-6 md:grid-cols-2">
          <CampoLista
            nombre="zona"
            etiqueta="¿Dónde?"
            ayuda="Las localidades que tienen servicios."
            valorInicial={filtros.zona ?? ""}
          >
            <option value="">Toda Corrientes</option>
            {opcionesZona.map((zona) => (
              <option key={zona} value={zona}>
                {zona}
              </option>
            ))}
          </CampoLista>

          <CampoLista
            nombre="fecha"
            etiqueta="¿Qué día?"
            ayuda="Solo aparecen los días que tienen algo para hacer."
            valorInicial={fechaElegida}
          >
            <option value="">Cualquier día</option>
            {agruparPorMes(opcionesFecha).map(({ mes, dias }) => (
              <optgroup key={mes} label={mes}>
                {dias.map((dia) => (
                  <option key={dia} value={dia}>
                    {conMayuscula(formatearFecha(dia))}
                  </option>
                ))}
              </optgroup>
            ))}
          </CampoLista>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <button type="submit" className={cn(buttonVariants({ size: "xl" }), "max-sm:w-full")}>
          <Search aria-hidden />
          Buscar
        </button>
        {hayFiltros(filtros) && (
          <Link
            href={RUTA_SERVICIOS}
            className={cn(buttonVariants({ variant: "outline", size: "xl" }), "max-sm:w-full")}
          >
            <X aria-hidden />
            Ver todos los servicios
          </Link>
        )}
      </div>
    </Form>
  );
}

interface OpcionCategoriaProps {
  /** Lo que se manda en ?categoria= ("" para «Todo»). */
  valor: string;
  texto: string;
  icono: LucideIcon;
  /** Colores del cuadradito del ícono (clases de Tailwind). */
  colorIcono: string;
  marcada: boolean;
  className?: string;
}

/**
 * Una opción grande de «¿Qué buscás?». Por dentro es un botón de opción (radio) nativo: se elige tocando,
 * con el mouse o con las flechas del teclado. La tarjeta reacciona al radio con has-[:checked] (solo CSS).
 * - Celular: una debajo de la otra (ícono, nombre y el círculo de elegida a la derecha).
 * - Computadora: las cinco en una fila, con el ícono arriba.
 */
function OpcionCategoria({ valor, texto, icono: Icono, colorIcono, marcada, className }: OpcionCategoriaProps) {
  return (
    <label
      className={cn(
        "group/opcion relative flex min-h-16 cursor-pointer items-center gap-3 rounded-2xl border-2 border-input bg-card py-2.5 pr-14 pl-3 transition-[border-color,background-color] duration-150 hover:bg-nacar has-[:checked]:border-noche has-[:checked]:bg-durazno has-[:focus-visible]:foco lg:flex-col lg:items-start lg:gap-2 lg:py-3 lg:pr-3",
        className,
      )}
    >
      <input type="radio" name="categoria" value={valor} defaultChecked={marcada} className="sr-only" />
      <span aria-hidden className={cn("grid size-11 shrink-0 place-items-center rounded-xl", colorIcono)}>
        <Icono className="size-6" />
      </span>
      <span className="text-xl leading-tight font-bold lg:text-lg xl:text-xl">{texto}</span>
      {/* Cuál está elegida se ve con el borde, el fondo y una tilde (no solo con el color). */}
      <span
        aria-hidden
        className="absolute top-1/2 right-3 grid size-8 -translate-y-1/2 place-items-center rounded-full border-2 border-input bg-card transition-[background-color,border-color] duration-150 group-has-[:checked]/opcion:border-noche group-has-[:checked]/opcion:bg-noche lg:top-3 lg:translate-y-0"
      >
        <Check
          className="size-5 text-crema opacity-0 transition-opacity duration-150 group-has-[:checked]/opcion:opacity-100"
          strokeWidth={3}
        />
      </span>
    </label>
  );
}

interface CampoListaProps {
  nombre: "zona" | "fecha";
  etiqueta: string;
  ayuda: string;
  /** La opción elegida al cargar (la que dice la URL). */
  valorInicial: string;
  children: ReactNode;
}

/** Una lista desplegable (select) grande, con la etiqueta y la ayuda siempre a la vista. */
function CampoLista({ nombre, etiqueta, ayuda, valorInicial, children }: CampoListaProps) {
  const id = `buscar-${nombre}`;
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-xl leading-snug font-bold">
        {etiqueta}
      </label>
      <p id={`${id}-ayuda`} className="text-lg leading-normal text-muted-foreground">
        {ayuda}
      </p>
      <div className="relative">
        <select
          id={id}
          name={nombre}
          defaultValue={valorInicial}
          aria-describedby={`${id}-ayuda`}
          // appearance-none saca la flechita del sistema (muy chica); dibujamos una grande a la derecha.
          // El foco de marca se pone a mano: el estilo global de foco no incluye los select.
          className="h-15 w-full cursor-pointer appearance-none rounded-xl border-2 border-input bg-card pr-14 pl-4 text-xl text-foreground transition-[border-color] duration-150 outline-none hover:border-noche focus-visible:border-noche focus-visible:foco"
        >
          {children}
        </select>
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-4 size-7 -translate-y-1/2 text-noche"
        />
      </div>
    </div>
  );
}

/** ["2027-01-09", "2027-01-15", "2027-02-02"] → enero (2 días) y febrero (1 día), para los grupos de la lista. */
function agruparPorMes(fechas: string[]): { mes: string; dias: string[] }[] {
  const grupos: { mes: string; dias: string[] }[] = [];
  for (const fecha of fechas) {
    const mes = formatearMes(fecha);
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && ultimo.mes === mes) ultimo.dias.push(fecha);
    else grupos.push({ mes, dias: [fecha] });
  }
  return grupos;
}
