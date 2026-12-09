import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next, Fraunces } from "next/font/google";

import "./globals.css";

// Texto: Atkinson Hyperlegible Next, diseñada por el Braille Institute para personas con baja visión
// (letras bien distintas entre sí: la I, la l y el 1 no se confunden).
const fuenteTexto = Atkinson_Hyperlegible_Next({
  subsets: ["latin", "latin-ext"],
  variable: "--font-texto",
  display: "swap",
  // Next todavía no tiene las medidas de esta fuente para ajustar la de respaldo: lo decimos explícito.
  adjustFontFallback: false,
  fallback: ["system-ui", "Segoe UI", "Arial", "sans-serif"],
});

// Títulos: Fraunces, una serif cálida. Cargamos sus ejes "SOFT" (bordes redondeados) y "WONK".
const fuenteTitulos = Fraunces({
  subsets: ["latin", "latin-ext"],
  variable: "--font-titulos",
  axes: ["SOFT", "WONK", "opsz"],
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "SapucApp", template: "%s · SapucApp" },
  description: "Turismo cultural en Corrientes: peñas, alojamientos, traslados y guías locales.",
};

export const viewport: Viewport = {
  themeColor: "#2A1033",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es-AR"
      className={`${fuenteTexto.variable} ${fuenteTitulos.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
