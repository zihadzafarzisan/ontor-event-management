import type { Metadata } from "next";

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
  return <>{children}</>;
}
