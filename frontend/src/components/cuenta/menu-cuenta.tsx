"use client";

import {
  CalendarCheck,
  CircleUserRound,
  ClipboardList,
  House,
  Inbox,
  type LucideIcon,
  MapPinned,
  Menu,
  Plus,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type KeyboardEvent, useEffect, useRef, useSyncExternalStore } from "react";

import { BotonSalir } from "@/components/cuenta/boton-salir";
import { buttonVariants } from "@/components/ui/button";
import {
  RUTA_INICIO,
  RUTA_MAPA,
  RUTA_MIS_RESERVAS,
  RUTA_MIS_SERVICIOS,
  RUTA_MODERACION,
  RUTA_PUBLICAR_SERVICIO,
  RUTA_SERVICIOS,
  RUTA_SOLICITUDES,
} from "@/lib/rutas";
import { cn } from "@/lib/utils";
import type { RolUsuario } from "@/types/auth";

interface Enlace {
  href: string;
  texto: string;
  /** Solo se ve en el panel del celular. Son los mismos íconos de los botones del inicio. */
  icono: LucideIcon;
}

const INICIO: Enlace = { href: RUTA_INICIO, texto: "Inicio", icono: House };

/** Los links de cada tipo de cuenta, en el orden en que se muestran. */
const ENLACES: Record<RolUsuario, Enlace[]> = {
  Turista: [
    INICIO,
    { href: RUTA_SERVICIOS, texto: "Buscar servicios", icono: Search },
    { href: RUTA_MAPA, texto: "Mapa", icono: MapPinned },
    { href: RUTA_MIS_RESERVAS, texto: "Mis reservas", icono: CalendarCheck },
  ],
  Prestador: [
    INICIO,
    { href: RUTA_MIS_SERVICIOS, texto: "Mis servicios", icono: ClipboardList },
    { href: RUTA_PUBLICAR_SERVICIO, texto: "Publicar servicio", icono: Plus },
    { href: RUTA_SOLICITUDES, texto: "Solicitudes", icono: Inbox },
  ],
  Administrador: [INICIO, { href: RUTA_MODERACION, texto: "Moderación", icono: ShieldCheck }],
};

/** El link de la página actual: el más largo que coincide (en /mis-servicios/publicar gana «Publicar servicio»). */
function buscarActual(enlaces: Enlace[], ruta: string) {
  let actual: Enlace | undefined;
  for (const enlace of enlaces) {
    const coincide = ruta === enlace.href || ruta.startsWith(`${enlace.href}/`);
    if (coincide && (!actual || enlace.href.length > actual.href.length)) actual = enlace;
  }
  return actual;
}

/** El link actual se marca como las tarjetas elegidas de la app: fondo durazno y borde noche. */
function clasesEnlace(actual: boolean) {
  return cn("border-2", actual ? "border-noche bg-durazno hover:bg-durazno" : "border-transparent hover:bg-nacar");
}

interface MenuCuentaProps {
  rol: RolUsuario;
  nombre: string;
}

/**
 * El último menú que se mostró en esta pestaña (vive solo en el navegador). Cada página arma su propio
 * encabezado, y el menú espera a que el servidor lea la sesión: mientras tanto, MenuCargando muestra este,
 * así los links no desaparecen un instante en cada cambio de página.
 */
let menuAnterior: MenuCuentaProps | null = null;
let borrado: ReturnType<typeof setTimeout> | undefined;

/**
 * Lo llama cada menú al aparecer (desde un useEffect, que nunca corre en el servidor). Devuelve lo que pasa
 * cuando desaparece: se borra un instante después, salvo que en ese mismo cambio de página aparezca otro menú.
 * Así, al cerrar sesión o al ir a «Ingresar» no queda guardado, y quien entre después no ve el nombre anterior.
 */
function recordarMenu(menu: MenuCuentaProps) {
  clearTimeout(borrado);
  menuAnterior = menu;
  return () => {
    borrado = setTimeout(() => {
      menuAnterior = null;
    });
  };
}

/**
 * El menú de la cuenta: los links según el tipo de cuenta, con el de la página actual marcado.
 * - Desde 768px: el nombre y «Cerrar sesión» a la derecha del logo, y abajo una fila con los links
 *   (todo en la fila del logo no entra con la letra grande de la app).
 * - En celular: un botón «Menú» (hamburguesa) que abre un panel con los links, el nombre y «Cerrar sesión».
 *   Es un <details>: abre y cierra aunque el JavaScript no haya cargado.
 * Es de cliente porque necesita saber en qué página estás (usePathname). Lo que devuelve son hijos directos
 * de la fila del encabezado (flex-wrap), que tiene que ser "relative" para que el panel se ubique debajo.
 */
