// Cómo mostramos los precios: en pesos, como se escriben acá ("$ 15.000").

const SIN_CENTAVOS = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});

const CON_CENTAVOS = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** 15000 → "$ 15.000" · 15000.5 → "$ 15.000,50" (los centavos solo si los hay). */
export function formatearPrecio(precio: number): string {
  return (Number.isInteger(precio) ? SIN_CENTAVOS : CON_CENTAVOS).format(precio);
}
