"use client";

import { useEffect, useRef, useState, type FocusEvent, type FormEvent } from "react";

import type { EstadoFormulario } from "@/types/formularios";

/**
 * Decide qué error mostrar en cada campo de un formulario, pensando en que sea fácil de corregir:
 * - Al salir de un campo con algo escrito, avisa si está mal (sin esperar a que envíe).
 * - Mientras corrige un campo marcado, el aviso se va apenas el dato queda bien.
 * - Si al enviar hay errores, no manda nada y lleva el cursor al primer campo para corregir.
 * - Cuando responde el servidor con errores, también lleva el cursor ahí (o al aviso general).
 *
 * Se conecta al <form> con onChange, onBlur y onSubmit: los eventos de los campos "suben" hasta el form.
 * Un campo puede tener varias cajitas: "whatsappArea" y "whatsappNumero" cuentan como el campo "whatsapp".
 */
export function useErroresFormulario<Campo extends string>(
  estado: EstadoFormulario<Campo>,
  validarCampo: (campo: Campo, datos: FormData) => string | undefined,
  campos: readonly Campo[],
) {
  const formRef = useRef<HTMLFormElement>(null);
  const avisoRef = useRef<HTMLDivElement>(null);

  // Errores que detectamos en el navegador. Tienen prioridad sobre los del servidor;
  // un valor undefined significa "este campo ya está bien" (y oculta el error viejo del servidor).
  const [locales, setLocales] = useState<Partial<Record<Campo, string | undefined>>>({});
  const [avisoLocal, setAvisoLocal] = useState<string | null>(null);
  // Cada vez que sube, después de mostrar los errores llevamos el foco al primero.
  const [pedidoDeFoco, setPedidoDeFoco] = useState(0);

  const errores: Partial<Record<Campo, string | undefined>> = { ...estado.errores, ...locales };
  const aviso = avisoLocal ?? estado.mensaje;

  /** A qué campo pertenece un input según su name ("whatsappArea" → "whatsapp"). */
  function campoDe(nombre: string | null | undefined): Campo | undefined {
    if (!nombre) return undefined;
    return campos.find((campo) => nombre === campo || nombre.startsWith(campo));
  }

  function alCambiar(evento: FormEvent<HTMLFormElement>) {
    const campo = campoDe(nombreDe(evento.target));
    if (!campo || !errores[campo]) return; // solo revisamos los campos que están marcados
    const error = validarCampo(campo, new FormData(evento.currentTarget));
    setLocales((anteriores) => ({ ...anteriores, [campo]: error }));
  }

  function alSalir(evento: FocusEvent<HTMLFormElement>) {
    const campo = campoDe(nombreDe(evento.target));
    if (!campo) return;
    // Si pasa a otra cajita del mismo campo (del código de área al número), todavía no revisamos.
    if (campoDe(nombreDe(evento.relatedTarget)) === campo) return;

    const datos = new FormData(evento.currentTarget);
    const escribioAlgo = Array.from(datos.entries()).some(
      ([nombre, valor]) => campoDe(nombre) === campo && String(valor).trim() !== "",
    );
    if (!escribioAlgo && !errores[campo]) return; // vacío: no retamos mientras recorre el formulario
    setLocales((anteriores) => ({ ...anteriores, [campo]: validarCampo(campo, datos) }));
  }

  /** Devuelve true si se puede enviar. Si no, muestra los errores y después enfoca el primero. */
  function alEnviar(evento: FormEvent<HTMLFormElement>, avisoSiHayErrores: string) {
    const datos = new FormData(evento.currentTarget);
    const nuevos: Partial<Record<Campo, string | undefined>> = {};
    for (const campo of campos) nuevos[campo] = validarCampo(campo, datos);

    if (!Object.values(nuevos).some(Boolean)) {
      setLocales({}); // todo bien: que manden los errores que devuelva el servidor
      setAvisoLocal(null);
      return true;
    }

    evento.preventDefault();
    setLocales(nuevos);
    setAvisoLocal(avisoSiHayErrores);
    setPedidoDeFoco((n) => n + 1);
    return false;
  }

  // Errores detectados al enviar: el foco se mueve cuando ya están en pantalla.
  useEffect(() => {
    if (pedidoDeFoco > 0) enfocarPrimerError(formRef.current, avisoRef.current);
  }, [pedidoDeFoco]);

  // Respuesta del servidor con errores o con un aviso.
  useEffect(() => {
    if (estado.errores || estado.mensaje) enfocarPrimerError(formRef.current, avisoRef.current);
  }, [estado]);

  return { formRef, avisoRef, errores, aviso, alCambiar, alSalir, alEnviar };
}

/** El atributo name del elemento que disparó el evento (un input, un radio...). */
function nombreDe(elemento: EventTarget | null): string | null {
  return elemento instanceof Element ? elemento.getAttribute("name") : null;
}

/**
 * Enfoca la primera cajita marcada con aria-invalid que se vea en pantalla
 * (una cajita dentro de un desplegable cerrado no cuenta). Si no hay ninguna, enfoca el aviso general.
 */
function enfocarPrimerError(form: HTMLFormElement | null, aviso: HTMLElement | null) {
  const invalida = Array.from(
    form?.querySelectorAll<HTMLElement>('[aria-invalid="true"]') ?? [],
  ).find((elemento) => elemento.getClientRects().length > 0);

  const destino = invalida ?? aviso;
  if (!destino) return;
  destino.focus({ preventScroll: true });
  // Centramos el campo con su etiqueta, para que se lea qué hay que corregir.
  (destino.closest("[data-campo]") ?? destino).scrollIntoView({ block: "center" });
}
