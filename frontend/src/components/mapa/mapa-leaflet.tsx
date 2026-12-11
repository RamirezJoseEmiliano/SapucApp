"use client";

import "./mapa.css";

import { divIcon, latLngBounds, type Marker as MarcadorLeaflet, type Popup as CartelLeaflet } from "leaflet";
import { ArrowRight, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  AttributionControl,
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  ZoomControl,
  useMap,
  useMapEvents,
} from "react-leaflet";

import { EtiquetaCategoria } from "@/components/servicios/etiqueta-categoria";
import { PortadaServicio } from "@/components/servicios/portada-servicio";
import { buttonVariants } from "@/components/ui/button";
import { CATEGORIAS } from "@/lib/categorias";
import { ALTO_MAPA, LIMITES_PROVINCIA, agruparServicios, type GrupoEnMapa, type ServicioEnMapa } from "@/lib/mapa";
import { formatearPrecio } from "@/lib/precios";
import { cn } from "@/lib/utils";
import type { CategoriaServicio } from "@/types/servicios";

/**
 * Los mapas de OpenStreetMap: libres y sin clave. Sus reglas piden mostrar los créditos (van abajo a la derecha)
 * y no abusar: si la app algún día tiene mucho tráfico, habría que pasar a un proveedor de mapas propio.
 */
const MAPA_BASE = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const CREDITOS = '&copy; <a href="https://www.openstreetmap.org/copyright">colaboradores de OpenStreetMap</a>';

/** El alfiler, en píxeles: una cabeza redonda de 44 (fácil de tocar) y una punta que marca el lugar. */
const ANCHO_ALFILER = 44;
const ALTO_ALFILER = 52;

/** Las medidas del cartel de cada alfiler (el popup), que dependen del tamaño del mapa. */
interface MedidasCartel {
  ancho: number;
  /** Solo para los carteles con varios servicios, que pueden ser largos. */
  altoMaximo: number;
}

/**
 * El mapa interactivo (Leaflet + OpenStreetMap). Usa cosas del navegador, así que se descarga aparte y se arma
 * solo en el navegador (ver mapa-servicios.tsx).
 * Arranca mostrando todos los alfileres: como los servicios son de Corrientes, queda sobre la provincia (si no
 * hubiera ninguno, muestra la provincia entera).
 */
export function MapaLeaflet({ servicios }: { servicios: ServicioEnMapa[] }) {
  const limites = useMemo(
    () =>
      latLngBounds(
        servicios.length > 0
          ? servicios.map((servicio): [number, number] => [servicio.latitud, servicio.longitud])
          : LIMITES_PROVINCIA,
      ),
    [servicios],
  );

  return (
    <MapContainer
      bounds={limites}
      // Lugar arriba para la cabeza de los alfileres. Con un solo alfiler, el zoom no pasa de 13: se ve la ciudad.
      boundsOptions={{ paddingTopLeft: [32, 64], paddingBottomRight: [32, 32], maxZoom: 13 }}
      minZoom={5}
      maxZoom={18}
      // La rueda del mouse baja la página (no acerca el mapa): para acercar están + y −.
      scrollWheelZoom={false}
      zoomControl={false}
      attributionControl={false}
      // isolate: las capas de Leaflet traen z-index altos; así no tapan el menú que se abre en el celular.
      className={cn("isolate w-full rounded-3xl border-2 border-border", ALTO_MAPA)}
    >
      <TileLayer url={MAPA_BASE} attribution={CREDITOS} maxZoom={19} />
      <ZoomControl zoomInTitle="Acercar" zoomOutTitle="Alejar" />
      <AttributionControl prefix={false} />
      <Alfileres servicios={servicios} />
    </MapContainer>
  );
}

/** Los alfileres. Cada vez que se acerca o se aleja el mapa se vuelven a armar: los que quedarían encimados van juntos. */
function Alfileres({ servicios }: { servicios: ServicioEnMapa[] }) {
  const mapa = useMap();
  const [zoom, setZoom] = useState(() => mapa.getZoom());

  useMapEvents({
    zoomend: () => setZoom(mapa.getZoom()),
    // Escape cierra el cartel. Leaflet ya lo hace, pero solo con el foco en el mapa (no en un alfiler ni en el cartel).
    keydown: (evento) => {
      if (evento.originalEvent.key === "Escape") mapa.closePopup();
    },
  });

  // Para los lectores de pantalla: qué es este recuadro (Leaflet lo deja enfocable, para moverlo con las flechas).
  useEffect(() => {
    const contenedor = mapa.getContainer();
    contenedor.setAttribute("role", "region");
    contenedor.setAttribute("aria-label", "Mapa de los servicios");
  }, [mapa]);

  const grupos = useMemo(
    () =>
      agruparServicios(
        servicios,
        (servicio) => mapa.project([servicio.latitud, servicio.longitud], zoom),
        ANCHO_ALFILER,
      ),
    [servicios, mapa, zoom],
  );

  // El cartel deja lugar a los costados (en un celular de 360 px mide 260) y no pasa de 320 en la computadora.
  // Si tiene varios servicios puede ser largo: no más alto que el mapa (se baja con el dedo adentro del cartel).
  const tamanio = mapa.getSize();
  const medidas: MedidasCartel = {
    ancho: Math.min(320, tamanio.x - 64),
    altoMaximo: Math.max(240, tamanio.y - 64),
  };

  return grupos.map((grupo) => <Alfiler key={grupo.clave} grupo={grupo} medidas={medidas} />);
}

