import { ArrowRight, Inbox, ShieldCheck } from "lucide-react";
import { io } from "next/cache";
import Link from "next/link";
import type { ReactNode } from "react";

import { buttonVariants } from "@/components/ui/button";
import { urlCatalogo } from "@/lib/catalogo";
import { CATEGORIAS, ORDEN_CATEGORIAS } from "@/lib/categorias";
import { hoyEnArgentina } from "@/lib/fechas";
import { RUTA_MODERACION, RUTA_SOLICITUDES } from "@/lib/rutas";
import { leerToken } from "@/lib/sesion";
import { obtenerUsuarioActual } from "@/lib/usuario-actual";
import { cn } from "@/lib/utils";
import { listarSolicitudesRecibidas } from "@/services/reservas";
import { listarPendientes } from "@/services/servicios";
import type { CategoriaServicio } from "@/types/servicios";

/** Cómo nombramos cada categoría en el inicio: en plural y con palabras de todos los días. */
const NOMBRE: Record<CategoriaServicio, string> = {
  Pena: "Peñas de chamamé",
  Alojamiento: "Alojamientos",
  Traslado: "Traslados",
  Guia: "Guías",
};

/**
 * La tarjeta de abajo del inicio, según el tipo de cuenta:
 * - turista: atajos al catálogo, una categoría por botón;
 * - prestador: cuántos pedidos de reserva esperan su respuesta;
 * - administrador: cuántas publicaciones esperan su revisión.
 * Lee la sesión, así que va dentro de <Suspense>.
 */
export async function Accesos() {
  const usuario = await obtenerUsuarioActual();
  if (!usuario) return null; // el aviso de error ya lo muestra el saludo

  if (usuario.rol === "Turista") return <AccesosTurista />;
  if (usuario.rol === "Prestador") return <PedidosParaResponder />;
  if (usuario.rol === "Administrador") return <PublicacionesParaRevisar />;
  return null; // un tipo de cuenta que todavía no conocemos
}

