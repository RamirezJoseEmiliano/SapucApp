"use client";

import { useEffect, useRef, useState, type FocusEvent, type FormEvent } from "react";

import type { EstadoFormulario } from "@/types/formularios";

type ErroresLocales<Campo extends string> = Partial<Record<Campo, string | undefined>>;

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
  const [locales, setLocales] = useState<ErroresLocales<Campo>>({});
  // Aviso general del navegador. "" = no mostrar ninguno (por ejemplo, mientras se envía).
  const [avisoLocal, setAvisoLocal] = useState<string | null>(null);
  const [pedidoDeFoco, setPedidoDeFoco] = useState(0);

  // Cuando llega una respuesta nueva del servidor, sus errores pasan a mandar.
  // (Es el patrón de React para "ajustar un estado cuando cambia una prop", sin useEffect.)
  const [estadoVisto, setEstadoVisto] = useState(estado);
  if (estado !== estadoVisto) {
    setEstadoVisto(estado);
    setLocales({});
    setAvisoLocal(null);
  }

  const errores: ErroresLocales<Campo> = { ...estado.errores, ...locales };
  const aviso = avisoLocal ?? estado.mensaje;
  /** true si el aviso que se ve vino del servidor (para mostrar sugerencias como "Creá tu cuenta"). */
  const avisoDelServidor = avisoLocal === null && Boolean(estado.mensaje);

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

  /**
   * Revisa un campo en el momento y muestra (o saca) su aviso. Es para cuando el valor cambia sin que la persona
   * escriba en la cajita (por ejemplo, con los botones − y + de los lugares), porque eso no dispara onChange.
   * Lee lo que está en pantalla: si el cambio viene de un estado de React, antes hay que dibujarlo (flushSync).
   */
  function revisar(campo: Campo) {
    if (!formRef.current) return;
    const error = validarCampo(campo, new FormData(formRef.current));
    setLocales((anteriores) => ({ ...anteriores, [campo]: error }));
  }

  /** Devuelve true si se puede enviar. Si no, muestra los errores y después enfoca el primero. */
  function alEnviar(evento: FormEvent<HTMLFormElement>, avisoSiHayErrores: string) {
    const datos = new FormData(evento.currentTarget);
    const nuevos: ErroresLocales<Campo> = {};
    for (const campo of campos) nuevos[campo] = validarCampo(campo, datos);

    if (Object.values(nuevos).some(Boolean)) {
      evento.preventDefault();
      setLocales(nuevos);
      setAvisoLocal(avisoSiHayErrores);
      setPedidoDeFoco((n) => n + 1);
      return false;
    }

    // Todo bien en el navegador: escondemos los errores viejos mientras esperamos la respuesta.
    setLocales(nuevos);
    setAvisoLocal("");
    return true;
  }

  // Errores detectados al enviar: el foco se mueve cuando ya están en pantalla.
  useEffect(() => {
    if (pedidoDeFoco > 0) enfocarPrimerError(formRef.current, avisoRef.current);
  }, [pedidoDeFoco]);

  // Respuesta del servidor con errores o con un aviso.
  useEffect(() => {
    if (estado.errores || estado.mensaje) enfocarPrimerError(formRef.current, avisoRef.current);
  }, [estado]);

  return { formRef, avisoRef, errores, aviso, avisoDelServidor, alCambiar, alSalir, alEnviar, revisar };
}

/** El atributo name del elemento que disparó el evento (un input, un radio...). */
function nombreDe(elemento: EventTarget | null): string | null {
  return elemento instanceof Element ? elemento.getAttribute("name") : null;
}

/**
 * Enfoca la primera cajita con error que se vea en pantalla (una cajita dentro de un desplegable
 * cerrado no cuenta). Los radios se marcan con data-invalido. Si no hay ninguna, enfoca el aviso general.
 */
function enfocarPrimerError(form: HTMLFormElement | null, aviso: HTMLElement | null) {
  const invalida = Array.from(
    form?.querySelectorAll<HTMLElement>('[aria-invalid="true"], [data-invalido="true"]') ?? [],
  ).find((elemento) => elemento.getClientRects().length > 0);

  const destino = invalida ?? aviso;
  if (!destino) return;
  destino.focus({ preventScroll: true });
  // Centramos el campo con su etiqueta, para que se lea qué hay que corregir.
  (destino.closest("[data-campo]") ?? destino).scrollIntoView({ block: "center" });
}
