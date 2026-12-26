"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "./fitosauna.css";
import { FitosaunaHeader } from "./FitosaunaHeader";
import { HeroSection } from "./HeroSection";
import { TextCrossfadeSection } from "./TextCrossfadeSection";
import { InfoBlocksSection } from "./InfoBlocksSection";
import { VideoScrubSection } from "./VideoScrubSection";
import { AccordionSection } from "./AccordionSection";
import { ComparisonTableSection } from "./ComparisonTableSection";
import { CertificatesSection } from "./CertificatesSection";
import { TestimonialsSection } from "./TestimonialsSection";
import { SplitWordCtaSection } from "./SplitWordCtaSection";
import { FitosaunaFooter } from "./FitosaunaFooter";
import { CartDrawer, ConsultModal, ShowreelModal } from "./FitosaunaModals";

export function FitosaunaPage() {
  const rootRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const [headerTheme, setHeaderTheme] = useState<"light" | "dark">("light");
  const [isSticky, setIsSticky] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [cartOpen, setCartOpen] = useState(false);
  const [showreelOpen, setShowreelOpen] = useState(false);
  const [consultOpen, setConsultOpen] = useState(false);

  // Sync Lenis inertia smooth scrolling with GSAP ScrollTrigger + Header contrast tracking
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const updateHeaderState = () => {
      const scrollY = window.scrollY || lenis.scroll || 0;
      setIsSticky(scrollY > 36);

      if (!rootRef.current) return;
      const probeY = 44; // Vertical midpoint of fixed 88.8px header
      const themedBlocks = rootRef.current.querySelectorAll<HTMLElement>("[data-header]");

      for (const el of themedBlocks) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom > probeY) {
          const nextTheme = el.dataset.header === "dark" ? "dark" : "light";
          setHeaderTheme((prev) => (prev === nextTheme ? prev : nextTheme));
          break;
        }
      }
    };

    updateHeaderState();
    lenis.on("scroll", updateHeaderState);
    window.addEventListener("resize", updateHeaderState);

    const refreshId = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 300);

    return () => {
      window.clearTimeout(refreshId);
      window.removeEventListener("resize", updateHeaderState);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const handleScrollTo = useCallback((href: string) => {
    if (!href.startsWith("#")) return;
    if (href === "#top") {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { duration: 1.3 });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }

    const target = document.querySelector<HTMLElement>(href);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: 0, duration: 1.15 });
    } else {
      target.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  return (
    <div ref={rootRef} className="fitosauna-root">
      <FitosaunaHeader
        theme={headerTheme}
        isSticky={isSticky}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        onScrollTo={handleScrollTo}
      />

      <main>
        <HeroSection
          onExplore={() => handleScrollTo("#benefits")}
          onOpenShowreel={() => setShowreelOpen(true)}
        />

        <TextCrossfadeSection />

        <InfoBlocksSection onConsult={() => setConsultOpen(true)} />

        <VideoScrubSection />

        <AccordionSection />

        <ComparisonTableSection
          onLearnMore={() => handleScrollTo("#certifications")}
        />

        <CertificatesSection />

        <TestimonialsSection />

        <SplitWordCtaSection onExploreSaunas={() => setCartOpen(true)} />
      </main>

      <FitosaunaFooter onScrollTo={handleScrollTo} />

      <ShowreelModal
        open={showreelOpen}
        onClose={() => setShowreelOpen(false)}
      />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cartCount={cartCount}
        onAddSample={() => setCartCount((c) => c + 1)}
        onClearCart={() => setCartCount(0)}
      />

      <ConsultModal
        open={consultOpen}
        onClose={() => setConsultOpen(false)}
      />
    </div>
  );
}
