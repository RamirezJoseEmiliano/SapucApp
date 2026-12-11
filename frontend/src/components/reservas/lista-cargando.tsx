/**
 * Mientras llegan las reservas o los pedidos: una tarjeta con el mismo alto aproximado que la lista, para que nada
 * salte, y el texto de qué está cargando.
 */
export function ListaCargando({ texto }: { texto: string }) {
  return (
    <div
      aria-busy="true"
      className="flex min-h-72 items-center gap-3 rounded-3xl border-2 border-border bg-card p-6 text-xl sm:p-10"
    >
      <span
        aria-hidden
        className="size-6 animate-spin rounded-full border-3 border-input/40 border-t-noche motion-reduce:animate-none"
      />
      <span role="status">{texto}</span>
    </div>
  );
}