/**
 * Un alfiler y su cartel (el popup). Leaflet ya lo deja usar con el teclado: se llega con Tab y se abre con Enter.
 * El dibujo del alfiler lo arma React (con el ícono de la categoría) adentro de un div que Leaflet pone en el mapa.
 */
function Alfiler({ grupo, medidas }: { grupo: GrupoEnMapa; medidas: MedidasCartel }) {
  const [dibujo] = useState(() => document.createElement("div"));
  const icono = useMemo(
    () =>
      divIcon({
        html: dibujo,
        className: "alfiler-mapa",
        iconSize: [ANCHO_ALFILER, ALTO_ALFILER],
        iconAnchor: [ANCHO_ALFILER / 2, ALTO_ALFILER], // la punta toca el lugar
        popupAnchor: [0, 4 - ALTO_ALFILER], // el cartel sale de la cabeza
      }),
    [dibujo],
  );
  const cartel = useRef<CartelLeaflet>(null);
  const [abierto, setAbierto] = useState(false);

  const cantidad = grupo.servicios.length;
  const [primero] = grupo.servicios;

  // Al abrirse el cartel, el foco pasa a su primer enlace, así con el teclado (o con un lector de pantalla) se sigue
  // desde ahí: Leaflet pone los carteles al final del mapa y, si no, Tab iría al alfiler siguiente.
  useEffect(() => {
    if (!abierto) return;
    // Un cuadro después: cuando Leaflet ya acomodó el cartel con su contenido.
    const pedido = requestAnimationFrame(() => {
      cartel.current?.getElement()?.querySelector("a")?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(pedido);
  }, [abierto]);

  return (
    <Marker
      position={[grupo.latitud, grupo.longitud]}
      icon={icono}
      // El nombre del alfiler: aparece al pasar el mouse y es lo que leen los lectores de pantalla.
      title={cantidad === 1 ? primero.titulo : `${cantidad} servicios en esta zona`}
      riseOnHover
      eventHandlers={{
        popupopen: () => setAbierto(true),
        popupclose: (evento) => {
          // Si el foco estaba en el cartel, vuelve al alfiler (si no, se perdería al desaparecer el cartel).
          const marcador: MarcadorLeaflet = evento.target;
          if (evento.popup.getElement()?.contains(document.activeElement)) {
            marcador.getElement()?.focus({ preventScroll: true });
          }
          setAbierto(false);
        },
        keydown: (evento) => {
          // Leaflet abre el cartel con Enter. Como el alfiler es un botón, que también abra con la barra espaciadora.
          if (evento.originalEvent.key !== " ") return;
          evento.originalEvent.preventDefault();
          const marcador: MarcadorLeaflet = evento.target;
          marcador.openPopup();
        },
      }}
    >
      {createPortal(<DibujoAlfiler grupo={grupo} />, dibujo)}
      <Popup
        ref={cartel}
        closeButton={false}
        minWidth={medidas.ancho}
        maxWidth={medidas.ancho}
        maxHeight={cantidad > 1 ? medidas.altoMaximo : undefined}
        autoPanPadding={[16, 16]}
      >
        {cantidad === 1 ? (
          <FichaServicio servicio={primero} anchoFoto={medidas.ancho} />
        ) : (
          <ListaServicios servicios={grupo.servicios} />
        )}
      </Popup>
    </Marker>
  );
}

/** El dibujo del alfiler: el ícono de la categoría con su color (como en las tarjetas) o, si son varios, cuántos son. */
function DibujoAlfiler({ grupo }: { grupo: GrupoEnMapa }) {
  const cantidad = grupo.servicios.length;
  const categoria = cantidad === 1 ? CATEGORIAS[grupo.servicios[0].categoria] : undefined;
  const Icono = categoria?.icono;

  return (
    <span aria-hidden className="flex flex-col items-center">
      <span
        className={cn(
          "grid size-11 place-items-center rounded-full border-3 border-noche shadow-[0_2px_6px_rgb(42_16_51/0.45)]",
          cantidad > 1 ? "bg-noche text-crema" : cn("text-noche", categoria?.colorIcono ?? "bg-card"),
        )}
      >
        {cantidad > 1 ? (
          <span className="text-xl leading-none font-bold">{cantidad}</span>
        ) : (
          Icono && <Icono className="size-6" />
        )}
      </span>
      {/* La punta: un triángulo hecho con bordes. */}
      <span className="-mt-1 size-0 border-x-[9px] border-t-12 border-x-transparent border-t-noche" />
    </span>
  );
}

/**
 * El cartel de un servicio: una tarjeta del catálogo en chico. Se puede tocar en cualquier parte, pero tiene un
 * solo enlace (el título, estirado sobre todo el cartel), igual que las tarjetas.
 */
function FichaServicio({ servicio, anchoFoto }: { servicio: ServicioEnMapa; anchoFoto: number }) {
  return (
    <div className="group/ficha relative flex flex-col">
      <PortadaServicio
        categoria={servicio.categoria}
        foto={servicio.foto}
        alt=""
        sizes={`${anchoFoto}px`}
        className="aspect-[2/1]"
      />
      <div className="flex flex-col gap-2 p-4">
        <EtiquetaCategoria categoria={servicio.categoria} />
        <h3 className="text-xl leading-snug font-bold break-words">
          <Link
            href={servicio.href}
            className="text-foreground underline-offset-4 group-hover/ficha:underline after:absolute after:inset-0"
          >
            {servicio.titulo}
          </Link>
        </h3>
        <p className="text-lg">
          <strong className="text-xl">{formatearPrecio(servicio.precio)}</strong> por persona
        </p>
        {/* Solo una señal de que se puede tocar (el enlace es el título). */}
        <span aria-hidden className={cn(buttonVariants({ size: "lg" }), "mt-1 w-full group-hover/ficha:bg-noche-hover")}>
          Ver fechas y detalles
          <ArrowRight />
        </span>
      </div>
      <BotonCerrar />
    </div>
  );
}

/** El cartel de un alfiler con varios servicios: uno debajo del otro, cada uno con su foto y su enlace. */
function ListaServicios({ servicios }: { servicios: ServicioEnMapa[] }) {
  return (
    <div className="relative flex flex-col">
      {/* pr-16: lugar para la cruz de cerrar. */}
      <h3 className="py-3 pr-16 pl-4 text-xl leading-snug font-bold">{servicios.length} servicios en esta zona</h3>
      <ul className="border-t-2 border-border">
        {servicios.map((servicio) => (
          <li
            key={servicio.id}
            className="relative flex gap-3 border-b-2 border-border p-4 last:border-b-0 hover:bg-nacar"
          >
            <PortadaServicio
              categoria={servicio.categoria}
              foto={servicio.foto}
              alt=""
              sizes="64px"
              className="size-16 shrink-0 rounded-xl"
            />
            <div className="flex min-w-0 flex-col gap-1">
              <CategoriaChica categoria={servicio.categoria} />
              <Link
                href={servicio.href}
                className="text-lg leading-snug font-bold break-words text-foreground underline decoration-fucsia decoration-2 underline-offset-4 after:absolute after:inset-0"
              >
                {servicio.titulo}
              </Link>
              <p className="text-base">
                <strong className="text-lg">{formatearPrecio(servicio.precio)}</strong> por persona
              </p>
            </div>
          </li>
        ))}
      </ul>
      <BotonCerrar />
    </div>
  );
}

/** La categoría en una línea, con un ícono más chico que el de las tarjetas (en la lista hay poco lugar). */
function CategoriaChica({ categoria }: { categoria: CategoriaServicio }) {
  const datos = CATEGORIAS[categoria];
  if (!datos) return <span className="text-base font-bold">{categoria}</span>;

  const { nombre, icono: Icono, colorIcono } = datos;
  return (
    <span className="inline-flex items-center gap-2 text-base leading-tight font-bold">
      <span aria-hidden className={cn("grid size-7 shrink-0 place-items-center rounded-md text-noche", colorIcono)}>
        <Icono className="size-4" />
      </span>
      {nombre}
    </span>
  );
}

/** La cruz para cerrar el cartel. La de Leaflet es chiquita y los lectores de pantalla la leen en inglés. */
function BotonCerrar() {
  const mapa = useMap();
  return (
    <button
      type="button"
      aria-label="Cerrar"
      onClick={() => mapa.closePopup()}
      className={cn(buttonVariants({ variant: "outline" }), "absolute top-2 right-2 z-10 size-11 rounded-full p-0")}
    >
      <X aria-hidden className="size-6" />
    </button>
  );
}
