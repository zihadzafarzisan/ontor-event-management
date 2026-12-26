import type { Metadata } from "next";
import { Archivo, Archivo_Narrow } from "next/font/google";

const archivo = Archivo({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-archivo",
  display: "swap",
});

const archivoNarrow = Archivo_Narrow({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-archivo-narrow",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Home - Fitosauna (Frontend UI/UX Clone)",
  description:
    "Standalone UI/UX and GSAP ScrollTrigger animation clone of Fitosauna handcrafted thermo-aspen home steam sauna storefront.",
};

export default function FitosaunaLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className={`${archivo.variable} ${archivoNarrow.variable}`}>
      {children}
    </div>
  );
}