/** «¿Qué tenés ganas de hacer?»: las 4 categorías. Cada una lleva al catálogo ya filtrado. */
function AccesosTurista() {
  return (
    <section aria-labelledby="accesos-turista" className="rounded-3xl border-2 border-border bg-card p-6 sm:p-8">
      <h2 id="accesos-turista" className="text-2xl font-bold">
        ¿Qué tenés ganas de hacer?
      </h2>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {ORDEN_CATEGORIAS.map((categoria) => {
          const { icono: Icono, colorIcono } = CATEGORIAS[categoria];
          return (
            <li key={categoria}>
              <Link
                href={urlCatalogo({ categoria })}
                className="flex items-center gap-4 rounded-2xl border-2 border-input bg-card p-3 transition-[background-color,border-color] duration-150 outline-none hover:border-noche hover:bg-nacar focus-visible:foco"
              >
                <span
                  aria-hidden
                  className={cn("grid size-14 shrink-0 place-items-center rounded-xl text-noche", colorIcono)}
                >
                  <Icono className="size-7" />
                </span>
                <span className="min-w-0 flex-1 text-xl leading-snug font-bold">{NOMBRE[categoria]}</span>
                <ArrowRight aria-hidden className="size-6 shrink-0" />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** «Pedidos de reserva»: cuántos esperan respuesta (de hoy en adelante) y el botón para verlos. */
async function PedidosParaResponder() {
  const token = await leerToken();
  const resultado = token ? await listarSolicitudesRecibidas(token, "Pendiente") : undefined;
  // Leemos el reloj (para no contar pedidos de días que ya pasaron) recién acá: io() le avisa a Next que esta
  // parte se arma en cada visita.
  await io();
  const hoy = hoyEnArgentina();
  // null: no pudimos preguntarle a la API (igual dejamos el botón para entrar a mirar).
  const cantidad = resultado?.ok ? resultado.datos.filter((reserva) => reserva.fecha >= hoy).length : null;

  let texto: ReactNode;
  if (cantidad === null) texto = "No pudimos fijarnos si tenés pedidos nuevos. Entrá a mirarlos.";
  else if (cantidad === 0) texto = "No tenés pedidos para responder. ¡Estás al día!";
  else if (cantidad === 1) texto = <><strong>Tenés 1 pedido</strong> esperando tu respuesta.</>;
  else texto = <><strong>Tenés {cantidad} pedidos</strong> esperando tu respuesta.</>;

  return (
    <section
      aria-labelledby="pedidos-reserva"
      className="flex flex-col items-start gap-5 rounded-3xl border-2 border-border bg-card p-6 sm:p-8"
    >
      <h2 id="pedidos-reserva" className="text-2xl font-bold">
        Pedidos de reserva
      </h2>
      <div className="flex items-center gap-4">
        {/* El número grande en un círculo sol llama la atención; el texto de al lado lo dice con palabras. */}
        {cantidad ? (
          <span
            aria-hidden
            className="grid size-14 shrink-0 place-items-center rounded-full bg-sol text-2xl font-bold text-noche"
          >
            {cantidad > 99 ? "99+" : cantidad}
          </span>
        ) : (
          <span aria-hidden className="grid size-14 shrink-0 place-items-center rounded-full bg-durazno text-noche">
            <Inbox className="size-6" />
          </span>
        )}
        <p className="text-xl leading-snug">{texto}</p>
      </div>
      <Link
        href={RUTA_SOLICITUDES}
        className={cn(
          buttonVariants({ variant: cantidad ? "default" : "outline", size: "xl" }),
          // En celulares chicos el texto no entra en un renglón: lo dejamos bajar (como en el botón de WhatsApp)
          // para que la tarjeta no quede más ancha que la pantalla.
          "max-sm:h-auto max-sm:min-h-15 max-sm:w-full max-sm:py-2.5 max-sm:text-center max-sm:whitespace-normal",
        )}
      >
        Ver solicitudes recibidas
        <ArrowRight aria-hidden />
      </Link>
    </section>
  );
}

/** «Publicaciones para revisar» (administrador): cuántas esperan que las apruebe o las rechace, y el botón para verlas. */
async function PublicacionesParaRevisar() {
  const token = await leerToken();
  const resultado = token ? await listarPendientes(token) : undefined;
  // null: no pudimos preguntarle a la API (igual dejamos el botón para entrar a mirar).
  const cantidad = resultado?.ok ? resultado.datos.length : null;

  let texto: ReactNode;
  if (cantidad === null) texto = "No pudimos fijarnos si hay publicaciones nuevas. Entrá a mirarlas.";
  else if (cantidad === 0) texto = "No hay publicaciones para revisar. ¡Estás al día!";
  else if (cantidad === 1) texto = <><strong>Hay 1 publicación</strong> esperando tu revisión.</>;
  else texto = <><strong>Hay {cantidad} publicaciones</strong> esperando tu revisión.</>;

  return (
    <section
      aria-labelledby="publicaciones-para-revisar"
      className="flex flex-col items-start gap-5 rounded-3xl border-2 border-border bg-card p-6 sm:p-8"
    >
      <h2 id="publicaciones-para-revisar" className="text-2xl font-bold">
        Publicaciones para revisar
      </h2>
      <div className="flex items-center gap-4">
        {/* El mismo círculo que «Pedidos de reserva»: el número en sol; si no hay nada, el ícono en durazno. */}
        {cantidad ? (
          <span
            aria-hidden
            className="grid size-14 shrink-0 place-items-center rounded-full bg-sol text-2xl font-bold text-noche"
          >
            {cantidad > 99 ? "99+" : cantidad}
          </span>
        ) : (
          <span aria-hidden className="grid size-14 shrink-0 place-items-center rounded-full bg-durazno text-noche">
            <ShieldCheck className="size-6" />
          </span>
        )}
        <p className="text-xl leading-snug">{texto}</p>
      </div>
      <Link
        href={RUTA_MODERACION}
        className={cn(
          buttonVariants({ variant: cantidad ? "default" : "outline", size: "xl" }),
          // Igual que en «Pedidos de reserva»: en celulares chicos el texto baja a otro renglón, así la tarjeta
          // no queda más ancha que la pantalla.
          "max-sm:h-auto max-sm:min-h-15 max-sm:w-full max-sm:py-2.5 max-sm:text-center max-sm:whitespace-normal",
        )}
      >
        Revisar publicaciones
        <ArrowRight aria-hidden />
      </Link>
    </section>
  );
}

/** Mientras carga: misma tarjeta vacía, para que nada salte. */
export function AccesosCargando() {
  return <div aria-hidden className="min-h-56 rounded-3xl border-2 border-border bg-card" />;
}