export function MenuCuenta({ rol, nombre }: MenuCuentaProps) {
  const ruta = usePathname();
  const menu = useRef<HTMLDetailsElement>(null);
  const enlaces = ENLACES[rol] ?? [INICIO];
  const actual = buscarActual(enlaces, ruta);

  // Para lectores de pantalla: "page" si es esta misma página; "true" si es una de adentro (ej. /servicios/3).
  const marca = (enlace: Enlace) => (enlace === actual ? (ruta === enlace.href ? "page" : "true") : undefined);

  function cerrar() {
    if (menu.current) menu.current.open = false;
  }

  function cerrarConEscape(evento: KeyboardEvent<HTMLDetailsElement>) {
    if (evento.key !== "Escape" || !evento.currentTarget.open) return;
    evento.currentTarget.open = false;
    evento.currentTarget.querySelector("summary")?.focus();
  }

  // Queda guardado para mostrarlo en la página siguiente mientras carga (ver recordarMenu).
  useEffect(() => recordarMenu({ rol, nombre }), [rol, nombre]);

  // Al cambiar de página (o al volver a una que Next tenía guardada), el panel arranca cerrado.
  useEffect(() => {
    if (menu.current) menu.current.open = false;
  }, [ruta]);

  // Tocar afuera del panel lo cierra.
  useEffect(() => {
    function alTocar(evento: PointerEvent) {
      const panel = menu.current;
      if (panel?.open && evento.target instanceof Node && !panel.contains(evento.target)) panel.open = false;
    }
    document.addEventListener("pointerdown", alTocar);
    return () => document.removeEventListener("pointerdown", alTocar);
  }, []);

  return (
    <>
      {/* Desde 768px: el nombre y «Cerrar sesión», a la derecha del logo. */}
      <div className="hidden items-center gap-4 md:flex">
        <p className="flex min-w-0 items-center gap-2 text-lg">
          <CircleUserRound aria-hidden className="size-6 shrink-0" />
          <span className="sr-only">Ingresaste como </span>
          <span className="max-w-56 truncate" title={nombre}>
            {nombre}
          </span>
        </p>
        <BotonSalir />
      </div>

      {/* Desde 768px: los links, en una fila debajo del logo (basis-full la manda a su propia fila). */}
      <nav aria-label="Menú principal" className="hidden basis-full md:block">
        <ul className="flex flex-wrap gap-2">
          {enlaces.map((enlace) => (
            <li key={enlace.href}>
              <Link
                href={enlace.href}
                aria-current={marca(enlace)}
                className={cn(buttonVariants({ variant: "ghost", size: "lg" }), clasesEnlace(enlace === actual))}
              >
                {enlace.texto}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* En celular: el botón «Menú» y su panel, que se abre debajo del encabezado. */}
      <details ref={menu} onKeyDown={cerrarConEscape} className="group/menu md:hidden">
        <summary
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            "list-none group-open/menu:bg-secondary max-sm:px-3 [&::-webkit-details-marker]:hidden",
          )}
        >
          <Menu aria-hidden className="group-open/menu:hidden" />
          <X aria-hidden className="hidden group-open/menu:block" />
          Menú
        </summary>

        <div className="absolute inset-x-0 top-full z-50 border-y-2 border-border bg-background shadow-lg">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-5 sm:px-8">
            <nav aria-label="Menú principal">
              <ul className="flex flex-col gap-2">
                {enlaces.map((enlace) => {
                  const Icono = enlace.icono;
                  return (
                    <li key={enlace.href}>
                      <Link
                        href={enlace.href}
                        aria-current={marca(enlace)}
                        onClick={cerrar}
                        className={cn(
                          buttonVariants({ variant: "ghost", size: "xl" }),
                          "w-full justify-start",
                          clasesEnlace(enlace === actual),
                        )}
                      >
                        <Icono aria-hidden />
                        {enlace.texto}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="flex flex-col gap-3 border-t-2 border-border pt-5">
              <p className="flex items-start gap-2 text-lg">
                <CircleUserRound aria-hidden className="mt-0.5 size-6 shrink-0" />
                <span className="min-w-0 break-words">
                  Ingresaste como <strong>{nombre}</strong>
                </span>
              </p>
              <BotonSalir className="w-full" />
            </div>
          </div>
        </div>
      </details>
    </>
  );
}

/** useSyncExternalStore pide cómo enterarse de los cambios: acá no hace falta, el menú anterior se lee al aparecer. */
const sinAvisos = () => () => {};

/**
 * Lo que se ve mientras el servidor busca el menú. Si venís de otra página con el menú, el mismo de antes
 * (el tipo de cuenta y el nombre no cambian de una página a otra); el que manda el servidor lo reemplaza al llegar.
 * En la primera carga todavía no hay uno: va el lugar del botón y, desde 768px, también el de la fila de los
 * links, para que la página no salte cuando llega (salvo con unaFila: el catálogo antes de saber si hay sesión).
 */
export function MenuCargando({ unaFila = false }: { unaFila?: boolean }) {
  // menuAnterior vive fuera de React. El servidor no tiene ninguno: usa el tercer parámetro (null). El navegador
  // también lo usa mientras arma la primera carga, así el HTML de los dos coincide.
  const anterior = useSyncExternalStore(sinAvisos, () => menuAnterior, () => null);
  if (anterior) return <MenuCuenta {...anterior} />;

  return (
    <>
      <span aria-hidden className="block h-12 w-32" />
      {!unaFila && <span aria-hidden className="hidden h-12 basis-full md:block" />}
    </>
  );
}
